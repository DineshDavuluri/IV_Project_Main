import { Pose, PoseKeypoint } from '@/hooks/usePoseDetection';

// COCO-SSD keypoint indices for human pose
export const KEYPOINT_INDICES = {
  NOSE: 0,
  LEFT_EYE: 1,
  RIGHT_EYE: 2,
  LEFT_EAR: 3,
  RIGHT_EAR: 4,
  LEFT_SHOULDER: 5,
  RIGHT_SHOULDER: 6,
  LEFT_ELBOW: 7,
  RIGHT_ELBOW: 8,
  LEFT_WRIST: 9,
  RIGHT_WRIST: 10,
  LEFT_HIP: 11,
  RIGHT_HIP: 12,
  LEFT_KNEE: 13,
  RIGHT_KNEE: 14,
  LEFT_ANKLE: 15,
  RIGHT_ANKLE: 16
};

export interface FormFeedback {
  score: number;
  feedback: string[];
  keypointColors: { [key: number]: 'green' | 'red' | 'yellow' };
  correctPoints: string[];
  incorrectPoints: string[];
}

// Calculate angle between three points
export const calculateAngle = (p1: PoseKeypoint, p2: PoseKeypoint, p3: PoseKeypoint): number => {
  const radians = Math.atan2(p3.y - p2.y, p3.x - p2.x) - Math.atan2(p1.y - p2.y, p1.x - p2.x);
  let angle = Math.abs(radians * 180.0 / Math.PI);
  if (angle > 180.0) {
    angle = 360 - angle;
  }
  return angle;
};

// Calculate distance between two points
export const calculateDistance = (p1: PoseKeypoint, p2: PoseKeypoint): number => {
  return Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
};

// Check if keypoint is visible (score > threshold)
export const isKeypointVisible = (keypoint: PoseKeypoint, threshold = 0.3): boolean => {
  return keypoint.score ? keypoint.score > threshold : false;
};

// Analyze push-ups form
export const analyzePushUps = (pose: Pose): FormFeedback => {
  const feedback: FormFeedback = {
    score: 50,
    feedback: [],
    keypointColors: {},
    correctPoints: [],
    incorrectPoints: []
  };

  const { keypoints } = pose;
  const leftShoulder = keypoints[KEYPOINT_INDICES.LEFT_SHOULDER];
  const rightShoulder = keypoints[KEYPOINT_INDICES.RIGHT_SHOULDER];
  const leftElbow = keypoints[KEYPOINT_INDICES.LEFT_ELBOW];
  const rightElbow = keypoints[KEYPOINT_INDICES.RIGHT_ELBOW];
  const leftWrist = keypoints[KEYPOINT_INDICES.LEFT_WRIST];
  const rightWrist = keypoints[KEYPOINT_INDICES.RIGHT_WRIST];
  const leftHip = keypoints[KEYPOINT_INDICES.LEFT_HIP];
  const rightHip = keypoints[KEYPOINT_INDICES.RIGHT_HIP];
  const leftAnkle = keypoints[KEYPOINT_INDICES.LEFT_ANKLE];
  const rightAnkle = keypoints[KEYPOINT_INDICES.RIGHT_ANKLE];

  // Check elbow angles (should be ~90° at bottom)
  if (isKeypointVisible(leftShoulder) && isKeypointVisible(leftElbow) && isKeypointVisible(leftWrist)) {
    const leftElbowAngle = calculateAngle(leftShoulder, leftElbow, leftWrist);
    if (leftElbowAngle >= 70 && leftElbowAngle <= 110) {
      feedback.keypointColors[KEYPOINT_INDICES.LEFT_ELBOW] = 'green';
      feedback.correctPoints.push('✓ Left elbow angle correct');
      feedback.score += 15;
    } else {
      feedback.keypointColors[KEYPOINT_INDICES.LEFT_ELBOW] = 'red';
      feedback.incorrectPoints.push('→ Adjust left elbow angle to 90°');
    }
  }

  if (isKeypointVisible(rightShoulder) && isKeypointVisible(rightElbow) && isKeypointVisible(rightWrist)) {
    const rightElbowAngle = calculateAngle(rightShoulder, rightElbow, rightWrist);
    if (rightElbowAngle >= 70 && rightElbowAngle <= 110) {
      feedback.keypointColors[KEYPOINT_INDICES.RIGHT_ELBOW] = 'green';
      feedback.correctPoints.push('✓ Right elbow angle correct');
      feedback.score += 15;
    } else {
      feedback.keypointColors[KEYPOINT_INDICES.RIGHT_ELBOW] = 'red';
      feedback.incorrectPoints.push('→ Adjust right elbow angle to 90°');
    }
  }

  // Check body alignment (straight line from shoulders to hips to ankles)
  if (isKeypointVisible(leftShoulder) && isKeypointVisible(leftHip) && isKeypointVisible(leftAnkle)) {
    const bodyAngle = Math.abs(calculateAngle(leftShoulder, leftHip, leftAnkle));
    if (bodyAngle >= 160 && bodyAngle <= 190) {
      feedback.keypointColors[KEYPOINT_INDICES.LEFT_HIP] = 'green';
      feedback.correctPoints.push('✓ Body alignment excellent');
      feedback.score += 20;
    } else {
      feedback.keypointColors[KEYPOINT_INDICES.LEFT_HIP] = 'red';
      feedback.incorrectPoints.push('→ Keep body in straight line');
    }
  }

  feedback.feedback = [...feedback.correctPoints, ...feedback.incorrectPoints];
  feedback.score = Math.min(100, Math.max(0, feedback.score));
  return feedback;
};

// Analyze squats form
export const analyzeSquats = (pose: Pose): FormFeedback => {
  const feedback: FormFeedback = {
    score: 50,
    feedback: [],
    keypointColors: {},
    correctPoints: [],
    incorrectPoints: []
  };

  const { keypoints } = pose;
  const leftHip = keypoints[KEYPOINT_INDICES.LEFT_HIP];
  const rightHip = keypoints[KEYPOINT_INDICES.RIGHT_HIP];
  const leftKnee = keypoints[KEYPOINT_INDICES.LEFT_KNEE];
  const rightKnee = keypoints[KEYPOINT_INDICES.RIGHT_KNEE];
  const leftAnkle = keypoints[KEYPOINT_INDICES.LEFT_ANKLE];
  const rightAnkle = keypoints[KEYPOINT_INDICES.RIGHT_ANKLE];
  const leftShoulder = keypoints[KEYPOINT_INDICES.LEFT_SHOULDER];
  const rightShoulder = keypoints[KEYPOINT_INDICES.RIGHT_SHOULDER];

  // Check knee angles (should be 70-90° at bottom)
  if (isKeypointVisible(leftHip) && isKeypointVisible(leftKnee) && isKeypointVisible(leftAnkle)) {
    const leftKneeAngle = calculateAngle(leftHip, leftKnee, leftAnkle);
    if (leftKneeAngle >= 70 && leftKneeAngle <= 110) {
      feedback.keypointColors[KEYPOINT_INDICES.LEFT_KNEE] = 'green';
      feedback.correctPoints.push('✓ Left knee depth good');
      feedback.score += 20;
    } else {
      feedback.keypointColors[KEYPOINT_INDICES.LEFT_KNEE] = 'red';
      feedback.incorrectPoints.push('→ Squat deeper, knees to 90°');
    }
  }

  // Check knee alignment (knees should not collapse inward)
  if (isKeypointVisible(leftKnee) && isKeypointVisible(rightKnee) && isKeypointVisible(leftAnkle) && isKeypointVisible(rightAnkle)) {
    const kneeWidth = Math.abs(leftKnee.x - rightKnee.x);
    const ankleWidth = Math.abs(leftAnkle.x - rightAnkle.x);
    
    if (kneeWidth >= ankleWidth * 0.8) {
      feedback.keypointColors[KEYPOINT_INDICES.RIGHT_KNEE] = 'green';
      feedback.correctPoints.push('✓ Knee alignment excellent');
      feedback.score += 15;
    } else {
      feedback.keypointColors[KEYPOINT_INDICES.RIGHT_KNEE] = 'red';
      feedback.incorrectPoints.push('→ Keep knees aligned over toes');
    }
  }

  // Check back posture (should be upright)
  if (isKeypointVisible(leftShoulder) && isKeypointVisible(rightShoulder) && isKeypointVisible(leftHip) && isKeypointVisible(rightHip)) {
    const shoulderCenter = { x: (leftShoulder.x + rightShoulder.x) / 2, y: (leftShoulder.y + rightShoulder.y) / 2 };
    const hipCenter = { x: (leftHip.x + rightHip.x) / 2, y: (leftHip.y + rightHip.y) / 2 };
    const backAngle = Math.atan2(shoulderCenter.x - hipCenter.x, shoulderCenter.y - hipCenter.y) * 180 / Math.PI;
    
    if (Math.abs(backAngle) <= 20) {
      feedback.keypointColors[KEYPOINT_INDICES.LEFT_SHOULDER] = 'green';
      feedback.correctPoints.push('✓ Back upright and strong');
      feedback.score += 15;
    } else {
      feedback.keypointColors[KEYPOINT_INDICES.LEFT_SHOULDER] = 'red';
      feedback.incorrectPoints.push('→ Keep back straight, chest up');
    }
  }

  feedback.feedback = [...feedback.correctPoints, ...feedback.incorrectPoints];
  feedback.score = Math.min(100, Math.max(0, feedback.score));
  return feedback;
};

// Analyze bicep curls form
export const analyzeBicepCurls = (pose: Pose): FormFeedback => {
  const feedback: FormFeedback = {
    score: 50,
    feedback: [],
    keypointColors: {},
    correctPoints: [],
    incorrectPoints: []
  };

  const { keypoints } = pose;
  const leftShoulder = keypoints[KEYPOINT_INDICES.LEFT_SHOULDER];
  const rightShoulder = keypoints[KEYPOINT_INDICES.RIGHT_SHOULDER];
  const leftElbow = keypoints[KEYPOINT_INDICES.LEFT_ELBOW];
  const rightElbow = keypoints[KEYPOINT_INDICES.RIGHT_ELBOW];
  const leftWrist = keypoints[KEYPOINT_INDICES.LEFT_WRIST];
  const rightWrist = keypoints[KEYPOINT_INDICES.RIGHT_WRIST];

  // Check elbow curl angle (should reach < 40° on curl, > 160° extended)
  if (isKeypointVisible(leftShoulder) && isKeypointVisible(leftElbow) && isKeypointVisible(leftWrist)) {
    const leftElbowAngle = calculateAngle(leftShoulder, leftElbow, leftWrist);
    if (leftElbowAngle <= 50 || leftElbowAngle >= 150) {
      feedback.keypointColors[KEYPOINT_INDICES.LEFT_ELBOW] = 'green';
      feedback.correctPoints.push('✓ Good curl range of motion');
      feedback.score += 25;
    } else {
      feedback.keypointColors[KEYPOINT_INDICES.LEFT_WRIST] = 'red';
      feedback.incorrectPoints.push('→ Complete the full curl motion');
    }
  }

  // Check elbow stability (should stay by side)
  if (isKeypointVisible(leftShoulder) && isKeypointVisible(leftElbow)) {
    const elbowDistance = Math.abs(leftElbow.x - leftShoulder.x);
    if (elbowDistance <= 50) {
      feedback.keypointColors[KEYPOINT_INDICES.RIGHT_ELBOW] = 'green';
      feedback.correctPoints.push('✓ Elbows stable at sides');
      feedback.score += 25;
    } else {
      feedback.keypointColors[KEYPOINT_INDICES.RIGHT_ELBOW] = 'red';
      feedback.incorrectPoints.push('→ Keep elbows at your sides');
    }
  }

  feedback.feedback = [...feedback.correctPoints, ...feedback.incorrectPoints];
  feedback.score = Math.min(100, Math.max(0, feedback.score));
  return feedback;
};

// Analyze plank form
export const analyzePlank = (pose: Pose): FormFeedback => {
  const feedback: FormFeedback = {
    score: 50,
    feedback: [],
    keypointColors: {},
    correctPoints: [],
    incorrectPoints: []
  };

  const { keypoints } = pose;
  const leftShoulder = keypoints[KEYPOINT_INDICES.LEFT_SHOULDER];
  const rightShoulder = keypoints[KEYPOINT_INDICES.RIGHT_SHOULDER];
  const leftHip = keypoints[KEYPOINT_INDICES.LEFT_HIP];
  const rightHip = keypoints[KEYPOINT_INDICES.RIGHT_HIP];
  const leftAnkle = keypoints[KEYPOINT_INDICES.LEFT_ANKLE];
  const rightAnkle = keypoints[KEYPOINT_INDICES.RIGHT_ANKLE];

  // Check body alignment (straight line from shoulders to hips to ankles)
  if (isKeypointVisible(leftShoulder) && isKeypointVisible(leftHip) && isKeypointVisible(leftAnkle)) {
    const bodyAngle = Math.abs(calculateAngle(leftShoulder, leftHip, leftAnkle));
    if (bodyAngle >= 165 && bodyAngle <= 195) {
      feedback.keypointColors[KEYPOINT_INDICES.LEFT_HIP] = 'green';
      feedback.correctPoints.push('✓ Perfect plank alignment');
      feedback.score += 30;
    } else {
      feedback.keypointColors[KEYPOINT_INDICES.LEFT_HIP] = 'red';
      feedback.incorrectPoints.push('→ Keep hips level with body');
    }
  }

  // Check shoulder stability
  if (isKeypointVisible(leftShoulder) && isKeypointVisible(rightShoulder)) {
    const shoulderLevel = Math.abs(leftShoulder.y - rightShoulder.y);
    if (shoulderLevel <= 20) {
      feedback.keypointColors[KEYPOINT_INDICES.LEFT_SHOULDER] = 'green';
      feedback.correctPoints.push('✓ Shoulders stable and strong');
      feedback.score += 20;
    } else {
      feedback.keypointColors[KEYPOINT_INDICES.LEFT_SHOULDER] = 'red';
      feedback.incorrectPoints.push('→ Keep shoulders stable');
    }
  }

  feedback.feedback = [...feedback.correctPoints, ...feedback.incorrectPoints];
  feedback.score = Math.min(100, Math.max(0, feedback.score));
  return feedback;
};

// Analyze jumping jacks form
export const analyzeJumpingJacks = (pose: Pose): FormFeedback => {
  const feedback: FormFeedback = {
    score: 50,
    feedback: [],
    keypointColors: {},
    correctPoints: [],
    incorrectPoints: []
  };

  const { keypoints } = pose;
  const leftWrist = keypoints[KEYPOINT_INDICES.LEFT_WRIST];
  const rightWrist = keypoints[KEYPOINT_INDICES.RIGHT_WRIST];
  const leftAnkle = keypoints[KEYPOINT_INDICES.LEFT_ANKLE];
  const rightAnkle = keypoints[KEYPOINT_INDICES.RIGHT_ANKLE];
  const nose = keypoints[KEYPOINT_INDICES.NOSE];

  // Check arm elevation (arms should go overhead)
  if (isKeypointVisible(leftWrist) && isKeypointVisible(rightWrist) && isKeypointVisible(nose)) {
    if (leftWrist.y < nose.y && rightWrist.y < nose.y) {
      feedback.keypointColors[KEYPOINT_INDICES.LEFT_WRIST] = 'green';
      feedback.keypointColors[KEYPOINT_INDICES.RIGHT_WRIST] = 'green';
      feedback.correctPoints.push('✓ Arms reaching overhead properly');
      feedback.score += 25;
    } else {
      feedback.keypointColors[KEYPOINT_INDICES.LEFT_WRIST] = 'red';
      feedback.incorrectPoints.push('→ Raise arms all the way overhead');
    }
  }

  // Check feet position (should spread apart)
  if (isKeypointVisible(leftAnkle) && isKeypointVisible(rightAnkle)) {
    const feetDistance = Math.abs(leftAnkle.x - rightAnkle.x);
    if (feetDistance > 80) {
      feedback.keypointColors[KEYPOINT_INDICES.LEFT_ANKLE] = 'green';
      feedback.correctPoints.push('✓ Good leg spread');
      feedback.score += 25;
    } else {
      feedback.keypointColors[KEYPOINT_INDICES.LEFT_ANKLE] = 'red';
      feedback.incorrectPoints.push('→ Jump with wider stance');
    }
  }

  feedback.feedback = [...feedback.correctPoints, ...feedback.incorrectPoints];
  feedback.score = Math.min(100, Math.max(0, feedback.score));
  return feedback;
};

// Analyze arm circles form
export const analyzeArmCircles = (pose: Pose): FormFeedback => {
  const feedback: FormFeedback = {
    score: 50,
    feedback: [],
    keypointColors: {},
    correctPoints: [],
    incorrectPoints: []
  };

  const { keypoints } = pose;
  const leftShoulder = keypoints[KEYPOINT_INDICES.LEFT_SHOULDER];
  const rightShoulder = keypoints[KEYPOINT_INDICES.RIGHT_SHOULDER];
  const leftWrist = keypoints[KEYPOINT_INDICES.LEFT_WRIST];
  const rightWrist = keypoints[KEYPOINT_INDICES.RIGHT_WRIST];
  const leftElbow = keypoints[KEYPOINT_INDICES.LEFT_ELBOW];
  const rightElbow = keypoints[KEYPOINT_INDICES.RIGHT_ELBOW];

  // Check if arms are extended to sides
  if (isKeypointVisible(leftShoulder) && isKeypointVisible(leftElbow) && isKeypointVisible(leftWrist)) {
    const leftArmAngle = calculateAngle(leftWrist, leftElbow, leftShoulder);
    if (leftArmAngle > 160) {
      feedback.keypointColors[KEYPOINT_INDICES.LEFT_ELBOW] = 'green';
      feedback.correctPoints.push('✓ Left arm fully extended');
      feedback.score += 25;
    } else {
      feedback.keypointColors[KEYPOINT_INDICES.LEFT_ELBOW] = 'red';
      feedback.incorrectPoints.push('→ Straighten left arm completely');
    }
  }

  if (isKeypointVisible(rightShoulder) && isKeypointVisible(rightElbow) && isKeypointVisible(rightWrist)) {
    const rightArmAngle = calculateAngle(rightWrist, rightElbow, rightShoulder);
    if (rightArmAngle > 160) {
      feedback.keypointColors[KEYPOINT_INDICES.RIGHT_ELBOW] = 'green';
      feedback.correctPoints.push('✓ Right arm fully extended');
      feedback.score += 25;
    } else {
      feedback.keypointColors[KEYPOINT_INDICES.RIGHT_ELBOW] = 'red';
      feedback.incorrectPoints.push('→ Straighten right arm completely');
    }
  }

  feedback.feedback = [...feedback.correctPoints, ...feedback.incorrectPoints];
  feedback.score = Math.min(100, Math.max(0, feedback.score));
  return feedback;
};

// Analyze marching in place
export const analyzeMarchingInPlace = (pose: Pose): FormFeedback => {
  const feedback: FormFeedback = {
    score: 50,
    feedback: [],
    keypointColors: {},
    correctPoints: [],
    incorrectPoints: []
  };

  const { keypoints } = pose;
  const leftHip = keypoints[KEYPOINT_INDICES.LEFT_HIP];
  const rightHip = keypoints[KEYPOINT_INDICES.RIGHT_HIP];
  const leftKnee = keypoints[KEYPOINT_INDICES.LEFT_KNEE];
  const rightKnee = keypoints[KEYPOINT_INDICES.RIGHT_KNEE];

  // Check knee lift height (should reach hip level)
  if (isKeypointVisible(leftHip) && isKeypointVisible(leftKnee)) {
    if (leftKnee.y <= leftHip.y + 50) {
      feedback.keypointColors[KEYPOINT_INDICES.LEFT_KNEE] = 'green';
      feedback.correctPoints.push('✓ Good knee lift height');
      feedback.score += 30;
    } else {
      feedback.keypointColors[KEYPOINT_INDICES.LEFT_KNEE] = 'red';
      feedback.incorrectPoints.push('→ Lift knees higher toward hip level');
    }
  }

  // Check posture
  if (isKeypointVisible(leftHip) && isKeypointVisible(rightHip)) {
    const hipLevel = Math.abs(leftHip.y - rightHip.y);
    if (hipLevel < 20) {
      feedback.keypointColors[KEYPOINT_INDICES.LEFT_HIP] = 'green';
      feedback.correctPoints.push('✓ Good upright posture');
      feedback.score += 20;
    } else {
      feedback.keypointColors[KEYPOINT_INDICES.LEFT_HIP] = 'red';
      feedback.incorrectPoints.push('→ Keep hips level and posture straight');
    }
  }

  feedback.feedback = [...feedback.correctPoints, ...feedback.incorrectPoints];
  feedback.score = Math.min(100, Math.max(0, feedback.score));
  return feedback;
};

// Analyze chair squats
export const analyzeChairSquats = (pose: Pose): FormFeedback => {
  const feedback: FormFeedback = {
    score: 50,
    feedback: [],
    keypointColors: {},
    correctPoints: [],
    incorrectPoints: []
  };

  const { keypoints } = pose;
  const leftHip = keypoints[KEYPOINT_INDICES.LEFT_HIP];
  const leftKnee = keypoints[KEYPOINT_INDICES.LEFT_KNEE];
  const leftAnkle = keypoints[KEYPOINT_INDICES.LEFT_ANKLE];
  const leftShoulder = keypoints[KEYPOINT_INDICES.LEFT_SHOULDER];

  // Check knee angle
  if (isKeypointVisible(leftHip) && isKeypointVisible(leftKnee) && isKeypointVisible(leftAnkle)) {
    const kneeAngle = calculateAngle(leftHip, leftKnee, leftAnkle);
    if (kneeAngle >= 80 && kneeAngle <= 110) {
      feedback.keypointColors[KEYPOINT_INDICES.LEFT_KNEE] = 'green';
      feedback.correctPoints.push('✓ Perfect squat depth');
      feedback.score += 30;
    } else if (kneeAngle > 110) {
      feedback.keypointColors[KEYPOINT_INDICES.LEFT_KNEE] = 'yellow';
      feedback.incorrectPoints.push('→ Lower down a bit more for full range');
    } else {
      feedback.keypointColors[KEYPOINT_INDICES.LEFT_KNEE] = 'red';
      feedback.incorrectPoints.push('→ Don\'t squat too deep, just touch the chair');
    }
  }

  // Check upright posture
  if (isKeypointVisible(leftShoulder) && isKeypointVisible(leftHip)) {
    const backAngle = Math.abs(leftShoulder.x - leftHip.x);
    if (backAngle < 40) {
      feedback.keypointColors[KEYPOINT_INDICES.LEFT_SHOULDER] = 'green';
      feedback.correctPoints.push('✓ Excellent upright posture');
      feedback.score += 20;
    } else {
      feedback.keypointColors[KEYPOINT_INDICES.LEFT_SHOULDER] = 'red';
      feedback.incorrectPoints.push('→ Keep chest up and back straighter');
    }
  }

  feedback.feedback = [...feedback.correctPoints, ...feedback.incorrectPoints];
  feedback.score = Math.min(100, Math.max(0, feedback.score));
  return feedback;
};

// Analyze wall push-ups
export const analyzeWallPushups = (pose: Pose): FormFeedback => {
  const feedback: FormFeedback = {
    score: 50,
    feedback: [],
    keypointColors: {},
    correctPoints: [],
    incorrectPoints: []
  };

  const { keypoints } = pose;
  const leftShoulder = keypoints[KEYPOINT_INDICES.LEFT_SHOULDER];
  const rightShoulder = keypoints[KEYPOINT_INDICES.RIGHT_SHOULDER];
  const leftElbow = keypoints[KEYPOINT_INDICES.LEFT_ELBOW];
  const rightElbow = keypoints[KEYPOINT_INDICES.RIGHT_ELBOW];
  const leftWrist = keypoints[KEYPOINT_INDICES.LEFT_WRIST];
  const rightWrist = keypoints[KEYPOINT_INDICES.RIGHT_WRIST];

  // Check elbow bend
  if (isKeypointVisible(leftShoulder) && isKeypointVisible(leftElbow) && isKeypointVisible(leftWrist)) {
    const elbowAngle = calculateAngle(leftShoulder, leftElbow, leftWrist);
    if (elbowAngle >= 70 && elbowAngle <= 120) {
      feedback.keypointColors[KEYPOINT_INDICES.LEFT_ELBOW] = 'green';
      feedback.correctPoints.push('✓ Good elbow bend depth');
      feedback.score += 30;
    } else {
      feedback.keypointColors[KEYPOINT_INDICES.LEFT_ELBOW] = 'red';
      feedback.incorrectPoints.push('→ Bend elbows more to bring chest toward wall');
    }
  }

  // Check shoulder alignment
  if (isKeypointVisible(leftShoulder) && isKeypointVisible(rightShoulder)) {
    const shoulderLevel = Math.abs(leftShoulder.y - rightShoulder.y);
    if (shoulderLevel < 15) {
      feedback.keypointColors[KEYPOINT_INDICES.RIGHT_SHOULDER] = 'green';
      feedback.correctPoints.push('✓ Shoulders level and stable');
      feedback.score += 20;
    } else {
      feedback.keypointColors[KEYPOINT_INDICES.RIGHT_SHOULDER] = 'red';
      feedback.incorrectPoints.push('→ Keep shoulders level throughout movement');
    }
  }

  feedback.feedback = [...feedback.correctPoints, ...feedback.incorrectPoints];
  feedback.score = Math.min(100, Math.max(0, feedback.score));
  return feedback;
};

// Analyze high knees
export const analyzeHighKnees = (pose: Pose): FormFeedback => {
  const feedback: FormFeedback = {
    score: 50,
    feedback: [],
    keypointColors: {},
    correctPoints: [],
    incorrectPoints: []
  };

  const { keypoints } = pose;
  const leftHip = keypoints[KEYPOINT_INDICES.LEFT_HIP];
  const rightHip = keypoints[KEYPOINT_INDICES.RIGHT_HIP];
  const leftKnee = keypoints[KEYPOINT_INDICES.LEFT_KNEE];
  const rightKnee = keypoints[KEYPOINT_INDICES.RIGHT_KNEE];
  const nose = keypoints[KEYPOINT_INDICES.NOSE];

  // Check knee lift height (should reach hip level or higher)
  if (isKeypointVisible(leftHip) && isKeypointVisible(leftKnee)) {
    if (leftKnee.y <= leftHip.y) {
      feedback.keypointColors[KEYPOINT_INDICES.LEFT_KNEE] = 'green';
      feedback.correctPoints.push('✓ Excellent knee height');
      feedback.score += 35;
    } else if (leftKnee.y <= leftHip.y + 30) {
      feedback.keypointColors[KEYPOINT_INDICES.LEFT_KNEE] = 'yellow';
      feedback.correctPoints.push('○ Good effort, lift knees a bit higher');
      feedback.score += 20;
    } else {
      feedback.keypointColors[KEYPOINT_INDICES.LEFT_KNEE] = 'red';
      feedback.incorrectPoints.push('→ Lift knees much higher to hip level');
    }
  }

  // Check upright posture
  if (isKeypointVisible(nose) && isKeypointVisible(leftHip)) {
    const posture = nose.x - leftHip.x;
    if (Math.abs(posture) < 30) {
      feedback.keypointColors[KEYPOINT_INDICES.NOSE] = 'green';
      feedback.correctPoints.push('✓ Great upright running posture');
      feedback.score += 15;
    } else {
      feedback.keypointColors[KEYPOINT_INDICES.NOSE] = 'red';
      feedback.incorrectPoints.push('→ Keep torso upright, don\'t lean too much');
    }
  }

  feedback.feedback = [...feedback.correctPoints, ...feedback.incorrectPoints];
  feedback.score = Math.min(100, Math.max(0, feedback.score));
  return feedback;
};

// Analyze lunges
export const analyzeLunges = (pose: Pose): FormFeedback => {
  const feedback: FormFeedback = {
    score: 50,
    feedback: [],
    keypointColors: {},
    correctPoints: [],
    incorrectPoints: []
  };

  const { keypoints } = pose;
  const leftHip = keypoints[KEYPOINT_INDICES.LEFT_HIP];
  const leftKnee = keypoints[KEYPOINT_INDICES.LEFT_KNEE];
  const leftAnkle = keypoints[KEYPOINT_INDICES.LEFT_ANKLE];
  const rightKnee = keypoints[KEYPOINT_INDICES.RIGHT_KNEE];
  const leftShoulder = keypoints[KEYPOINT_INDICES.LEFT_SHOULDER];

  // Check front knee angle (should be 90 degrees)
  if (isKeypointVisible(leftHip) && isKeypointVisible(leftKnee) && isKeypointVisible(leftAnkle)) {
    const kneeAngle = calculateAngle(leftHip, leftKnee, leftAnkle);
    if (kneeAngle >= 80 && kneeAngle <= 100) {
      feedback.keypointColors[KEYPOINT_INDICES.LEFT_KNEE] = 'green';
      feedback.correctPoints.push('✓ Perfect 90-degree front knee');
      feedback.score += 30;
    } else {
      feedback.keypointColors[KEYPOINT_INDICES.LEFT_KNEE] = 'red';
      feedback.incorrectPoints.push('→ Bend front knee to 90 degrees');
    }
  }

  // Check knee alignment (knee shouldn't go past toes)
  if (isKeypointVisible(leftKnee) && isKeypointVisible(leftAnkle)) {
    if (leftKnee.x <= leftAnkle.x + 20) {
      feedback.keypointColors[KEYPOINT_INDICES.LEFT_ANKLE] = 'green';
      feedback.correctPoints.push('✓ Good knee position over ankle');
      feedback.score += 20;
    } else {
      feedback.keypointColors[KEYPOINT_INDICES.LEFT_ANKLE] = 'red';
      feedback.incorrectPoints.push('→ Don\'t let knee go past toes');
    }
  }

  feedback.feedback = [...feedback.correctPoints, ...feedback.incorrectPoints];
  feedback.score = Math.min(100, Math.max(0, feedback.score));
  return feedback;
};

// Main form analysis function with all exercises
export const analyzeExerciseForm = (exerciseType: string, pose: Pose): FormFeedback => {
  const normalizedType = exerciseType.toLowerCase().replace(/\s+/g, '-');
  
  switch (normalizedType) {
    case 'push-ups':
    case 'push_ups':
    case 'pushups':
      return analyzePushUps(pose);
    case 'squats':
      return analyzeSquats(pose);
    case 'bicep-curls':
    case 'bicep_curls':
      return analyzeBicepCurls(pose);
    case 'plank':
      return analyzePlank(pose);
    case 'jumping-jacks':
    case 'jumping_jacks':
      return analyzeJumpingJacks(pose);
    case 'arm-circles':
    case 'arm_circles':
      return analyzeArmCircles(pose);
    case 'marching-in-place':
    case 'marching_in_place':
      return analyzeMarchingInPlace(pose);
    case 'chair-squats':
    case 'chair_squats':
      return analyzeChairSquats(pose);
    case 'wall-push-ups':
    case 'wall_push-ups':
    case 'wall-pushups':
      return analyzeWallPushups(pose);
    case 'high-knees':
    case 'high_knees':
      return analyzeHighKnees(pose);
    case 'lunges':
      return analyzeLunges(pose);
    default:
      return {
        score: 70,
        feedback: ['Form analysis active - Keep moving!'],
        keypointColors: {},
        correctPoints: ['Maintain good posture'],
        incorrectPoints: []
      };
  }
};