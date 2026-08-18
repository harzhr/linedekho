import React, { useState } from 'react';
import { Place, CityStats } from '../types';
import { INITIAL_CITIES, INITIAL_STATES } from '../data/mockData';
import { PlaceCard } from '../components/PlaceCard';
import { ShieldCheck, Flame, TrendingUp, Info, Award, BarChart2 } from 'lucide-react';

interface DashboardPageProps {
  places: Place[];
  onSelectPlace: (place: Place) => void;
  onReportClick: (place: Place) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ places, onSelectPlace, onReportClick }) => {
  const [timeFilter, setTimeFilter] = useState<'today' | 'week' | 'month'>('today');

  // Sorted views
  const mostQueuedPlaces = [...places].sort((a, b) => b.current_wait - a.current_wait);
  const fastestMovingPlaces = [...places].sort((a, b) => a.current_wait - b.current_wait);
  const mostReportedPlaces = [...places].sort((a, b) => b.recent_reports_count - a.recent_reports_count);

  return (
    <div className="space-y-8 pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <span className="bg-orange-500 text-white text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider">
              Public Analytics
            </span>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight mt-2">India's Queue Dashboard</h1>
            <p className="text-xs text-slate-300 mt-1 max-w-xl">
              Crowdsourced queue rankings, city queue indices, and national wait-time analytics. Media & research friendly dataset.
            </p>
          </div>

          <div className="flex items-center gap-1.5 bg-white/10 p-1.5 rounded-2xl backdrop-blur-xs">
            {(['today', 'week', 'month'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTimeFilter(t)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-colors ${
                  timeFilter === t ? 'bg-orange-600 text-white shadow-xs' : 'text-slate-300 hover:text-white'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* LINEDEKHO QUEUE INDEX SECTION (Prompt Section 15) */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div>
            <span className="text-xs font-bold text-orange-600 bg-orange-50 px-2.5 py-0.5 rounded-full">
              Experimental Metric
            </span>
            <h2 className="text-xl font-black text-slate-900 mt-1">LineDekho Queue Index (0–100)</h2>
            <p className="text-xs text-slate-500">
              Composite score calculated from average wait time, report volume, peak intensity, and community confidence.
            </p>
          </div>
          <span className="text-[11px] text-slate-400 font-semibold">Higher score = Heavier overall city queue congestion</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {INITIAL_CITIES.map((c) => (
            <div key={c.id} className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-sm text-slate-900">{c.name}</span>
                <span className="text-xs font-semibold text-slate-500">{c.state}</span>
              </div>
              <div className="text-3xl font-black text-slate-900 tracking-tight flex items-baseline gap-1">
                {c.queue_index} <span className="text-xs font-normal text-slate-400">/ 100</span>
              </div>
              <div className="text-[11px] font-semibold text-orange-700 truncate">
                Top Queue: {c.most_queued_place}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* MOST QUEUED PLACES TODAY */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
            <Flame className="w-5 h-5 text-rose-600" />
            <span>Most Queued Places Right Now</span>
          </h2>
          <span className="text-xs font-bold text-slate-500">Sorted by longest wait time</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {mostQueuedPlaces.slice(0, 6).map((place) => (
            <PlaceCard
              key={place.id}
              place={place}
              onSelect={onSelectPlace}
              onReportClick={onReportClick}
            />
          ))}
        </div>
      </div>

      {/* FASTEST MOVING QUEUES */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-600" />
            <span>Fastest Moving Queues (Lowest Wait)</span>
          </h2>
          <span className="text-xs font-bold text-slate-500">Places with minimal delay</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {fastestMovingPlaces.slice(0, 3).map((place) => (
            <PlaceCard
              key={place.id}
              place={place}
              onSelect={onSelectPlace}
              onReportClick={onReportClick}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
