/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Dumbbell, 
  Utensils, 
  Target, 
  IndianRupee, 
  User, 
  ChevronRight, 
  Loader2, 
  CheckCircle2, 
  Info,
  Sparkles,
  ArrowLeft,
  Brain,
  Check,
  Sun,
  LineChart
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { UserProfile, FitnessPlan, FitnessGoal, FoodPreference, BudgetLevel } from './types';
import { generateFitnessPlan } from './services/gemini';
import VoiceCoach from './components/VoiceCoach';
import ProgressTracker from './components/ProgressTracker';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [step, setStep] = useState<'input' | 'loading' | 'result'>('input');
  const [profile, setProfile] = useState<UserProfile>({
    name: '',
    age: 20,
    weight: 65,
    targetWeight: 60,
    height: 170,
    goal: 'general-fitness',
    preference: 'veg',
    specificPreferences: '',
    budget: 'medium'
  });
  const [plan, setPlan] = useState<FitnessPlan | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setStep('loading');
    setError(null);
    try {
      const generatedPlan = await generateFitnessPlan(profile);
      setPlan(generatedPlan);
      setStep('result');
    } catch (err) {
      console.error(err);
      setError('Failed to generate your plan. Please try again.');
      setStep('input');
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFCFB] text-[#1A1A1A] font-sans selection:bg-emerald-100">
      {/* Header */}
      <header className="border-b border-black/5 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-white">
              <Dumbbell size={18} />
            </div>
            <span className="font-bold text-xl tracking-tight">BharatFit</span>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-sm font-medium text-black/60">
            <span>Student AI Planner</span>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 sm:py-12">
        <AnimatePresence mode="wait">
          {step === 'input' && (
            <motion.div
              key="input"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-2xl mx-auto"
            >
              <div className="text-center mb-10">
                <h1 className="text-4xl font-bold tracking-tight mb-4">Your Personal Fitness Journey Starts Here</h1>
                <p className="text-black/60 text-lg">Tailored workout and diet plans for Indian students, optimized for your budget and goals.</p>
              </div>

              <div className="bg-white rounded-3xl border border-black/5 shadow-sm p-6 sm:p-10 space-y-8">
                {/* Name */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold uppercase tracking-wider text-black/40 flex items-center gap-2">
                    <User size={14} /> Name
                  </label>
                  <input 
                    type="text" 
                    value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                    placeholder="Enter your name"
                    className="w-full px-4 py-3 rounded-xl border border-black/10 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                  />
                </div>

                {/* Age, Weight, Target Weight, Height */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold uppercase tracking-wider text-black/40 flex items-center gap-2">
                      <User size={14} /> Age
                    </label>
                    <input 
                      type="number" 
                      value={profile.age}
                      onChange={(e) => setProfile({ ...profile, age: parseInt(e.target.value) || 0 })}
                      className="w-full px-4 py-3 rounded-xl border border-black/10 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold uppercase tracking-wider text-black/40 flex items-center gap-2">
                      <Dumbbell size={14} /> Current (kg)
                    </label>
                    <input 
                      type="number" 
                      value={profile.weight}
                      onChange={(e) => setProfile({ ...profile, weight: parseInt(e.target.value) || 0 })}
                      className="w-full px-4 py-3 rounded-xl border border-black/10 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold uppercase tracking-wider text-black/40 flex items-center gap-2">
                      <Target size={14} /> Target (kg)
                    </label>
                    <input 
                      type="number" 
                      value={profile.targetWeight}
                      onChange={(e) => setProfile({ ...profile, targetWeight: parseInt(e.target.value) || 0 })}
                      className="w-full px-4 py-3 rounded-xl border border-black/10 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold uppercase tracking-wider text-black/40 flex items-center gap-2">
                      <User size={14} /> Height (cm)
                    </label>
                    <input 
                      type="number" 
                      value={profile.height}
                      onChange={(e) => setProfile({ ...profile, height: parseInt(e.target.value) || 0 })}
                      className="w-full px-4 py-3 rounded-xl border border-black/10 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                    />
                  </div>
                </div>

                {/* Fitness Goal */}
                <div className="space-y-3">
                  <label className="text-sm font-semibold uppercase tracking-wider text-black/40 flex items-center gap-2">
                    <Target size={14} /> Fitness Goal
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {(['weight-loss', 'weight-gain', 'general-fitness'] as FitnessGoal[]).map((goal) => (
                      <button
                        key={goal}
                        onClick={() => setProfile({ ...profile, goal })}
                        className={cn(
                          "px-4 py-3 rounded-xl border text-sm font-medium transition-all",
                          profile.goal === goal 
                            ? "bg-emerald-50 border-emerald-500 text-emerald-700 shadow-sm" 
                            : "bg-white border-black/10 hover:border-black/20 text-black/70"
                        )}
                      >
                        {goal.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Food Preference */}
                <div className="space-y-3">
                  <label className="text-sm font-semibold uppercase tracking-wider text-black/40 flex items-center gap-2">
                    <Utensils size={14} /> Food Preference
                  </label>
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    {(['veg', 'non-veg'] as FoodPreference[]).map((pref) => (
                      <button
                        key={pref}
                        onClick={() => setProfile({ ...profile, preference: pref })}
                        className={cn(
                          "px-4 py-3 rounded-xl border text-sm font-medium transition-all",
                          profile.preference === pref 
                            ? "bg-emerald-50 border-emerald-500 text-emerald-700 shadow-sm" 
                            : "bg-white border-black/10 hover:border-black/20 text-black/70"
                        )}
                      >
                        {pref.charAt(0).toUpperCase() + pref.slice(1)}
                      </button>
                    ))}
                  </div>
                  <input 
                    type="text" 
                    value={profile.specificPreferences}
                    onChange={(e) => setProfile({ ...profile, specificPreferences: e.target.value })}
                    placeholder="Specific preferences or allergies (e.g., No dairy, love paneer)"
                    className="w-full px-4 py-3 rounded-xl border border-black/10 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all text-sm"
                  />
                </div>

                {/* Budget */}
                <div className="space-y-3">
                  <label className="text-sm font-semibold uppercase tracking-wider text-black/40 flex items-center gap-2">
                    <IndianRupee size={14} /> Monthly Budget
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {(['low', 'medium', 'high'] as BudgetLevel[]).map((b) => (
                      <button
                        key={b}
                        onClick={() => setProfile({ ...profile, budget: b })}
                        className={cn(
                          "px-4 py-3 rounded-xl border text-sm font-medium transition-all",
                          profile.budget === b 
                            ? "bg-emerald-50 border-emerald-500 text-emerald-700 shadow-sm" 
                            : "bg-white border-black/10 hover:border-black/20 text-black/70"
                        )}
                      >
                        {b.charAt(0).toUpperCase() + b.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>

                {error && (
                  <div className="p-4 bg-red-50 border border-red-100 text-red-600 rounded-xl text-sm">
                    {error}
                  </div>
                )}

                <button
                  onClick={handleGenerate}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 group"
                >
                  Generate My Plan
                  <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </div>

              {/* Info Section */}
              <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="bg-emerald-50/50 rounded-3xl p-6 border border-emerald-100/50">
                  <h3 className="font-bold text-emerald-800 mb-4 flex items-center gap-2">
                    <Sparkles size={18} className="text-emerald-600" />
                    Key Features
                  </h3>
                  <ul className="space-y-3">
                    {[
                      'Provides personalized fitness plans',
                      'Supports Indian food habits',
                      'Budget-friendly recommendations',
                      'Real-time AI generation',
                      'Student-focused solution'
                    ].map((feature, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-emerald-900/80 font-medium">
                        <Check size={16} className="text-emerald-500 shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-blue-50/50 rounded-3xl p-6 border border-blue-100/50">
                  <h3 className="font-bold text-blue-800 mb-4 flex items-center gap-2">
                    <Brain size={18} className="text-blue-600" />
                    🧠 AIML Concepts Used
                  </h3>
                  <ul className="space-y-3">
                    {[
                      'Generative AI',
                      'Prompt Engineering',
                      'Natural Language Processing',
                      'AI Recommendation System'
                    ].map((concept, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-blue-900/80 font-medium">
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0 mt-1.5" />
                        <span>{concept}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          )}

          {step === 'loading' && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-20 text-center"
            >
              <div className="relative">
                <Loader2 size={64} className="text-emerald-600 animate-spin" />
                <Sparkles className="absolute -top-2 -right-2 text-emerald-400 animate-pulse" />
              </div>
              <h2 className="text-2xl font-bold mt-8">Crafting Your BharatFit Plan...</h2>
              <p className="text-black/50 mt-2 max-w-sm">Our AI is analyzing local Indian foods and student-friendly exercises for you.</p>
            </motion.div>
          )}

          {step === 'result' && plan && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              <div className="flex items-center justify-between">
                <button 
                  onClick={() => setStep('input')}
                  className="flex items-center gap-2 text-black/50 hover:text-black transition-colors font-medium"
                >
                  <ArrowLeft size={18} /> Edit Profile
                </button>
                <div className="flex items-center gap-2 px-4 py-1.5 bg-emerald-50 text-emerald-700 rounded-full text-sm font-semibold border border-emerald-100">
                  <CheckCircle2 size={14} /> Plan Ready
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Content */}
                <div className="lg:col-span-2 space-y-8">
                  {/* Workout Plan */}
                  <section className="bg-white rounded-3xl border border-black/5 shadow-sm overflow-hidden">
                    <div className="bg-emerald-600 px-6 py-4 flex items-center gap-3 text-white">
                      <Dumbbell size={20} />
                      <h3 className="font-bold text-lg">Weekly Workout Plan</h3>
                    </div>
                    <div className="p-6 sm:p-8 prose prose-emerald max-w-none prose-headings:font-bold prose-p:text-black/70 prose-li:text-black/70">
                      <ReactMarkdown>{plan.workoutPlan}</ReactMarkdown>
                    </div>
                  </section>

                  {/* Diet Plan */}
                  <section className="bg-white rounded-3xl border border-black/5 shadow-sm overflow-hidden">
                    <div className="bg-orange-500 px-6 py-4 flex items-center gap-3 text-white">
                      <Utensils size={20} />
                      <h3 className="font-bold text-lg">Daily Diet Plan</h3>
                    </div>
                    <div className="p-6 sm:p-8 prose prose-orange max-w-none prose-headings:font-bold prose-p:text-black/70 prose-li:text-black/70">
                      <ReactMarkdown>{plan.dietPlan}</ReactMarkdown>
                    </div>
                  </section>

                  {/* Daily Guidance */}
                  <section className="bg-white rounded-3xl border border-black/5 shadow-sm overflow-hidden">
                    <div className="bg-blue-500 px-6 py-4 flex items-center gap-3 text-white">
                      <Sun size={20} />
                      <h3 className="font-bold text-lg">Daily Guidance</h3>
                    </div>
                    <div className="p-6 sm:p-8 prose prose-blue max-w-none prose-headings:font-bold prose-p:text-black/70 prose-li:text-black/70">
                      <ReactMarkdown>{plan.dailyGuidance}</ReactMarkdown>
                    </div>
                  </section>

                  {/* Progress Tracking */}
                  <section className="bg-white rounded-3xl border border-black/5 shadow-sm overflow-hidden">
                    <div className="bg-indigo-500 px-6 py-4 flex items-center gap-3 text-white">
                      <LineChart size={20} />
                      <h3 className="font-bold text-lg">Progress Tracking</h3>
                    </div>
                    <div className="p-6 sm:p-8 prose prose-indigo max-w-none prose-headings:font-bold prose-p:text-black/70 prose-li:text-black/70">
                      <ReactMarkdown>{plan.progressTracking}</ReactMarkdown>
                    </div>
                  </section>
                </div>

                {/* Sidebar */}
                <div className="space-y-8">
                  {/* Progress Tracker */}
                  <ProgressTracker currentWeight={profile.weight} targetWeight={profile.targetWeight} />

                  {/* Voice Coach */}
                  <VoiceCoach profile={profile} plan={plan} />

                  {/* Explanation */}
                  <section className="bg-white rounded-3xl border border-black/5 shadow-sm p-6 space-y-4">
                    <div className="flex items-center gap-2 text-emerald-600 font-bold">
                      <Info size={18} />
                      <h4>Why this works</h4>
                    </div>
                    <div className="text-sm text-black/70 leading-relaxed prose prose-sm max-w-none">
                      <ReactMarkdown>{plan.explanation}</ReactMarkdown>
                    </div>
                  </section>

                  {/* Consistency Tips */}
                  <section className="bg-emerald-900 rounded-3xl text-white p-6 space-y-4 shadow-xl shadow-emerald-900/20">
                    <div className="flex items-center gap-2 font-bold">
                      <Sparkles size={18} className="text-emerald-400" />
                      <h4>Consistency Tips</h4>
                    </div>
                    <div className="text-sm text-emerald-50/80 leading-relaxed prose prose-invert prose-sm max-w-none">
                      <ReactMarkdown>{plan.consistencyTips}</ReactMarkdown>
                    </div>
                  </section>

                  {/* Profile Summary & BMI */}
                  <section className="bg-black/5 rounded-3xl p-6 space-y-6">
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-widest text-black/40 mb-4">Your Profile</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <p className="text-[10px] uppercase text-black/40 font-bold">Goal</p>
                          <p className="text-sm font-semibold">{profile.goal.replace('-', ' ')}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] uppercase text-black/40 font-bold">Budget</p>
                          <p className="text-sm font-semibold capitalize">{profile.budget}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] uppercase text-black/40 font-bold">Diet</p>
                          <p className="text-sm font-semibold capitalize">{profile.preference}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] uppercase text-black/40 font-bold">Weight / Height</p>
                          <p className="text-sm font-semibold">{profile.weight} kg / {profile.height} cm</p>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-black/10">
                      <h4 className="text-xs font-bold uppercase tracking-widest text-black/40 mb-3">BMI Calculator</h4>
                      {(() => {
                        const heightInMeters = profile.height / 100;
                        const bmi = profile.weight / (heightInMeters * heightInMeters);
                        const bmiRounded = bmi.toFixed(1);
                        let category = '';
                        let colorClass = '';
                        let explanation = '';

                        if (bmi < 18.5) {
                          category = 'Underweight';
                          colorClass = 'text-blue-600 bg-blue-50 border-blue-200';
                          explanation = 'You are below the healthy weight range. Focus on nutrient-dense foods to gain weight safely.';
                        } else if (bmi >= 18.5 && bmi < 25) {
                          category = 'Normal weight';
                          colorClass = 'text-emerald-600 bg-emerald-50 border-emerald-200';
                          explanation = 'You are in a healthy weight range. Keep up the good work with a balanced diet and regular exercise!';
                        } else if (bmi >= 25 && bmi < 30) {
                          category = 'Overweight';
                          colorClass = 'text-orange-600 bg-orange-50 border-orange-200';
                          explanation = 'You are slightly above the healthy weight range. A slight caloric deficit and consistent cardio can help.';
                        } else {
                          category = 'Obese';
                          colorClass = 'text-red-600 bg-red-50 border-red-200';
                          explanation = 'You are in the obese category. It is recommended to consult a healthcare provider for a guided weight-loss plan.';
                        }

                        return (
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-2xl font-bold">{bmiRounded}</span>
                              <span className={cn("px-3 py-1 rounded-full text-xs font-bold border", colorClass)}>
                                {category}
                              </span>
                            </div>
                            <p className="text-xs text-black/60 leading-relaxed">
                              {explanation}
                            </p>
                          </div>
                        );
                      })()}
                    </div>
                  </section>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="max-w-5xl mx-auto px-4 py-12 border-t border-black/5 text-center">
        <p className="text-black/40 text-sm">
          &copy; {new Date().getFullYear()} BharatFit. Designed for the Indian Student Community.
        </p>
      </footer>
    </div>
  );
}
