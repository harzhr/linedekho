import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface QueueChartProps {
  busyHours: { hour: number; label: string; avgWait: number }[];
}

export const QueueChart: React.FC<QueueChartProps> = ({ busyHours }) => {
  const getBarColor = (wait: number) => {
    if (wait <= 10) return '#10B981'; // Green
    if (wait <= 30) return '#F59E0B'; // Yellow
    if (wait <= 60) return '#F97316'; // Orange
    return '#EF4444'; // Red
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-extrabold text-base text-slate-900">Typical Busy Hours & Wait Trends</h3>
          <p className="text-xs text-slate-500">Historical average waiting time by hour of day</p>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-bold">
          <span className="flex items-center gap-1 text-emerald-700">🟢 Low</span>
          <span className="flex items-center gap-1 text-amber-700">🟡 Mod</span>
          <span className="flex items-center gap-1 text-orange-700">🟠 High</span>
          <span className="flex items-center gap-1 text-rose-700">🔴 Very High</span>
        </div>
      </div>

      <div className="w-full h-48">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={busyHours} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <XAxis dataKey="label" stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} />
            <YAxis stroke="#64748B" fontSize={11} tickLine={false} axisLine={false} unit="m" />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="bg-slate-900 text-white text-xs p-2.5 rounded-xl shadow-xl border border-slate-800">
                      <div className="font-bold">{data.label}</div>
                      <div className="text-orange-400 font-extrabold">~{data.avgWait} min wait</div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar dataKey="avgWait" radius={[6, 6, 0, 0]}>
              {busyHours.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={getBarColor(entry.avgWait)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
