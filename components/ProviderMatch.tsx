
import React, { useState } from 'react';
import { 
  MapPin, 
  Star, 
  ArrowRight, 
  Search, 
  Loader2, 
  Navigation, 
  Clock, 
  CheckCircle, 
  ExternalLink,
  Filter,
  Users
} from 'lucide-react';
import { findProvidersNearLocation } from '../services/geminiService';

interface GroundingChunk {
  maps?: {
    uri: string;
    title: string;
  };
}

const MOCK_INTERNAL_AVAILABILITY = [
  { name: 'Confirmed', color: 'text-emerald-600 bg-emerald-50', slots: 'High' },
  { name: 'Limited', color: 'text-amber-600 bg-amber-50', slots: 'Medium' },
  { name: 'Waitlist', color: 'text-rose-600 bg-rose-50', slots: 'Low' },
];

const ProviderMatch: React.FC = () => {
  const [patientLocation, setPatientLocation] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<string>('');
  const [groundingLinks, setGroundingLinks] = useState<GroundingChunk[]>([]);
  const [sortBy, setSortBy] = useState<'proximity' | 'availability'>('proximity');

  const handleSearch = async () => {
    if (!patientLocation.trim()) return;
    setIsSearching(true);
    try {
      const response = await findProvidersNearLocation(patientLocation);
      setResults(response.text || '');
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      setGroundingLinks(chunks as any);
    } catch (error) {
      console.error(error);
      setResults("Search service currently unavailable. Please check regional directory manually.");
    } finally {
      setIsSearching(false);
    }
  };

  const getAvailability = (index: number) => {
    return MOCK_INTERNAL_AVAILABILITY[index % MOCK_INTERNAL_AVAILABILITY.length];
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in pb-12">
      {/* Hero / Header */}
      <div className="bg-slate-900 rounded-[2.5rem] p-8 md:p-12 text-white relative overflow-hidden shadow-2xl">
        <div className="relative z-10 max-w-2xl">
          <h2 className="text-4xl font-bold mb-4 tracking-tight">Smart Provider Matching</h2>
          <p className="text-slate-400 text-lg leading-relaxed">
            Sequence patient care by matching home addresses with real-time clinic capacity 
            and regional health authority nodes.
          </p>
        </div>
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-rose-500/10 to-transparent hidden lg:block" />
        <Users className="absolute -right-8 -bottom-8 text-white/5" size={240} />
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-lg -mt-12 mx-4 md:mx-12 flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-rose-500" size={20} />
          <input 
            type="text" 
            placeholder="Enter Patient Address or Community (e.g., Kitsilano, Vancouver)"
            className="w-full pl-12 pr-4 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-rose-200 outline-none font-medium text-slate-800"
            value={patientLocation}
            onChange={(e) => setPatientLocation(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
        </div>
        <div className="flex gap-2">
            <div className="flex bg-slate-50 rounded-2xl p-1 border border-slate-100">
                <button 
                    onClick={() => setSortBy('proximity')}
                    className={`px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${sortBy === 'proximity' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-400 hover:text-slate-600'}`}
                >
                    Proximity
                </button>
                <button 
                    onClick={() => setSortBy('availability')}
                    className={`px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${sortBy === 'availability' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-400 hover:text-slate-600'}`}
                >
                    Availability
                </button>
            </div>
            <button 
              onClick={handleSearch}
              disabled={isSearching || !patientLocation}
              className="bg-rose-500 hover:bg-rose-600 text-white px-8 py-4 rounded-2xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-rose-100 disabled:opacity-50"
            >
              {isSearching ? <Loader2 size={20} className="animate-spin" /> : <Search size={20} />}
              <span className="hidden sm:inline">Match Provider</span>
            </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 px-4">
        {/* Results Feed */}
        <div className="lg:col-span-2 space-y-6">
          {isSearching ? (
            <div className="h-64 flex flex-col items-center justify-center space-y-4 bg-white rounded-3xl border border-slate-200 border-dashed">
                <div className="relative">
                    <Navigation className="text-rose-500 animate-bounce" size={40} />
                    <div className="absolute inset-0 bg-rose-500 blur-xl opacity-20 animate-pulse" />
                </div>
                <p className="text-slate-500 font-medium animate-pulse">Querying BC Provider Nodes & Maps API...</p>
            </div>
          ) : results ? (
            <div className="space-y-4">
               {/* Grounding Cards */}
               {groundingLinks.length > 0 && (
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                       {groundingLinks.map((link, idx) => {
                           if (!link.maps) return null;
                           const avail = getAvailability(idx);
                           return (
                               <div key={idx} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-rose-300 transition-all group flex flex-col">
                                   <div className="flex items-start justify-between mb-4">
                                       <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-rose-50 group-hover:text-rose-500 transition-colors">
                                           <Navigation size={20} />
                                       </div>
                                       <span className={`text-[10px] font-black px-2 py-1 rounded border uppercase tracking-widest ${avail.color}`}>
                                           {avail.name}
                                       </span>
                                   </div>
                                   <h4 className="font-bold text-slate-900 mb-1 line-clamp-1">{link.maps.title}</h4>
                                   <div className="flex items-center gap-2 text-slate-400 text-xs mb-4">
                                       <MapPin size={12} />
                                       <span>Verified clinical site</span>
                                   </div>
                                   <div className="mt-auto flex items-center justify-between">
                                        <div className="flex items-center gap-1 text-[10px] font-bold text-slate-500 uppercase tracking-tighter">
                                            <Clock size={12} /> <span className="text-rose-600">8m drive</span>
                                        </div>
                                        <a 
                                            href={link.maps.uri} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="p-2 bg-slate-50 text-slate-400 rounded-lg hover:bg-slate-900 hover:text-white transition-all"
                                        >
                                            <ExternalLink size={16} />
                                        </a>
                                   </div>
                               </div>
                           );
                       })}
                   </div>
               )}
               
               {/* Analysis Summary */}
               <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-2 text-rose-500 mb-4">
                    <CheckCircle size={20} />
                    <h3 className="text-xs font-black uppercase tracking-widest">Gemini Sequence Analysis</h3>
                  </div>
                  <div className="prose prose-slate prose-sm max-w-none text-slate-600 leading-relaxed">
                    {results.split('\n').map((line, i) => (
                        <p key={i} className={line.startsWith('-') || line.match(/^\d\./) ? 'ml-4' : 'mb-3'}>
                            {line}
                        </p>
                    ))}
                  </div>
               </div>
            </div>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-slate-300 bg-white rounded-3xl border border-slate-100">
                <Search size={48} className="mb-4 opacity-20" />
                <p className="font-medium">Enter a location to initiate provider matching.</p>
            </div>
          )}
        </div>

        {/* Sidebar Controls */}
        <div className="space-y-6">
            <div className="bg-rose-50 rounded-3xl p-6 border border-rose-100">
                <h4 className="font-bold text-rose-900 mb-4 flex items-center gap-2">
                    <Filter size={18} /> Match Parameters
                </h4>
                <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-white rounded-xl shadow-sm">
                        <span className="text-xs font-bold text-slate-600 uppercase">MSP 36054 Ready</span>
                        <div className="w-8 h-4 bg-emerald-500 rounded-full relative">
                            <div className="absolute right-1 top-1 w-2 h-2 bg-white rounded-full" />
                        </div>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-white rounded-xl shadow-sm">
                        <span className="text-xs font-bold text-slate-600 uppercase">Home Visit Path</span>
                        <div className="w-8 h-4 bg-slate-200 rounded-full relative">
                            <div className="absolute left-1 top-1 w-2 h-2 bg-white rounded-full" />
                        </div>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-white rounded-xl shadow-sm">
                        <span className="text-xs font-bold text-slate-600 uppercase">Priority Triage</span>
                        <div className="w-8 h-4 bg-emerald-500 rounded-full relative">
                            <div className="absolute right-1 top-1 w-2 h-2 bg-white rounded-full" />
                        </div>
                    </div>
                </div>
                <div className="mt-6 p-4 bg-rose-500/10 rounded-2xl">
                    <p className="text-[10px] font-bold text-rose-700 leading-tight uppercase tracking-widest mb-1">Regional Notice</p>
                    <p className="text-[10px] text-rose-600/80">
                        Capacity in Vancouver Coastal Health is currently at 84%. Priority matching is active for C-Section recoveries.
                    </p>
                </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
                <h4 className="font-bold text-slate-900 mb-4">Patient Profile Context</h4>
                <div className="space-y-3">
                    <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                        <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center"><Star size={14}/></div>
                        <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Target Recovery</p>
                            <p className="text-xs font-bold text-slate-700">Moderate Risk Vaginal</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                        <div className="w-8 h-8 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center"><Clock size={14}/></div>
                        <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Time to Service</p>
                            <p className="text-xs font-bold text-slate-700">Day 2 (Immediate)</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ProviderMatch;
