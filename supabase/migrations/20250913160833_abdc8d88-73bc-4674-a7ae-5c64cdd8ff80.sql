-- Insert additional sample exercises for better user experience
INSERT INTO public.exercises (name, description, category, difficulty, target_muscles, equipment_needed, instructions) VALUES
-- Jumping Jacks
('Jumping Jacks', 'A cardio exercise that increases heart rate while working the entire body.', 'cardio', 'beginner',
 ARRAY['Full Body', 'Cardiovascular'],
 ARRAY['none'],
 ARRAY[
   'Stand upright with your legs together and arms at your sides',
   'Jump up and spread your feet shoulder-width apart',
   'Simultaneously raise your arms overhead',
   'Jump back to the starting position',
   'Repeat at a steady rhythm'
 ]),

-- Mountain Climbers  
('Mountain Climbers', 'A dynamic exercise that combines cardio with core strengthening.', 'cardio', 'intermediate',
 ARRAY['Core', 'Shoulders', 'Legs', 'Cardiovascular'],
 ARRAY['none'],
 ARRAY[
   'Start in a high plank position',
   'Bring your right knee towards your chest',
   'Quickly switch legs, bringing left knee to chest while extending right leg back',
   'Continue alternating legs in a running motion',
   'Keep your core tight and hips level throughout'
 ]),

-- Lunges
('Lunges', 'A unilateral lower body exercise that improves balance and strengthens legs individually.', 'strength', 'beginner',
 ARRAY['Quadriceps', 'Glutes', 'Hamstrings', 'Calves'],
 ARRAY['none'],
 ARRAY[
   'Stand upright with feet hip-width apart',
   'Step forward with one leg, lowering your hips',
   'Lower until both knees are bent at 90-degree angles',
   'Push back to the starting position',
   'Repeat with the other leg'
 ]),

-- Burpees
('Burpees', 'A full-body exercise that combines strength training with cardiovascular conditioning.', 'strength', 'advanced',
 ARRAY['Full Body', 'Cardiovascular', 'Core'],
 ARRAY['none'],
 ARRAY[
   'Start standing upright',
   'Drop into a squat position with hands on the ground',
   'Jump your feet back into a plank position',
   'Perform a push-up (optional)',
   'Jump your feet back to squat position',
   'Explode up with arms overhead'
 ]),

-- High Knees
('High Knees', 'A cardio exercise that improves coordination and strengthens the hip flexors.', 'cardio', 'beginner',
 ARRAY['Hip Flexors', 'Core', 'Cardiovascular'],
 ARRAY['none'],
 ARRAY[
   'Stand with feet hip-width apart',
   'Lift one knee up towards your chest as high as possible',
   'Quickly lower it and lift the other knee',
   'Pump your arms as you alternate knees',
   'Maintain a fast pace throughout'
 ]);