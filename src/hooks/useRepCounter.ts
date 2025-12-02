import { useState, useEffect, useCallback, useRef } from 'react';

interface Keypoint {
  x: number;
  y: number;
  score?: number;
  name?: string;
}

interface Pose {
  keypoints: Keypoint[];
  score?: number;
}

interface RepCounterConfig {
  exerciseType: string;
  onRepComplete: () => void;
  enabled: boolean;
}

interface RepState {
  count: number;
  isInDownPosition: boolean;
  isInUpPosition: boolean;
  repInProgress: boolean;
}

export const useRepCounter = ({ exerciseType, onRepComplete, enabled }: RepCounterConfig) => {
  const [repCount, setRepCount] = useState(0);
  const repStateRef = useRef<RepState>({
    count: 0,
    isInDownPosition: false,
    isInUpPosition: true,
    repInProgress: false
  });

  const resetCounter = useCallback(() => {
    setRepCount(0);
    repStateRef.current = {
      count: 0,
      isInDownPosition: false,
      isInUpPosition: true,
      repInProgress: false
    };
  }, []);

  // Calculate angle between three points
  const calculateAngle = (a: Keypoint, b: Keypoint, c: Keypoint): number => {
    const radians = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
    let angle = Math.abs(radians * 180.0 / Math.PI);
    if (angle > 180.0) {
      angle = 360 - angle;
    }
    return angle;
  };

  // Calculate vertical distance ratio
  const calculateVerticalRatio = (point1: Keypoint, point2: Keypoint): number => {
    return Math.abs(point1.y - point2.y);
  };

  // Detect rep for push-ups
  const detectPushupRep = (pose: Pose): boolean => {
    const leftShoulder = pose.keypoints[5];
    const leftElbow = pose.keypoints[7];
    const leftWrist = pose.keypoints[9];
    const rightShoulder = pose.keypoints[6];
    const rightElbow = pose.keypoints[8];
    const rightWrist = pose.keypoints[10];

    if (!leftShoulder || !leftElbow || !leftWrist || !rightShoulder || !rightElbow || !rightWrist) {
      return false;
    }

    // Calculate elbow angles
    const leftElbowAngle = calculateAngle(leftShoulder, leftElbow, leftWrist);
    const rightElbowAngle = calculateAngle(rightShoulder, rightElbow, rightWrist);
    const avgElbowAngle = (leftElbowAngle + rightElbowAngle) / 2;

    // Down position: elbows bent (angle < 100 degrees)
    // Up position: elbows straight (angle > 150 degrees)
    
    if (avgElbowAngle < 100 && !repStateRef.current.isInDownPosition) {
      repStateRef.current.isInDownPosition = true;
      repStateRef.current.isInUpPosition = false;
      repStateRef.current.repInProgress = true;
    } else if (avgElbowAngle > 150 && repStateRef.current.isInDownPosition && repStateRef.current.repInProgress) {
      repStateRef.current.isInDownPosition = false;
      repStateRef.current.isInUpPosition = true;
      repStateRef.current.repInProgress = false;
      return true; // Rep completed
    }

    return false;
  };

  // Detect rep for squats
  const detectSquatRep = (pose: Pose): boolean => {
    const leftHip = pose.keypoints[11];
    const leftKnee = pose.keypoints[13];
    const leftAnkle = pose.keypoints[15];
    const rightHip = pose.keypoints[12];
    const rightKnee = pose.keypoints[14];
    const rightAnkle = pose.keypoints[16];

    if (!leftHip || !leftKnee || !leftAnkle || !rightHip || !rightKnee || !rightAnkle) {
      return false;
    }

    // Calculate knee angles
    const leftKneeAngle = calculateAngle(leftHip, leftKnee, leftAnkle);
    const rightKneeAngle = calculateAngle(rightHip, rightKnee, rightAnkle);
    const avgKneeAngle = (leftKneeAngle + rightKneeAngle) / 2;

    // Down position: knees bent (angle < 100 degrees)
    // Up position: knees straight (angle > 160 degrees)
    
    if (avgKneeAngle < 100 && !repStateRef.current.isInDownPosition) {
      repStateRef.current.isInDownPosition = true;
      repStateRef.current.isInUpPosition = false;
      repStateRef.current.repInProgress = true;
    } else if (avgKneeAngle > 160 && repStateRef.current.isInDownPosition && repStateRef.current.repInProgress) {
      repStateRef.current.isInDownPosition = false;
      repStateRef.current.isInUpPosition = true;
      repStateRef.current.repInProgress = false;
      return true; // Rep completed
    }

    return false;
  };

  // Detect rep for jumping jacks
  const detectJumpingJackRep = (pose: Pose): boolean => {
    const leftWrist = pose.keypoints[9];
    const rightWrist = pose.keypoints[10];
    const leftAnkle = pose.keypoints[15];
    const rightAnkle = pose.keypoints[16];
    const nose = pose.keypoints[0];

    if (!leftWrist || !rightWrist || !leftAnkle || !rightAnkle || !nose) {
      return false;
    }

    // Calculate if arms are up and legs are apart
    const armsUp = (leftWrist.y < nose.y && rightWrist.y < nose.y);
    const legsApart = Math.abs(leftAnkle.x - rightAnkle.x) > 0.3;
    const isOpenPosition = armsUp && legsApart;

    // Calculate if arms are down and legs together
    const armsSide = (leftWrist.y > nose.y && rightWrist.y > nose.y);
    const legsTogether = Math.abs(leftAnkle.x - rightAnkle.x) < 0.15;
    const isClosedPosition = armsSide && legsTogether;

    if (isOpenPosition && !repStateRef.current.isInUpPosition) {
      repStateRef.current.isInUpPosition = true;
      repStateRef.current.isInDownPosition = false;
      repStateRef.current.repInProgress = true;
    } else if (isClosedPosition && repStateRef.current.isInUpPosition && repStateRef.current.repInProgress) {
      repStateRef.current.isInUpPosition = false;
      repStateRef.current.isInDownPosition = true;
      repStateRef.current.repInProgress = false;
      return true; // Rep completed
    }

    return false;
  };

  // Detect rep for bicep curls
  const detectBicepCurlRep = (pose: Pose): boolean => {
    const leftShoulder = pose.keypoints[5];
    const leftElbow = pose.keypoints[7];
    const leftWrist = pose.keypoints[9];
    const rightShoulder = pose.keypoints[6];
    const rightElbow = pose.keypoints[8];
    const rightWrist = pose.keypoints[10];

    if (!leftShoulder || !leftElbow || !leftWrist || !rightShoulder || !rightElbow || !rightWrist) {
      return false;
    }

    // Calculate elbow angles
    const leftElbowAngle = calculateAngle(leftShoulder, leftElbow, leftWrist);
    const rightElbowAngle = calculateAngle(rightShoulder, rightElbow, rightWrist);
    const avgElbowAngle = (leftElbowAngle + rightElbowAngle) / 2;

    // Up position: elbows bent (angle < 50 degrees)
    // Down position: elbows straight (angle > 150 degrees)
    
    if (avgElbowAngle < 50 && !repStateRef.current.isInUpPosition) {
      repStateRef.current.isInUpPosition = true;
      repStateRef.current.isInDownPosition = false;
      repStateRef.current.repInProgress = true;
    } else if (avgElbowAngle > 150 && repStateRef.current.isInUpPosition && repStateRef.current.repInProgress) {
      repStateRef.current.isInUpPosition = false;
      repStateRef.current.isInDownPosition = true;
      repStateRef.current.repInProgress = false;
      return true; // Rep completed
    }

    return false;
  };

  // Detect rep for lunges
  const detectLungeRep = (pose: Pose): boolean => {
    const leftHip = pose.keypoints[11];
    const leftKnee = pose.keypoints[13];
    const leftAnkle = pose.keypoints[15];
    const rightHip = pose.keypoints[12];
    const rightKnee = pose.keypoints[14];
    const rightAnkle = pose.keypoints[16];

    if (!leftHip || !leftKnee || !leftAnkle || !rightHip || !rightKnee || !rightAnkle) {
      return false;
    }

    const leftKneeAngle = calculateAngle(leftHip, leftKnee, leftAnkle);
    const rightKneeAngle = calculateAngle(rightHip, rightKnee, rightAnkle);

    // In lunge: one knee bent significantly (< 100°), other relatively straight
    const inLungePosition = (
      (leftKneeAngle < 100 && rightKneeAngle > 140) ||
      (rightKneeAngle < 100 && leftKneeAngle > 140)
    );

    // Standing: both knees relatively straight
    const inStandingPosition = leftKneeAngle > 160 && rightKneeAngle > 160;

    if (inLungePosition && !repStateRef.current.isInDownPosition) {
      repStateRef.current.isInDownPosition = true;
      repStateRef.current.isInUpPosition = false;
      repStateRef.current.repInProgress = true;
    } else if (inStandingPosition && repStateRef.current.isInDownPosition && repStateRef.current.repInProgress) {
      repStateRef.current.isInDownPosition = false;
      repStateRef.current.isInUpPosition = true;
      repStateRef.current.repInProgress = false;
      return true; // Rep completed
    }

    return false;
  };

  // Detect rep for high knees
  const detectHighKneeRep = (pose: Pose): boolean => {
    const leftHip = pose.keypoints[11];
    const leftKnee = pose.keypoints[13];
    const rightHip = pose.keypoints[12];
    const rightKnee = pose.keypoints[14];

    if (!leftHip || !leftKnee || !rightHip || !rightKnee) {
      return false;
    }

    // Check if either knee is raised high (knee y-coordinate is close to or above hip)
    const leftKneeRaised = leftKnee.y <= leftHip.y + 0.1;
    const rightKneeRaised = rightKnee.y <= rightHip.y + 0.1;
    const kneeRaised = leftKneeRaised || rightKneeRaised;

    if (kneeRaised && !repStateRef.current.isInUpPosition) {
      repStateRef.current.isInUpPosition = true;
      repStateRef.current.isInDownPosition = false;
      repStateRef.current.repInProgress = true;
      return true; // Count each knee raise as a rep
    } else if (!kneeRaised && repStateRef.current.isInUpPosition) {
      repStateRef.current.isInUpPosition = false;
      repStateRef.current.repInProgress = false;
    }

    return false;
  };

  // Main rep detection function
  const detectRep = useCallback((poses: Pose[]) => {
    if (!enabled || poses.length === 0) return;

    const pose = poses[0];
    let repDetected = false;

    const exerciseLower = exerciseType.toLowerCase();

    if (exerciseLower.includes('push') || exerciseLower.includes('pushup')) {
      repDetected = detectPushupRep(pose);
    } else if (exerciseLower.includes('squat')) {
      repDetected = detectSquatRep(pose);
    } else if (exerciseLower.includes('jumping jack')) {
      repDetected = detectJumpingJackRep(pose);
    } else if (exerciseLower.includes('curl')) {
      repDetected = detectBicepCurlRep(pose);
    } else if (exerciseLower.includes('lunge')) {
      repDetected = detectLungeRep(pose);
    } else if (exerciseLower.includes('high knee')) {
      repDetected = detectHighKneeRep(pose);
    }

    if (repDetected) {
      const newCount = repStateRef.current.count + 1;
      repStateRef.current.count = newCount;
      setRepCount(newCount);
      onRepComplete();
    }
  }, [enabled, exerciseType, onRepComplete]);

  return {
    repCount,
    detectRep,
    resetCounter
  };
};
