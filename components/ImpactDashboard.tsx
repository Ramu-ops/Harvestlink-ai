import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { TreePine, Utensils, CloudRain, Award } from 'lucide-react';

const data = [
  { name: 'Mon', meals: 12 },
  { name: 'Tue', meals: 18 },
  { name: 'Wed', meals: 15 },
  { name: 'Thu', meals: 25 },
  { name: 'Fri', meals: 32 },
  { name: 'Sat', meals: 20 },
  { name: 'Sun', meals: 28 },
];

export default function ImpactDashboard() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Meals Saved', value: '142', icon: Utensils, color: 'emerald' },
          { label: 'CO2 Reduced', value: '28kg', icon: CloudRain, color: 'blue' },
          { label: 'Trees Equiv.', value: '1.2', icon: TreePine, color: 'green' },
          { label: 'Impact Score', value: '850', icon: Award, color: 'amber' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm">
            <div className={`w-10 h-10 rounded-xl bg-${stat.color}-50 flex items-center justify-center mb-3`}>
              <stat.icon className={`w-5 h-5 text-${stat.color}-600`} />
            </div>
            <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Weekly Impact</h3>
            <p className="text-xs text-slate-500">Meals distributed over the last 7 days</p>
          </div>
          <div className="bg-emerald-50 px-3 py-1 rounded-full text-emerald-700 text-xs font-bold">
            +24% vs last week
          </div>
        </div>
        
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 12, fill: '#94a3b8', fontWeight: 600 }}
              />
              <YAxis hide />
              <Tooltip 
                cursor={{ fill: '#f8fafc' }}
                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
              />
              <Bar dataKey="meals" radius={[6, 6, 0, 0]}>
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={index === 4 ? '#10b981' : '#e2e8f0'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
