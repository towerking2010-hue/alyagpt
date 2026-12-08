export type CompanionId = "alya" | "marin" | "waguri" | "angel";
export type StudyMode = "tutor" | "study-partner" | "strict" | "exam-coach" | "challenge" | "relaxed";
export type LearningLevel = "beginner" | "intermediate" | "advanced";

export interface StudyProfile {
  id: string;
  displayName: string;
  educationStage: "school" | "university" | "self-learner";
  preferredLanguage: string;
  learningLevel: LearningLevel;
  selectedCompanion: CompanionId;
}
export interface TutorMessage {
  role: "user" | "assistant";
  content: string;
  createdAt: string;
  mode?: StudyMode;
}
export interface StudyGoal {
  id: string;
  title: string;
  targetDate?: string;
  completed: boolean;
}
