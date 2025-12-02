-- Add the remaining exercises for the 10-exercise form analysis system
INSERT INTO exercises (name, description, category, difficulty, target_muscles, equipment_needed, instructions) VALUES 
(
  'Bicep Curls',
  'Isolation exercise targeting the biceps',
  'strength',
  'beginner',
  ARRAY['biceps', 'forearms'],
  ARRAY['dumbbells'],
  ARRAY[
    'Stand with feet shoulder-width apart holding weights',
    'Keep upper arms fixed at your sides',
    'Curl weights up by flexing biceps',
    'Lower weights back to starting position with control',
    'Keep elbows stationary throughout movement'
  ]
),
(
  'Lunges',
  'Single-leg exercise for lower body strength and stability',
  'strength',
  'beginner',
  ARRAY['quadriceps', 'glutes', 'hamstrings', 'calves'],
  ARRAY['none'],
  ARRAY[
    'Stand tall with feet hip-width apart',
    'Step forward with one leg',
    'Lower hips until both knees are bent at 90 degrees',
    'Push back to starting position',
    'Alternate legs or complete set on one side'
  ]
),
(
  'Shoulder Press',
  'Overhead pressing exercise for shoulder development',
  'strength',
  'intermediate',
  ARRAY['shoulders', 'triceps', 'core'],
  ARRAY['dumbbells'],
  ARRAY[
    'Stand with feet shoulder-width apart',
    'Hold weights at shoulder level with palms facing forward',
    'Press weights overhead until arms are fully extended',
    'Lower weights back to shoulder level with control',
    'Keep core engaged throughout movement'
  ]
),
(
  'Side Plank',
  'Core strengthening exercise focusing on obliques',
  'core',
  'intermediate',
  ARRAY['core', 'obliques', 'shoulders'],
  ARRAY['none'],
  ARRAY[
    'Lie on your side with legs extended',
    'Prop yourself up on forearm or hand',
    'Lift hips to create straight line from head to feet',
    'Hold position while breathing steadily',
    'Switch sides and repeat'
  ]
),
(
  'High Knees',
  'Dynamic cardio exercise that improves coordination',
  'cardio',
  'beginner',
  ARRAY['quadriceps', 'hip flexors', 'core', 'calves'],
  ARRAY['none'],
  ARRAY[
    'Stand tall with feet hip-width apart',
    'Lift right knee toward chest as high as possible',
    'Quickly lower right leg and lift left knee',
    'Continue alternating knees at a rapid pace',
    'Pump arms naturally as you march in place'
  ]
);