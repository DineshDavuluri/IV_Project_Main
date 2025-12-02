import { useEffect, useRef } from 'react';
import { Pose } from '@/hooks/usePoseDetection';
import { analyzeExerciseForm } from '@/utils/formAnalysis';

interface PoseStickmanProps {
  poses: Pose[];
  exerciseType?: string;
  width?: number;
  height?: number;
  showLabels?: boolean;
}

export const PoseStickman = ({ 
  poses, 
  exerciseType, 
  width = 640, 
  height = 480,
  showLabels = false 
}: PoseStickmanProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || poses.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas with semi-transparent background
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const pose = poses[0];
    
    // Get form analysis if exercise type is provided
    const formFeedback = exerciseType ? analyzeExerciseForm(exerciseType, pose) : null;

    // Draw connections (skeleton)
    drawSkeleton(ctx, pose, formFeedback);
    
    // Draw keypoints (joints)
    drawKeypoints(ctx, pose, formFeedback, showLabels);

    // Draw form score if available
    if (formFeedback) {
      drawFormScore(ctx, formFeedback.score);
    }
  }, [poses, exerciseType, showLabels]);

  const drawKeypoints = (
    ctx: CanvasRenderingContext2D, 
    pose: Pose, 
    formFeedback: any,
    showLabels: boolean
  ) => {
    const keypointNames = [
      'nose', 'left eye', 'right eye', 'left ear', 'right ear',
      'left shoulder', 'right shoulder', 'left elbow', 'right elbow',
      'left wrist', 'right wrist', 'left hip', 'right hip',
      'left knee', 'right knee', 'left ankle', 'right ankle'
    ];

    pose.keypoints.forEach((keypoint, index) => {
      if (keypoint.score && keypoint.score > 0.3) {
        // Determine color based on form feedback
        let color = '#00ff00'; // Default green
        if (formFeedback?.keypointColors[index]) {
          switch (formFeedback.keypointColors[index]) {
            case 'red':
              color = '#ff4444';
              break;
            case 'yellow':
              color = '#ffff44';
              break;
            case 'green':
              color = '#00ff00';
              break;
          }
        }

        // Draw outer glow
        ctx.beginPath();
        ctx.arc(keypoint.x, keypoint.y, 10, 0, 2 * Math.PI);
        ctx.fillStyle = color + '40'; // Add transparency
        ctx.fill();

        // Draw main circle
        ctx.beginPath();
        ctx.arc(keypoint.x, keypoint.y, 6, 0, 2 * Math.PI);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Draw confidence score
        if (keypoint.score) {
          ctx.fillStyle = '#ffffff';
          ctx.font = '10px Arial';
          ctx.fillText(
            Math.round(keypoint.score * 100) + '%',
            keypoint.x + 10,
            keypoint.y - 10
          );
        }

        // Draw labels if enabled
        if (showLabels && keypointNames[index]) {
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 12px Arial';
          ctx.fillText(
            keypointNames[index],
            keypoint.x + 10,
            keypoint.y + 5
          );
        }
      }
    });
  };

  const drawSkeleton = (ctx: CanvasRenderingContext2D, pose: Pose, formFeedback: any) => {
    // Define skeleton connections
    const connections = [
      // Face
      [0, 1], [0, 2], [1, 3], [2, 4],
      // Torso
      [5, 6], [5, 11], [6, 12], [11, 12],
      // Left arm
      [5, 7], [7, 9],
      // Right arm
      [6, 8], [8, 10],
      // Left leg
      [11, 13], [13, 15],
      // Right leg
      [12, 14], [14, 16]
    ];

    ctx.lineWidth = 4;

    connections.forEach(([i, j]) => {
      const kp1 = pose.keypoints[i];
      const kp2 = pose.keypoints[j];

      if (kp1.score && kp2.score && kp1.score > 0.3 && kp2.score > 0.3) {
        // Determine line color based on form feedback
        let strokeColor = '#00ff00';
        if (formFeedback) {
          const color1 = formFeedback.keypointColors[i];
          const color2 = formFeedback.keypointColors[j];
          
          if (color1 === 'red' || color2 === 'red') {
            strokeColor = '#ff4444';
          } else if (color1 === 'yellow' || color2 === 'yellow') {
            strokeColor = '#ffff44';
          }
        }

        // Draw shadow/glow effect
        ctx.strokeStyle = strokeColor + '60';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(kp1.x, kp1.y);
        ctx.lineTo(kp2.x, kp2.y);
        ctx.stroke();

        // Draw main line
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(kp1.x, kp1.y);
        ctx.lineTo(kp2.x, kp2.y);
        ctx.stroke();
      }
    });
  };

  const drawFormScore = (ctx: CanvasRenderingContext2D, score: number) => {
    const x = 20;
    const y = 40;
    
    // Determine color based on score
    let color = '#00ff00';
    if (score < 50) color = '#ff4444';
    else if (score < 75) color = '#ffff44';

    // Draw background
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(x - 10, y - 30, 160, 50);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 10, y - 30, 160, 50);

    // Draw text
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px Arial';
    ctx.fillText('Form Score:', x, y - 10);
    
    ctx.fillStyle = color;
    ctx.font = 'bold 20px Arial';
    ctx.fillText(score.toFixed(1) + '%', x, y + 10);
  };

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="absolute top-0 left-0 pointer-events-none"
      style={{ mixBlendMode: 'screen' }}
    />
  );
};
