export type AppMode = "local" | "smart";

export interface SamplePhoto {
  id: string;
  label: string;
  alt: string;
  src: string;
  caption: string;
}

export interface LocalPrediction {
  label: string;
  probability: number;
  percent: number;
}

export interface LocalAnalysisResult {
  kind: "local";
  isDemo: boolean;
  predictions: LocalPrediction[];
  isUncertain: boolean;
  uncertaintyReason: string;
  durationSeconds: number;
}

export type CertaintyLevel = "High" | "Medium" | "Low";

export interface SmartAnalysisResult {
  kind: "smart";
  isDemo: boolean;
  whatItSees: string;
  objectCount: string;
  visibleText: string;
  clues: string;
  certainty: CertaintyLevel;
  questionAsked: string;
  questionAnswer: string;
  durationSeconds: number;
}

export type AnalysisResult = LocalAnalysisResult | SmartAnalysisResult;

export interface ModeStatusItem {
  ok: boolean;
  message: string;
  responseTimeSeconds: number | null;
}

export interface JudgeQuestion {
  id: string;
  question: string;
  answer: string;
}
