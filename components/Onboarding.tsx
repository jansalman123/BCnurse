
import React, { useState, useEffect } from 'react';
import { 
  Stethoscope, 
  MapPin, 
  ShieldCheck, 
  ArrowRight, 
  Network, 
  CheckCircle2, 
  Loader2,
  Briefcase
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { OnboardingData } from '../types';

interface OnboardingProps {
  onComplete: (data: OnboardingData) => void;
}

const STEPS = [
  { id: 'welcome', title: 'Provider Portal' },
  { id: 'identity', title: 'Identification' },
  { id: 'authority', title: 'Health Authority' },
  { id: 'focus', title: 'Clinical Focus' },
  { id: 'integration', title: 'System Integration' }
];

const BC_AUTHORITIES = [
  'Vancouver Coastal Health',
  'Fraser Health',
  'Interior Health',
  'Island Health',
  'Northern Health',
  'Provincial Health Services'
];

const SPECIALTIES = [
  { id: 'midwifery', label: 'Midwifery Care', icon: Stethoscope },
  { id: 'obgyn', label: 'OB/GYN Specialist', icon: ShieldCheck },
  { id: 'mental_health', label: 'Reproductive Mental Health', icon: Network },
  { id: 'lactation', label: 'Lactation Consultant', icon: Briefcase },
];

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [data, setData] = useState<OnboardingData>({
    providerName: '',
    healthAuthority: '',
    specialties: []
  });
  const [summary, setSummary] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);

  const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, STEPS.length - 1));
  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 0));

  const toggleSpecialty = (id: string) => {
    setData(prev => ({
      ...prev,
      specialties: prev.specialties.includes(id) 
        ? prev.specialties.filter(s => s !== id) 
        : [...prev.specialties, id]
    }));
  };

  const generateSystemSummary = async () => {
    setIsGenerating(true);
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Generate a professional, concise 3-sentence clinical integration summary for a ${data.specialties.join(' and ')} provider joining the NurtureBC network in ${data.healthAuthority}. 
        The message should be addressed to the provider (e.g., "Welcome to the network, ${data.providerName}..."). 
        Focus on how the platform will streamline their coordination between hospitals and community care. 
        Keep the tone professional, efficient, and clinical.`
      });
      setSummary(response.text || "Portal configuration complete. Your practice dashboard is now synced with provincial health data.");
    } catch (e) {
      setSummary("Welcome to NurtureBC. Your provider profile has been initialized for " + data.healthAuthority + ". You can now manage patient intake and clinical pathways.");
    } finally {
      setIsGenerating(false);
    }
  };

  useEffect(() => {
    if (currentStep === STEPS.length - 1 && !summary) {
      generateSystemSummary();
    }
  }, [currentStep]);

  const renderStep = () => {
    switch (STEPS[currentStep].id) {
      case 'welcome':
        return (
          <div className="text-center space-y-6 animate-fade-in">
            <div className="w-20 h-20 bg-rose-500 text-white rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl rotate-3">
              <Network size={40} />
            </div>
            <h2 className="text-3xl font-bold text-slate-900">NurtureBC Provider Portal</h2>
            <p className="text-slate-600 text-lg max-w-md mx-auto">
              Professional coordination layer for BC's postpartum care network.
            </p>
            <button 
              onClick={nextStep}
              className="mt-8 bg-slate-900 text-white px-8 py-4 rounded-2xl font-bold text-lg hover:bg-slate-800 transition-all shadow-lg flex items-center gap-2 mx-auto"
            >
              Initialize Profile <ArrowRight size={20} />
            </button>
          </div>
        );

      case 'identity':
        return (
          <div className="space-y-6 animate-fade-in">
            <h2 className="text-2xl font-bold text-slate-900">Provider Identification</h2>
            <p className="text-slate-500 text-sm">Please enter your full professional name as it appears on your BC health registration.</p>
            <input 
              type="text" 
              placeholder="e.g. Dr. Sarah Chen, RM"
              className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-lg focus:ring-2 focus:ring-rose-200 outline-none font-medium"
              value={data.providerName}
              onChange={(e) => setData({...data, providerName: e.target.value})}
            />
            <button 
              disabled={!data.providerName}
              onClick={nextStep}
              className="w-full bg-rose-500 text-white p-4 rounded-2xl font-bold disabled:opacity-50 shadow-lg shadow-rose-100"
            >
              Continue
            </button>
          </div>
        );

      case 'authority':
        return (
          <div className="space-y-6 animate-fade-in">
            <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <MapPin className="text-rose-500" /> Primary Health Authority
            </h2>
            <div className="grid grid-cols-1 gap-3">
              {BC_AUTHORITIES.map(authority => (
                <button
                  key={authority}
                  onClick={() => {
                    setData({...data, healthAuthority: authority});
                    nextStep();
                  }}
                  className={`p-4 text-left rounded-2xl border-2 transition-all ${
                    data.healthAuthority === authority 
                      ? 'border-rose-500 bg-rose-50 text-rose-700 font-bold' 
                      : 'border-slate-100 bg-white hover:border-slate-300'
                  }`}
                >
                  {authority}
                </button>
              ))}
            </div>
          </div>
        );

      case 'focus':
        return (
          <div className="space-y-6 animate-fade-in">
            <h2 className="text-2xl font-bold text-slate-900">Clinical Focus Areas</h2>
            <p className="text-slate-500 text-sm">Select specialties to tailor your coordination dashboard.</p>
            <div className="grid grid-cols-2 gap-4">
              {SPECIALTIES.map(s => {
                const isSelected = data.specialties.includes(s.id);
                return (
                  <button
                    key={s.id}
                    onClick={() => toggleSpecialty(s.id)}
                    className={`p-6 rounded-2xl border-2 flex flex-col items-center gap-3 transition-all ${
                      isSelected 
                        ? 'border-rose-500 bg-rose-50 text-rose-700' 
                        : 'border-slate-100 bg-white hover:border-slate-300 text-slate-600'
                    }`}
                  >
                    <s.icon size={24} />
                    <span className="font-semibold text-sm">{s.label}</span>
                  </button>
                );
              })}
            </div>
            <button 
              disabled={data.specialties.length === 0}
              onClick={nextStep}
              className="w-full bg-slate-900 text-white p-4 rounded-2xl font-bold disabled:opacity-50 mt-4 shadow-lg shadow-slate-200"
            >
              Configure Dashboard
            </button>
          </div>
        );

      case 'integration':
        return (
          <div className="space-y-6 animate-fade-in text-center">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 size={32} />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">System Ready</h2>
            
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 text-left relative min-h-[120px] flex items-center justify-center">
              {isGenerating ? (
                <div className="flex flex-col items-center gap-2">
                  <Loader2 className="animate-spin text-rose-500" />
                  <span className="text-sm text-slate-600 font-medium">Syncing with Health Authority nodes...</span>
                </div>
              ) : (
                <p className="text-slate-700 leading-relaxed text-sm">
                  {summary}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 text-left">
              <div className="flex items-center gap-3 p-3 bg-white border border-slate-100 rounded-xl">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-500 flex items-center justify-center"><Network size={16}/></div>
                <span className="text-xs font-medium text-slate-700">EMR Integration Connector Active</span>
              </div>
              <div className="flex items-center gap-3 p-3 bg-white border border-slate-100 rounded-xl">
                <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-500 flex items-center justify-center"><ShieldCheck size={16}/></div>
                <span className="text-xs font-medium text-slate-700">Secure Messaging Protocol Validated</span>
              </div>
            </div>

            <button 
              onClick={() => onComplete(data)}
              className="w-full bg-rose-500 text-white p-4 rounded-2xl font-bold shadow-lg shadow-rose-100 mt-6"
            >
              Access Dashboard
            </button>
          </div>
        );
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-100/90 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
      <div className="w-full max-w-md bg-white rounded-[2rem] shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
        {/* Progress bar */}
        <div className="h-1.5 w-full bg-slate-100">
          <div 
            className="h-full bg-rose-500 transition-all duration-500 ease-out" 
            style={{ width: `${((currentStep + 1) / STEPS.length) * 100}%` }}
          />
        </div>
        
        <div className="p-8 md:p-10 flex-1 flex flex-col justify-center">
          {renderStep()}
        </div>

        {currentStep > 0 && currentStep < STEPS.length - 1 && (
          <button 
            onClick={prevStep}
            className="p-4 text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors uppercase tracking-widest"
          >
            Go Back
          </button>
        )}
      </div>
    </div>
  );
};

export default Onboarding;
