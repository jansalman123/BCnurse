
import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ProviderDashboard from './components/ProviderDashboard';
import ChatBot from './components/ChatBot';
import LiveVoice from './components/LiveVoice';
import ImageAnalyzer from './components/ImageAnalyzer';
import ImageEditor from './components/ImageEditor';
import ProviderMatch from './components/ProviderMatch';
import Onboarding from './components/Onboarding';
import PatientOnboarding from './components/PatientOnboarding';
import { ViewState, OnboardingData } from './types';
import { Menu } from 'lucide-react';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>(ViewState.DASHBOARD);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isOnboardingComplete, setIsOnboardingComplete] = useState<boolean>(false);
  const [userData, setUserData] = useState<OnboardingData | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('nurture_bc_onboarding');
    if (saved) {
      try {
        setUserData(JSON.parse(saved));
        setIsOnboardingComplete(true);
      } catch (e) {
        console.error("Failed to parse onboarding data");
      }
    } else {
      setCurrentView(ViewState.ONBOARDING);
    }
  }, []);

  const handleOnboardingComplete = (data: OnboardingData) => {
    localStorage.setItem('nurture_bc_onboarding', JSON.stringify(data));
    setUserData(data);
    setIsOnboardingComplete(true);
    setCurrentView(ViewState.DASHBOARD);
  };

  const renderContent = () => {
    if (!isOnboardingComplete && currentView === ViewState.ONBOARDING) {
      return <Onboarding onComplete={handleOnboardingComplete} />;
    }

    switch (currentView) {
      case ViewState.DASHBOARD:
        return <ProviderDashboard />;
      case ViewState.CHAT:
        return <ChatBot />;
      case ViewState.LIVE_VOICE:
        return <LiveVoice />;
      case ViewState.IMAGE_ANALYSIS:
        return <ImageAnalyzer />;
      case ViewState.IMAGE_EDITOR:
        return <ImageEditor />;
      case ViewState.PROVIDER_MATCH:
        return <ProviderMatch />;
      case ViewState.PATIENT_ONBOARDING:
        return <PatientOnboarding />;
      default:
        return <ProviderDashboard />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Onboarding Overlay (First Time Users) */}
      {!isOnboardingComplete && <Onboarding onComplete={handleOnboardingComplete} />}

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={() => setIsMobileMenuOpen(false)} />
      )}
      
      {/* Sidebar - Mobile */}
      <div className={`fixed inset-y-0 left-0 transform ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 transition-transform duration-200 ease-in-out z-50 md:z-0`}>
        <Sidebar currentView={currentView} setView={(view) => {
          setCurrentView(view);
          setIsMobileMenuOpen(false);
        }} />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Mobile Header */}
        <header className="bg-white border-b border-slate-200 p-4 flex items-center gap-4 md:hidden">
            <button onClick={() => setIsMobileMenuOpen(true)} className="p-2 text-slate-600">
                <Menu size={24} />
            </button>
            <h1 className="font-bold text-lg text-slate-800">NurtureBC</h1>
        </header>

        {/* View Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
            {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default App;
