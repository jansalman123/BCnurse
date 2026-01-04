
import React from 'react';
import { ViewState } from '../types';
import { 
  LayoutDashboard, 
  MessageCircle, 
  Mic, 
  ScanEye, 
  Wand2, 
  Users,
  Baby,
  UserPlus
} from 'lucide-react';

interface SidebarProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView }) => {
  const menuItems = [
    { id: ViewState.DASHBOARD, label: 'Care Dashboard', icon: LayoutDashboard },
    { id: ViewState.PROVIDER_MATCH, label: 'Provider Match', icon: Users },
    { id: ViewState.PATIENT_ONBOARDING, label: 'New Patient', icon: UserPlus },
    { id: ViewState.CHAT, label: 'Care Assistant', icon: MessageCircle },
    { id: ViewState.LIVE_VOICE, label: 'Voice Support', icon: Mic },
    { id: ViewState.IMAGE_ANALYSIS, label: 'Health Scanner', icon: ScanEye },
    { id: ViewState.IMAGE_EDITOR, label: 'Memory Maker', icon: Wand2 },
  ];

  return (
    <div className="w-64 bg-white border-r border-slate-200 h-screen flex flex-col hidden md:flex sticky top-0">
      <div className="p-6 flex items-center gap-3 border-b border-slate-100">
        <div className="w-8 h-8 bg-rose-500 rounded-full flex items-center justify-center text-white">
          <Baby size={20} />
        </div>
        <div>
          <h1 className="font-bold text-slate-800 leading-tight">NurtureBC</h1>
          <p className="text-xs text-slate-500">Caregiver Portal</p>
        </div>
      </div>
      
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                isActive 
                  ? 'bg-rose-50 text-rose-600 font-medium shadow-sm' 
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <item.icon size={20} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-100">
        <div className="bg-slate-50 rounded-xl p-4">
          <p className="text-xs font-semibold text-slate-500 mb-1">LOGGED IN AS</p>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 font-bold text-xs">
              SJ
            </div>
            <div>
              <p className="text-sm font-medium text-slate-800">Sarah Jones, RM</p>
              <p className="text-xs text-emerald-600">Active Duty</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
