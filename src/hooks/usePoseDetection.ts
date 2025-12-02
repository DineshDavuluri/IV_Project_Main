import { useRef, useEffect, useState, useCallback } from 'react';
import * as tf from '@tensorflow/tfjs';
import * as poseDetection from '@tensorflow-models/pose-detection';
import { analyzeExerciseForm, FormFeedback } from '@/utils/formAnalysis';

export interface PoseKeypoint {
  x: number;
  y: number;
  score?: number;
  name?: string;
}

export interface Pose {
  keypoints: PoseKeypoint[];
  score?: number;
}

export const usePoseDetection = () => {
  const [detector, setDetector] = useState<poseDetection.PoseDetector | null>(null);
  const [poses, setPoses] = useState<Pose[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();

  // Initialize TensorFlow.js and pose detector
  useEffect(() => {
    const initializeDetector = async () => {
      try {
        // Set backend to webgl for better performance
        await tf.setBackend('webgl');
        await tf.ready();

        const detectorConfig = {
          modelType: poseDetection.movenet.modelType.SINGLEPOSE_LIGHTNING,
        };
        
        const detector = await poseDetection.createDetector(
          poseDetection.SupportedModels.MoveNet,
          detectorConfig
        );
        
        setDetector(detector);
        setIsLoading(false);
      } catch (err) {
        setError(`Failed to initialize pose detection: ${err}`);
        setIsLoading(false);
      }
    };

    initializeDetector();
  }, []);

  // Start camera and pose detection
  const startDetection = useCallback(async () => {
    if (!detector || !videoRef.current || !canvasRef.current) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: 640,
          height: 480,
          facingMode: 'user'
        }
      });

      videoRef.current.srcObject = stream;
      await videoRef.current.play();

      const detectPoses = async () => {
        if (!videoRef.current || !canvasRef.current || !detector) return;

        const poses = await detector.estimatePoses(videoRef.current);
        setPoses(poses);

        // Draw poses on canvas (will be updated by WorkoutTracker with exercise type)
        drawPoses(poses);

        animationRef.current = requestAnimationFrame(detectPoses);
      };

      detectPoses();
    } catch (err) {
      setError(`Failed to start camera: ${err}`);
    }
  }, [detector]);

  // Stop detection and camera
  const stopDetection = useCallback(() => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }

    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }

    setPoses([]);
  }, []);

  // Draw poses on canvas with color-coded feedback
  const drawPoses = useCallback((poses: Pose[], exerciseType?: string) => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw video frame
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Draw poses with form analysis
    poses.forEach(pose => {
      let formFeedback: FormFeedback | null = null;
      
      // Get form analysis if exercise type is provided
      if (exerciseType) {
        formFeedback = analyzeExerciseForm(exerciseType, pose);
      }

      pose.keypoints.forEach((keypoint, index) => {
        if (keypoint.score && keypoint.score > 0.3) {
          const x = keypoint.x * canvas.width / video.videoWidth;
          const y = keypoint.y * canvas.height / video.videoHeight;

          // Determine keypoint color based on form analysis
          let color = '#00ff00'; // Default green
          if (formFeedback?.keypointColors[index]) {
            switch (formFeedback.keypointColors[index]) {
              case 'red':
                color = '#ff0000';
                break;
              case 'yellow':
                color = '#ffff00';
                break;
              case 'green':
                color = '#00ff00';
                break;
            }
          }

          // Draw keypoint with appropriate color
          ctx.beginPath();
          ctx.arc(x, y, 6, 0, 2 * Math.PI);
          ctx.fillStyle = color;
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      });

      // Draw skeleton connections
      drawSkeleton(pose, ctx, canvas, video, formFeedback);
    });
  }, []);

  // Draw skeleton connections between keypoints with color-coded feedback
  const drawSkeleton = useCallback((pose: Pose, ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, video: HTMLVideoElement, formFeedback?: FormFeedback | null) => {
    const connections = [
      [5, 6], [5, 7], [7, 9], [6, 8], [8, 10], // Arms
      [5, 11], [6, 12], [11, 12], // Torso
      [11, 13], [13, 15], [12, 14], [14, 16] // Legs
    ];

    ctx.lineWidth = 3;

    connections.forEach(([i, j]) => {
      const kp1 = pose.keypoints[i];
      const kp2 = pose.keypoints[j];

      if (kp1.score && kp2.score && kp1.score > 0.3 && kp2.score > 0.3) {
        const x1 = kp1.x * canvas.width / video.videoWidth;
        const y1 = kp1.y * canvas.height / video.videoHeight;
        const x2 = kp2.x * canvas.width / video.videoWidth;
        const y2 = kp2.y * canvas.height / video.videoHeight;

        // Determine line color based on connected keypoints
        let strokeColor = '#00ff00'; // Default green
        if (formFeedback?.keypointColors[i] === 'red' || formFeedback?.keypointColors[j] === 'red') {
          strokeColor = '#ff4444';
        } else if (formFeedback?.keypointColors[i] === 'yellow' || formFeedback?.keypointColors[j] === 'yellow') {
          strokeColor = '#ffff44';
        }

        ctx.strokeStyle = strokeColor;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
    });
  }, []);

  // Enhanced exercise form analysis
  const analyzeForm = useCallback((exerciseType: string) => {
    if (poses.length === 0) return { score: 0, feedback: [], correctPoints: [], incorrectPoints: [] };

    const pose = poses[0];
    const formFeedback = analyzeExerciseForm(exerciseType, pose);
    
    return {
      score: formFeedback.score,
      feedback: formFeedback.feedback,
      correctPoints: formFeedback.correctPoints,
      incorrectPoints: formFeedback.incorrectPoints
    };
  }, [poses]);

  // Update draw function with exercise type
  const updateDrawing = useCallback((exerciseType?: string) => {
    if (poses.length > 0) {
      drawPoses(poses, exerciseType);
    }
  }, [poses, drawPoses]);

  return {
    videoRef,
    canvasRef,
    poses,
    isLoading,
    error,
    startDetection,
    stopDetection,
    analyzeForm,
    updateDrawing
  };
};