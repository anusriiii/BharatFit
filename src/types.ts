export type FitnessGoal = 'weight-loss' | 'weight-gain' | 'general-fitness';
export type FoodPreference = 'veg' | 'non-veg';
export type BudgetLevel = 'low' | 'medium' | 'high';

export interface UserProfile {
  name: string;
  age: number;
  weight: number;
  targetWeight: number;
  height: number;
  goal: FitnessGoal;
  preference: FoodPreference;
  specificPreferences: string;
  budget: BudgetLevel;
}

export interface FitnessPlan {
  workoutPlan: string;
  dietPlan: string;
  dailyGuidance: string;
  progressTracking: string;
  explanation: string;
  consistencyTips: string;
}
