import { GoogleGenAI, Type } from "@google/genai";
import { UserProfile, FitnessPlan } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function generateFitnessPlan(profile: UserProfile): Promise<FitnessPlan> {
  const prompt = `
    You are an expert Indian Fitness and Nutrition Coach specializing in student health.
    Generate a personalized fitness and diet plan for an Indian student with the following profile:
    - Name: ${profile.name || 'Student'}
    - Age: ${profile.age}
    - Current Weight: ${profile.weight}kg
    - Target Weight: ${profile.targetWeight}kg
    - Height: ${profile.height}cm
    - Goal: ${profile.goal}
    - Food Preference: ${profile.preference}
    - Specific Food Preferences/Allergies: ${profile.specificPreferences || 'None specified'}
    - Budget: ${profile.budget}

    The plan must be:
    1. Practical, safe, and student-friendly (for someone living in a hostel or at home).
    2. Budget-conscious (especially for 'low' budget).
    3. Use affordable Indian foods (e.g., dal, rice, eggs, seasonal fruits, paneer, oats, dahi).
    4. Culturally relevant to India.
    5. ALWAYS address the user by their name (${profile.name || 'Student'}) in the explanations, tips, and guidance.
    6. Take into account their specific food preferences and target weight.

    Return the response in JSON format with the following structure:
    {
      "workoutPlan": "Detailed weekly workout plan (Markdown)",
      "dietPlan": "Daily diet plan with breakfast, lunch, snacks, and dinner (Markdown)",
      "dailyGuidance": "Provide: Morning routine suggestion, Lunch and dinner suggestions, Healthy snack options, and a Motivation tip (Markdown)",
      "progressTracking": "Help user track progress by suggesting: Weekly weight tracking, BMI monitoring, Goal progress evaluation, and When to adjust the plan (Markdown)",
      "explanation": "Why this plan works for their specific profile (Markdown)",
      "consistencyTips": "Practical tips for a student to stay consistent (Markdown)"
    }
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          workoutPlan: { type: Type.STRING },
          dietPlan: { type: Type.STRING },
          dailyGuidance: { type: Type.STRING },
          progressTracking: { type: Type.STRING },
          explanation: { type: Type.STRING },
          consistencyTips: { type: Type.STRING },
        },
        required: ["workoutPlan", "dietPlan", "dailyGuidance", "progressTracking", "explanation", "consistencyTips"],
      },
    },
  });

  return JSON.parse(response.text || "{}");
}
