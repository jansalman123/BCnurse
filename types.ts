
export enum ViewState {
  ONBOARDING = 'ONBOARDING',
  DASHBOARD = 'DASHBOARD',
  CHAT = 'CHAT',
  LIVE_VOICE = 'LIVE_VOICE',
  IMAGE_ANALYSIS = 'IMAGE_ANALYSIS',
  IMAGE_EDITOR = 'IMAGE_EDITOR',
  PROVIDER_MATCH = 'PROVIDER_MATCH',
  PATIENT_ONBOARDING = 'PATIENT_ONBOARDING'
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface Provider {
  id: string;
  name: string;
  role: string;
  location: string;
  capacity: number; // 0-100%
  acceptingNewPatients: boolean;
  specialties: string[];
}

export interface AnalysisResult {
  text: string;
  confidence?: string;
}

export interface OnboardingData {
  providerName: string;
  healthAuthority: string;
  specialties: string[];
}

export interface Patient {
  id: string;
  name: string;
  birthDate: string;
  riskLevel: 'Low' | 'Moderate' | 'High';
  priority: 'Low' | 'Medium' | 'High';
  deliveryType: 'Vaginal' | 'C-Section';
  healthAuthority: string;
  assignedProviderId?: string;
  assignedProviderName?: string;
}

export interface Milestone {
  title: string;
  date: string;
  description: string;
  status: 'pending' | 'completed' | 'current';
  icon: string;
  priority?: 'Low' | 'Medium' | 'High';
}
