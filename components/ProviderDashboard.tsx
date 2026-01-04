import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';
import { AlertCircle, CheckCircle2, TrendingUp, DollarSign } from 'lucide-react';

const capacityData = [
  { name: 'Mon', capacity: 85, newPatients: 4 },
  { name: 'Tue', capacity: 70, newPatients: 6 },
  { name: 'Wed', capacity: 90, newPatients: 2 },
  { name: 'Thu', capacity: 65, newPatients: 8 },
  { name: 'Fri', capacity: 80, newPatients: 5 },
  { name: 'Sat', capacity: 40, newPatients: 1 },
  { name: 'Sun', capacity: 30, newPatients: 0 },
];

const revenueData = [
  { name: 'Wk 1', value: 2400 },
  { name: 'Wk 2', value: 1398 },
  { name: 'Wk 3', value: 9800 },
  { name: 'Wk 4', value: 3908 },
];

const ProviderDashboard: React.FC = () => {
  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Coordinator Dashboard</h2>
          <p className="text-slate-500">BC Postpartum Care Network • Region: Vancouver Coastal</p>
        </div>
        <div className="flex gap-2">
          <span className="px-3 py-1 bg-emerald-50 text-emerald-700 text-sm font-medium rounded-full border border-emerald-100 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            System Operational
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Metric Cards */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500 mb-1">Active Cases (Week 1-6)</p>
              <h3 className="text-3xl font-bold text-slate-900">124</h3>
            </div>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <TrendingUp size={20} />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
            <span className="text-emerald-600 font-medium">+12%</span> from last week
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500 mb-1">MSP 36054 Unlocked</p>
              <h3 className="text-3xl font-bold text-slate-900">$42.5k</h3>
            </div>
            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
              <DollarSign size={20} />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
            <span className="text-emerald-600 font-medium">Potential $15k</span> pending billing
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500 mb-1">Midwife Capacity</p>
              <h3 className="text-3xl font-bold text-slate-900">76%</h3>
            </div>
            <div className="p-2 bg-rose-50 text-rose-600 rounded-lg">
              <CheckCircle2 size={20} />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
            18 slots available today
          </div>
        </div>
      </div>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Capacity Chart */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-900 mb-6">Network Capacity & New Patient Routing</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={capacityData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <Tooltip 
                  cursor={{fill: '#f1f5f9'}}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="capacity" name="Capacity %" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="newPatients" name="New Matches" fill="#f43f5e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Priority Actions */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col">
          <h3 className="text-lg font-bold text-slate-900 mb-4">Critical Actions (Day 2-5)</h3>
          <div className="flex-1 space-y-3 overflow-y-auto pr-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
                <div className="mt-1">
                  <AlertCircle className="text-amber-500" size={20} />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900 text-sm">Review Needed: Patient #249{i}</h4>
                  <p className="text-sm text-slate-600 mt-1">
                    C-Section recovery flagging slow healing. AI analysis suggests follow-up appointment.
                  </p>
                  <div className="mt-3 flex gap-2">
                    <button className="text-xs font-medium bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm hover:bg-slate-50 text-slate-700">
                      View Analysis
                    </button>
                    <button className="text-xs font-medium bg-amber-100 text-amber-800 px-3 py-1.5 rounded-lg hover:bg-amber-200">
                      Route to Clinic
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProviderDashboard;