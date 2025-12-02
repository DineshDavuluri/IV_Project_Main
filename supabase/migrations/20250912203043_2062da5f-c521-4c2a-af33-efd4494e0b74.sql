-- Insert sample exercises for better user experience
INSERT INTO public.exercises (name, description, category, difficulty, target_muscles, equipment_needed, instructions) VALUES
-- Push-ups
('Push-ups', 'A fundamental upper body exercise that targets chest, shoulders, and arms while engaging the core.', 'Strength Training', 'Beginner', 
 ARRAY['Chest', 'Shoulders', 'Triceps', 'Core'], 
 ARRAY['None'], 
 ARRAY[
   'Start in a plank position with hands slightly wider than shoulder-width apart',
   'Keep your body in a straight line from head to heels',
   'Lower your chest towards the ground by bending your elbows',
   'Push back up to the starting position',
   'Repeat for desired number of reps'
 ]),

-- Squats
('Squats', 'A compound lower body exercise that works multiple muscle groups and improves functional movement.', 'Strength Training', 'Beginner',
 ARRAY['Quadriceps', 'Glutes', 'Hamstrings', 'Core'],
 ARRAY['None'],
 ARRAY[
   'Stand with feet shoulder-width apart, toes slightly pointed out',
   'Keep your chest up and core engaged',
   'Lower your body by pushing your hips back and bending your knees',
   'Go down until your thighs are parallel to the floor',
   'Drive through your heels to return to standing position'
 ]),

-- Plank
('Plank', 'An isometric core exercise that builds stability and strength throughout the entire body.', 'Core', 'Beginner',
 ARRAY['Core', 'Shoulders', 'Back'],
 ARRAY['None'],
 ARRAY[
   'Start in a push-up position but rest on your forearms',
   'Keep your body in a straight line from head to heels',
   'Engage your core and avoid sagging or raising your hips',
   'Hold the position for the desired duration',
   'Breathe normally throughout the hold'
 ]),

-- Jumping Jacks
('Jumping Jacks', 'A cardio exercise that increases heart rate while working the entire body.', 'Cardio', 'Beginner',
 ARRAY['Full Body', 'Cardiovascular'],
 ARRAY['None'],
 ARRAY[
   'Stand upright with your legs together and arms at your sides',
   'Jump up and spread your feet shoulder-width apart',
   'Simultaneously raise your arms overhead',
   'Jump back to the starting position',
   'Repeat at a steady rhythm'
 ]),

-- Mountain Climbers
('Mountain Climbers', 'A dynamic exercise that combines cardio with core strengthening.', 'Cardio', 'Intermediate',
 ARRAY['Core', 'Shoulders', 'Legs', 'Cardiovascular'],
 ARRAY['None'],
 ARRAY[
   'Start in a high plank position',
   'Bring your right knee towards your chest',
   'Quickly switch legs, bringing left knee to chest while extending right leg back',
   'Continue alternating legs in a running motion',
   'Keep your core tight and hips level throughout'
 ]),

-- Lunges
('Lunges', 'A unilateral lower body exercise that improves balance and strengthens legs individually.', 'Strength Training', 'Beginner',
 ARRAY['Quadriceps', 'Glutes', 'Hamstrings', 'Calves'],
 ARRAY['None'],
 ARRAY[
   'Stand upright with feet hip-width apart',
   'Step forward with one leg, lowering your hips',
   'Lower until both knees are bent at 90-degree angles',
   'Push back to the starting position',
   'Repeat with the other leg'
 ]),

-- Burpees
('Burpees', 'A full-body exercise that combines strength training with cardiovascular conditioning.', 'Full Body', 'Advanced',
 ARRAY['Full Body', 'Cardiovascular', 'Core'],
 ARRAY['None'],
 ARRAY[
   'Start standing upright',
   'Drop into a squat position with hands on the ground',
   'Jump your feet back into a plank position',
   'Perform a push-up (optional)',
   'Jump your feet back to squat position',
   'Explode up with arms overhead'
 ]),

-- High Knees
('High Knees', 'A cardio exercise that improves coordination and strengthens the hip flexors.', 'Cardio', 'Beginner',
 ARRAY['Hip Flexors', 'Core', 'Cardiovascular'],
 ARRAY['None'],
 ARRAY[
   'Stand with feet hip-width apart',
   'Lift one knee up towards your chest as high as possible',
   'Quickly lower it and lift the other knee',
   'Pump your arms as you alternate knees',
   'Maintain a fast pace throughout'
 ]);

-- Create a trigger to automatically update the updated_at column for exercises
CREATE OR REPLACE FUNCTION public.update_exercises_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add updated_at column if it doesn't exist and create trigger
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'exercises' 
    AND column_name = 'updated_at'
    AND table_schema = 'public'
  ) THEN
    ALTER TABLE public.exercises ADD COLUMN updated_at TIMESTAMP WITH TIME ZONE DEFAULT now();
  END IF;
END $$;

-- Create trigger for automatic timestamp updates on exercises
DROP TRIGGER IF EXISTS update_exercises_updated_at_trigger ON public.exercises;
CREATE TRIGGER update_exercises_updated_at_trigger
  BEFORE UPDATE ON public.exercises
  FOR EACH ROW
  EXECUTE FUNCTION public.update_exercises_updated_at();