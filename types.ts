
export interface UserProfile {
  name: string;
  birthDate: string; // YYYY-MM-DD
  birthTime: string; // HH:mm
  zodiac: string;
  photo?: string; // Base64 string
}

export interface EarAnalysis {
  type: string;
  meaning: string;
  note: string;
}

export interface FaceAnalysis {
  features: string;
  moles: string;
  summary: string;
  ear?: EarAnalysis;
}

export interface PredictionResult {
  pastSummary: string;
  futurePrediction: string;
  personalityAnalysis: string;
  luckyColorHex: string;
  luckyColorName: string;
  auraDescription: string;
  faceAnalysis?: FaceAnalysis;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  image?: string;
  timestamp: number;
}

export enum AppState {
  ONBOARDING,
  ANALYZING,
  RESULTS,
}
