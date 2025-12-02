import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Search, Dumbbell, Play, Filter } from 'lucide-react';

interface Exercise {
  id: string;
  name: string;
  description: string;
  category: string;
  difficulty: string;
  target_muscles: string[];
  equipment_needed: string[];
  instructions: string[];
}

interface ExerciseLibraryProps {
  onSelectExercise?: (exercise: Exercise) => void;
  selectedExercise?: Exercise | null;
}

const CATEGORIES = [
  'All',
  'Strength Training',
  'Cardio',
  'Flexibility',
  'Core',
  'Upper Body',
  'Lower Body',
  'Full Body'
];

const DIFFICULTY_LEVELS = [
  'All',
  'Beginner',
  'Intermediate',
  'Advanced'
];

export const ExerciseLibrary = ({ onSelectExercise, selectedExercise }: ExerciseLibraryProps) => {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [filteredExercises, setFilteredExercises] = useState<Exercise[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');

  useEffect(() => {
    loadExercises();
  }, []);

  useEffect(() => {
    filterExercises();
  }, [exercises, searchQuery, selectedCategory, selectedDifficulty]);

  const loadExercises = async () => {
    try {
      const { data, error } = await supabase
        .from('exercises')
        .select('*')
        .order('name');

      if (error) throw error;

      setExercises(data || []);
    } catch (error) {
      console.error('Error loading exercises:', error);
      toast.error('Failed to load exercises');
    } finally {
      setIsLoading(false);
    }
  };

  const filterExercises = () => {
    let filtered = exercises;

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(exercise =>
        exercise.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        exercise.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        exercise.target_muscles.some(muscle => 
          muscle.toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
    }

    // Category filter
    if (selectedCategory !== 'All') {
      filtered = filtered.filter(exercise => 
        exercise.category === selectedCategory
      );
    }

    // Difficulty filter
    if (selectedDifficulty !== 'All') {
      filtered = filtered.filter(exercise => 
        exercise.difficulty === selectedDifficulty
      );
    }

    setFilteredExercises(filtered);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty?.toLowerCase()) {
      case 'beginner':
        return 'bg-success text-success-foreground';
      case 'intermediate':
        return 'bg-accent text-accent-foreground';
      case 'advanced':
        return 'bg-destructive text-destructive-foreground';
      default:
        return 'bg-secondary text-secondary-foreground';
    }
  };

  if (isLoading) {
    return (
      <Card className="border-primary/20 bg-gradient-card shadow-medium">
        <CardContent className="p-6 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading exercises...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-primary/20 bg-gradient-card shadow-strong">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Dumbbell className="h-5 w-5 text-primary" />
          Exercise Library
        </CardTitle>
        <CardDescription>
          Choose from our comprehensive collection of exercises
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Filters */}
        <div className="space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search exercises..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Filter Dropdowns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium flex items-center gap-2">
                <Filter className="h-4 w-4" />
                Category
              </label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Difficulty</label>
              <Select value={selectedDifficulty} onValueChange={setSelectedDifficulty}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DIFFICULTY_LEVELS.map((level) => (
                    <SelectItem key={level} value={level}>
                      {level}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Exercise Grid */}
        <div className="grid gap-4">
          {filteredExercises.length === 0 ? (
            <div className="text-center py-8">
              <Dumbbell className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-lg font-medium">No exercises found</p>
              <p className="text-muted-foreground">Try adjusting your search or filters</p>
            </div>
          ) : (
            filteredExercises.map((exercise) => (
              <div
                key={exercise.id}
                className={`p-4 border rounded-lg transition-all cursor-pointer ${
                  selectedExercise?.id === exercise.id
                    ? 'border-primary bg-primary/5 shadow-glow'
                    : 'border-primary/10 bg-muted/20 hover:border-primary/30 hover:bg-primary/5'
                }`}
                onClick={() => onSelectExercise?.(exercise)}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-lg">{exercise.name}</h3>
                    <p className="text-muted-foreground text-sm mb-2">
                      {exercise.description}
                    </p>
                  </div>
                  {onSelectExercise && (
                    <Button
                      size="sm"
                      className="bg-gradient-primary hover:shadow-glow ml-4"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectExercise(exercise);
                      }}
                    >
                      <Play className="h-4 w-4 mr-1" />
                      Select
                    </Button>
                  )}
                </div>

                <div className="space-y-3">
                  {/* Exercise Info */}
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline" className="border-primary/30">
                      {exercise.category}
                    </Badge>
                    <Badge className={getDifficultyColor(exercise.difficulty)}>
                      {exercise.difficulty}
                    </Badge>
                  </div>

                  {/* Target Muscles */}
                  {exercise.target_muscles && exercise.target_muscles.length > 0 && (
                    <div>
                      <p className="text-sm font-medium mb-1">Target Muscles:</p>
                      <div className="flex flex-wrap gap-1">
                        {exercise.target_muscles.map((muscle, idx) => (
                          <Badge key={idx} variant="secondary" className="text-xs">
                            {muscle}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Equipment */}
                  {exercise.equipment_needed && exercise.equipment_needed.length > 0 && (
                    <div>
                      <p className="text-sm font-medium mb-1">Equipment:</p>
                      <div className="flex flex-wrap gap-1">
                        {exercise.equipment_needed.map((equipment, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs border-accent/30">
                            {equipment}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Instructions Preview */}
                  {exercise.instructions && exercise.instructions.length > 0 && (
                    <div>
                      <p className="text-sm font-medium mb-1">Instructions:</p>
                      <p className="text-xs text-muted-foreground">
                        {exercise.instructions[0]}
                        {exercise.instructions.length > 1 && ` (+${exercise.instructions.length - 1} more steps)`}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Results Summary */}
        <div className="text-center text-sm text-muted-foreground">
          Showing {filteredExercises.length} of {exercises.length} exercises
        </div>
      </CardContent>
    </Card>
  );
};