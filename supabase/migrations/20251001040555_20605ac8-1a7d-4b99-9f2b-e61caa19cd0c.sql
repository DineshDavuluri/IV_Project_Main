-- Add exercises suitable for children and elderly people
INSERT INTO exercises (name, description, category, difficulty, target_muscles, equipment_needed, instructions) VALUES
-- Elderly-friendly exercises
('Chair Squats', 'Low-impact squat variation using chair for support, perfect for seniors', 'strength', 'beginner', ARRAY['quadriceps', 'glutes', 'balance'], ARRAY['chair'], ARRAY[
  'Stand in front of a sturdy chair',
  'Feet shoulder-width apart, arms extended forward',
  'Slowly lower yourself until you touch the chair lightly',
  'Push through heels to return to standing',
  'Keep chest up and back straight throughout'
]),
('Wall Push-ups', 'Gentle upper body exercise for all fitness levels', 'strength', 'beginner', ARRAY['chest', 'shoulders', 'triceps'], ARRAY['wall'], ARRAY[
  'Stand arm''s length from wall',
  'Place hands flat on wall at shoulder height',
  'Bend elbows to bring chest toward wall',
  'Push back to starting position',
  'Keep body straight from head to heels'
]),
('Seated Leg Raises', 'Core and leg strengthening while seated', 'strength', 'beginner', ARRAY['hip flexors', 'core', 'quadriceps'], ARRAY['chair'], ARRAY[
  'Sit upright in chair with feet flat on floor',
  'Hold sides of chair for support',
  'Straighten one leg and lift it up',
  'Hold for 2-3 seconds',
  'Lower slowly and repeat with other leg'
]),
('Arm Circles', 'Shoulder mobility and warm-up exercise', 'flexibility', 'beginner', ARRAY['shoulders', 'upper back'], ARRAY['none'], ARRAY[
  'Stand with feet shoulder-width apart',
  'Extend arms straight out to sides',
  'Make small circles forward for 15 seconds',
  'Reverse direction for 15 seconds',
  'Gradually increase circle size'
]),
('Marching in Place', 'Low-impact cardio for all ages', 'cardio', 'beginner', ARRAY['hip flexors', 'cardiovascular', 'coordination'], ARRAY['none'], ARRAY[
  'Stand tall with good posture',
  'Lift one knee to hip height',
  'Lower it and lift the other knee',
  'Swing arms naturally as you march',
  'Maintain steady, comfortable pace'
]),
('Standing Calf Raises', 'Strengthen lower legs and improve balance', 'strength', 'beginner', ARRAY['calves', 'ankles', 'balance'], ARRAY['chair or wall for support'], ARRAY[
  'Stand with feet hip-width apart',
  'Hold chair or wall for balance if needed',
  'Rise up onto toes as high as possible',
  'Hold for 2 seconds',
  'Lower slowly back to floor'
]),
('Seated Shoulder Rolls', 'Gentle shoulder mobility exercise', 'flexibility', 'beginner', ARRAY['shoulders', 'upper back', 'neck'], ARRAY['chair'], ARRAY[
  'Sit upright in chair with feet flat',
  'Relax arms at your sides',
  'Roll shoulders forward in circular motion',
  'Complete 10 rolls forward',
  'Reverse direction for 10 rolls backward'
]),
('Knee to Chest Stretch', 'Gentle lower back and hip stretch', 'flexibility', 'beginner', ARRAY['lower back', 'hips', 'glutes'], ARRAY['mat or carpet'], ARRAY[
  'Lie on back with knees bent',
  'Bring one knee toward chest',
  'Hold knee with both hands',
  'Hold stretch for 20-30 seconds',
  'Switch legs and repeat'
]),

-- Children-friendly exercises
('Star Jumps', 'Fun jumping exercise that forms star shape', 'cardio', 'beginner', ARRAY['full body', 'cardiovascular', 'coordination'], ARRAY['none'], ARRAY[
  'Start with feet together, arms at sides',
  'Jump up spreading arms and legs wide like a star',
  'Land softly with feet apart and arms up',
  'Jump back to starting position',
  'Keep movements controlled and fun'
]),
('Bear Crawls', 'Animal-inspired movement for strength and coordination', 'strength', 'beginner', ARRAY['core', 'shoulders', 'coordination'], ARRAY['none'], ARRAY[
  'Start on hands and knees',
  'Lift knees slightly off ground',
  'Move forward by stepping with opposite hand and foot',
  'Keep back flat and core tight',
  'Move slowly and controlled like a bear'
]),
('Rainbow Jumps', 'Side-to-side jumping exercise', 'cardio', 'beginner', ARRAY['legs', 'cardiovascular', 'coordination'], ARRAY['none'], ARRAY[
  'Stand with feet together',
  'Jump to the right, landing softly',
  'Jump back to center',
  'Jump to the left',
  'Continue jumping side to side like drawing a rainbow'
]),
('Superman Hold', 'Core strengthening exercise on floor', 'core', 'beginner', ARRAY['lower back', 'glutes', 'shoulders'], ARRAY['mat'], ARRAY[
  'Lie face down on mat',
  'Extend arms forward above head',
  'Lift arms, chest, and legs off the ground',
  'Hold position for 5-10 seconds',
  'Lower down and rest, then repeat'
]),
('Toe Touches', 'Standing flexibility exercise', 'flexibility', 'beginner', ARRAY['hamstrings', 'lower back', 'calves'], ARRAY['none'], ARRAY[
  'Stand with feet hip-width apart',
  'Reach arms overhead',
  'Slowly bend forward from hips',
  'Try to touch toes (go as far as comfortable)',
  'Rise back up slowly to starting position'
]),
('Bunny Hops', 'Fun jumping exercise for coordination', 'cardio', 'beginner', ARRAY['legs', 'cardiovascular', 'coordination'], ARRAY['none'], ARRAY[
  'Stand with feet together',
  'Bend knees slightly',
  'Jump forward with both feet together like a bunny',
  'Land softly on balls of feet',
  'Continue hopping forward in small jumps'
]),
('Windmills', 'Dynamic stretching for torso and shoulders', 'flexibility', 'beginner', ARRAY['core', 'shoulders', 'flexibility'], ARRAY['none'], ARRAY[
  'Stand with feet wide apart',
  'Extend arms straight out to sides',
  'Bend forward and touch right hand to left foot',
  'Stand up and touch left hand to right foot',
  'Continue alternating in windmill motion'
]),
('Crab Walk', 'Reverse crawling exercise for strength', 'strength', 'beginner', ARRAY['triceps', 'core', 'glutes', 'shoulders'], ARRAY['none'], ARRAY[
  'Sit on floor with knees bent, feet flat',
  'Place hands behind you, fingers pointing toward feet',
  'Lift hips off ground',
  'Walk backward or forward on hands and feet',
  'Keep hips lifted throughout movement'
]);
