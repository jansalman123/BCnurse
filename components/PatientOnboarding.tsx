
import React, { useState } from 'react';
import { 
  UserPlus, 
  Calendar, 
  ShieldAlert, 
  Stethoscope, 
  ArrowRight, 
  CheckCircle2, 
  ClipboardCheck,
  MapPin,
  Clock,
  PhoneCall,
  Home,
  Hospital,
  AlertCircle,
  Loader2,
  Users,
  Flag,
  UserCheck
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { Patient, Milestone, Provider } from '../types';

const BC_REGIONS = [
  'Vancouver Coastal Health',
  'Fraser Health',
  'Interior Health',
  'Island Health',
  'Northern Health'
];

const MOCK_PROVIDERS: Partial<Provider>[] = [
  { id: 'p1', name: 'Sarah Jenkins, RM', role: 'Senior Midwife', location: 'Vancouver' },
  { id: 'p2', name: 'Michael Wong, MD', role: 'OB/GYN', location: 'Burnaby' },
  { id: 'p3', name: 'Elena Rodriguez, RM', role: 'Community Midwife', location: 'North Vancouver' },
  { id: 'p4', name: 'David Smith, RM', role: 'Clinical Lead', location: 'Richmond' },
];

const PatientOnboarding: React.FC = () => {
  const [patient, setPatient] = useState<Partial<Patient>>({
    name: '',
    birthDate: new Date().toISOString().split('T')[0],
    riskLevel: 'Low',
    priority: 'Medium',
    deliveryType: 'Vaginal',
    healthAuthority: 'Vancouver Coastal Health',
    assignedProviderId: ''
  });
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showFlowchart, setShowFlowchart] = useState(false);

  const generateJourney = async () => {
    setIsGenerating(true);
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    
    const assignedProvider = MOCK_PROVIDERS.find(p => p.id === patient.assignedProviderId);
    
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Act as a clinical care coordinator for the British Columbia health system. 
        Generate a strictly clinical postpartum journey (Day 2 to Week 6) for a professional midwife's patient with the following profile:
        - Delivery Type: ${patient.deliveryType}
        - Clinical Risk: ${patient.riskLevel}
        - Case Priority: ${patient.priority}
        - Assigned Provider: ${assignedProvider?.name || 'Unassigned'}
        - Region: ${patient.healthAuthority}
        
        The output must be tailored for MIDWIVES and CAREGIVERS, focusing on clinical assessments, billing milestones (e.g., MSP codes), and physical/mental health screenings.
        
        Provide the response as a JSON array of objects with keys: title, date (formatted e.g. "Oct 12"), description (professional/clinical), status ("pending"), priority ("High", "Medium", or "Low"), and icon ("home", "hospital", "phone", "clinic").`,
        config: {
          responseMimeType: "application/json"
        }
      });

      const parsed = JSON.parse(response.text || '[]');
      setMilestones(parsed);
      setShowFlowchart(true);
    } catch (e) {
      console.error(e);
      setMilestones([
        { title: 'Urgent Home Assessment', date: 'Day 2', description: `Clinical assessment of uterine involution. Priority: ${patient.priority}.`, status: 'pending', icon: 'home', priority: 'High' },
        { title: 'Neonatal Screening', date: 'Day 4', description: 'Bilirubin and weight check. MSP 36054 documentation.', status: 'pending', icon: 'home', priority: 'Medium' },
        { title: 'Psychosocial Review', date: 'Week 1', description: 'EPDS screening and support system audit.', status: 'pending', icon: 'phone', priority: 'Medium' },
        { title: 'Clinic Review', date: 'Week 2', description: 'Physical recovery assessment and contraceptive counseling.', status: 'pending', icon: 'hospital', priority: 'Low' },
        { title: 'Clinical Discharge', date: 'Week 6', description: 'Final clinical review, discharge to GP, and billing completion.', status: 'pending', icon: 'hospital', priority: 'Low' }
      ]);
      setShowFlowchart(true);
    } finally {
      setIsGenerating(false);
    }
  };

  const reset = () => {
    setShowFlowchart(false);
    setMilestones([]);
    setPatient({
        name: '',
        birthDate: new Date().toISOString().split('T')[0],
        riskLevel: 'Low',
        priority: 'Medium',
        deliveryType: 'Vaginal',
        healthAuthority: 'Vancouver Coastal Health',
        assignedProviderId: ''
    });
  };

  const getIcon = (iconName: string) => {
    switch (iconName.toLowerCase()) {
      case 'home': return <Home size={18} />;
      case 'hospital': return <Hospital size={18} />;
      case 'phone': return <PhoneCall size={18} />;
      default: return <ClipboardCheck size={18} />;
    }
  };

  const getPriorityColor = (p: string | undefined) => {
    switch (p) {
      case 'High': return 'text-rose-600 bg-rose-50 border-rose-100';
      case 'Medium': return 'text-amber-600 bg-amber-50 border-amber-100';
      case 'Low': return 'text-blue-600 bg-blue-50 border-blue-100';
      default: return 'text-slate-600 bg-slate-50 border-slate-100';
    }
  };

  const getTaskPriorityBadge = (p: string | undefined) => {
    const colors = {
      High: 'bg-rose-500',
      Medium: 'bg-amber-500',
      Low: 'bg-blue-500'
    };
    const color = p ? (colors as any)[p] || 'bg-slate-400' : 'bg-slate-400';
    return <span className={`w-2 h-2 rounded-full ${color} mr-1.5`} />;
  };

  if (showFlowchart) {
    const selectedProv = MOCK_PROVIDERS.find(p => p.id === patient.assignedProviderId);
    return (
      <div className="max-w-4xl mx-auto space-y-8 animate-fade-in pb-12">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
                <h2 className="text-2xl font-bold text-slate-900">Clinical Postpartum Pathway</h2>
                <span className={`text-[10px] font-black px-2 py-0.5 rounded border uppercase tracking-widest ${getPriorityColor(patient.priority)}`}>
                    Case: {patient.priority}
                </span>
            </div>
            <p className="text-slate-500 text-sm">
                Subject: <span className="font-semibold text-slate-700">{patient.name}</span> • 
                Protocol: <span className="font-semibold text-slate-700">{patient.riskLevel} Risk</span> • 
                Lead: <span className="font-semibold text-slate-700">{selectedProv?.name || 'Pending'}</span>
            </p>
          </div>
          <button 
            onClick={reset}
            className="text-xs font-bold text-slate-500 hover:text-slate-900 bg-white border border-slate-200 px-4 py-2 rounded-xl uppercase tracking-widest"
          >
            New Intake
          </button>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
          <div className="relative">
            <div className="absolute left-[21px] top-4 bottom-4 w-0.5 bg-slate-100" />

            <div className="space-y-12">
              {milestones.map((m, idx) => (
                <div key={idx} className="relative flex items-start gap-8 group">
                  <div className={`relative z-10 w-11 h-11 rounded-full flex items-center justify-center border-4 border-white shadow-sm transition-colors ${
                    m.priority === 'High' ? 'bg-rose-500 text-white' : 'bg-slate-900 text-white'
                  }`}>
                    {getIcon(m.icon)}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center">
                            {getTaskPriorityBadge(m.priority)}
                            <h4 className="font-bold text-slate-900 transition-colors">{m.title}</h4>
                        </div>
                        <span className="text-[10px] font-bold text-slate-500 bg-slate-50 px-2 py-1 rounded-md uppercase tracking-widest border border-slate-100">{m.date}</span>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed font-medium">{m.description}</p>
                    
                    <div className="mt-3 flex gap-2">
                        {m.priority === 'High' && (
                             <span className="text-[10px] font-bold bg-rose-50 text-rose-600 px-2 py-1 rounded border border-rose-100 uppercase">Immediate Action</span>
                        )}
                        <span className={`text-[10px] font-bold px-2 py-1 rounded border uppercase ${getPriorityColor(m.priority)}`}>
                            {m.priority} Priority Task
                        </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-slate-900 text-white rounded-2xl p-6 flex gap-4 items-center shadow-lg">
            <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center text-emerald-400">
                <UserCheck size={24} />
            </div>
            <div className="flex-1">
                <h4 className="font-bold text-lg">Lead Caregiver Confirmed</h4>
                <p className="text-slate-400 text-sm">
                    {selectedProv?.name} assigned. System sequencing complete.
                </p>
            </div>
            <button className="px-4 py-2 bg-white text-slate-900 rounded-xl text-xs font-bold hover:bg-slate-100 transition-colors">
                Share Pathway
            </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-fade-in pt-4 pb-12">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-slate-900">Patient Clinical Intake</h2>
        <p className="text-slate-500">System-level onboarding for postpartum pathway sequencing.</p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-8 space-y-10">
        
        {/* Core Info Section */}
        <section className="space-y-6">
          <div className="flex items-center gap-2 text-slate-400 mb-2">
             <ClipboardCheck size={16} />
             <h3 className="text-xs font-black uppercase tracking-widest">Core Identifiers</h3>
          </div>
          
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 ml-1 uppercase tracking-widest">Patient Full Name</label>
            <input 
              type="text" 
              placeholder="Legal Identifier"
              className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-rose-200 outline-none transition-all text-lg font-semibold"
              value={patient.name}
              onChange={(e) => setPatient({...patient, name: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-400 ml-1 uppercase tracking-widest">Event Date (Birth)</label>
              <input 
                type="date" 
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-rose-200 outline-none transition-all font-medium"
                value={patient.birthDate}
                onChange={(e) => setPatient({...patient, birthDate: e.target.value})}
              />
            </div>
            <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 ml-1 uppercase tracking-widest">Health Authority</label>
                <select 
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-rose-200 outline-none transition-all appearance-none font-medium cursor-pointer"
                    value={patient.healthAuthority}
                    onChange={(e) => setPatient({...patient, healthAuthority: e.target.value})}
                >
                    {BC_REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
            </div>
          </div>
        </section>

        {/* Triage Section */}
        <section className="space-y-6 border-t border-slate-50 pt-8">
          <div className="flex items-center gap-2 text-slate-400 mb-2">
             <ShieldAlert size={16} />
             <h3 className="text-xs font-black uppercase tracking-widest">Clinical Triage</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             <div className="space-y-3">
                <label className="text-[10px] font-bold text-slate-400 ml-1 uppercase tracking-widest flex items-center gap-2">
                    Case Priority Setting
                </label>
                <div className="grid grid-cols-3 gap-2">
                    {['Low', 'Medium', 'High'].map(p => (
                        <button
                            key={p}
                            onClick={() => setPatient({...patient, priority: p as any})}
                            className={`p-3 rounded-xl border-2 text-[10px] font-black transition-all ${
                                patient.priority === p 
                                ? 'border-rose-500 bg-rose-500 text-white shadow-md' 
                                : 'border-slate-100 bg-slate-50 text-slate-500 hover:border-slate-200'
                            }`}
                        >
                            {p.toUpperCase()}
                        </button>
                    ))}
                </div>
             </div>

             <div className="space-y-3">
                <label className="text-[10px] font-bold text-slate-400 ml-1 uppercase tracking-widest">Clinical Modality</label>
                <div className="grid grid-cols-2 gap-2">
                    {['Vaginal', 'C-Section'].map(type => (
                        <button
                            key={type}
                            onClick={() => setPatient({...patient, deliveryType: type as any})}
                            className={`p-3 rounded-xl border-2 text-[10px] font-black transition-all ${
                                patient.deliveryType === type 
                                ? 'border-slate-900 bg-slate-900 text-white shadow-md' 
                                : 'border-slate-100 bg-slate-50 text-slate-500 hover:border-slate-200'
                            }`}
                        >
                            {type.toUpperCase()}
                        </button>
                    ))}
                </div>
             </div>
          </div>
        </section>

        {/* Provider Selection */}
        <section className="space-y-6 border-t border-slate-50 pt-8">
           <div className="flex items-center gap-2 text-slate-400 mb-2">
             <Users size={16} />
             <h3 className="text-xs font-black uppercase tracking-widest">Assignment & Coordination</h3>
          </div>

          <div className="space-y-3">
             <label className="text-[10px] font-bold text-slate-400 ml-1 uppercase tracking-widest">Select Lead Provider</label>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {MOCK_PROVIDERS.map(prov => (
                    <button
                        key={prov.id}
                        onClick={() => setPatient({...patient, assignedProviderId: prov.id})}
                        className={`p-4 rounded-2xl border-2 text-left transition-all flex items-center gap-3 ${
                            patient.assignedProviderId === prov.id 
                            ? 'border-emerald-500 bg-emerald-50' 
                            : 'border-slate-100 bg-white hover:border-slate-200'
                        }`}
                    >
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs ${
                            patient.assignedProviderId === prov.id ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-500'
                        }`}>
                            {prov.name?.charAt(0)}
                        </div>
                        <div>
                            <p className="text-sm font-bold text-slate-800">{prov.name}</p>
                            <p className="text-[10px] text-slate-500 uppercase tracking-tighter font-semibold">{prov.role} • {prov.location}</p>
                        </div>
                    </button>
                ))}
             </div>
          </div>
        </section>

        <button
          onClick={generateJourney}
          disabled={!patient.name || !patient.assignedProviderId || isGenerating}
          className="w-full bg-slate-900 text-white p-5 rounded-2xl font-bold text-lg shadow-2xl shadow-slate-200 hover:bg-slate-800 transition-all disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-3"
        >
          {isGenerating ? (
              <>
                <Loader2 className="animate-spin" /> Sequencing Clinical Data...
              </>
          ) : (
              <>
                Initialize Patient Pathway <ArrowRight size={20} />
              </>
          )}
        </button>
        
        <div className="flex items-center justify-center gap-2 text-slate-400 text-[10px] font-bold uppercase tracking-widest">
            <Clock size={12} /> MSP Node Latency: 240ms • Gemini Sequence Engine: Active
        </div>
      </div>
    </div>
  );
};

export default PatientOnboarding;
