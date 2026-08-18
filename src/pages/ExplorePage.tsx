import React, { useState } from 'react';
import { StateStats, CityStats, Place } from '../types';
import { INITIAL_STATES, INITIAL_CITIES } from '../data/mockData';
import { PlaceCard } from '../components/PlaceCard';
import { MapPin, ChevronRight, Globe, TrendingUp, ArrowLeft, Search } from 'lucide-react';

interface ExplorePageProps {
  places: Place[];
  onSelectPlace: (place: Place) => void;
  onReportClick: (place: Place) => void;
}

export const ExplorePage: React.FC<ExplorePageProps> = ({ places, onSelectPlace, onReportClick }) => {
  const [selectedState, setSelectedState] = useState<StateStats | null>(null);
  const [selectedCityName, setSelectedCityName] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredStates = INITIAL_STATES.filter(
    (s) =>
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.most_crowded_city.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // If a city is selected, show City level view
  if (selectedCityName) {
    const cityPlaces = places.filter((p) => p.city.toLowerCase() === selectedCityName.toLowerCase());
    const cityStats = INITIAL_CITIES.find((c) => c.name.toLowerCase() === selectedCityName.toLowerCase());

    return (
      <div className="space-y-6 pb-20">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setSelectedCityName(null)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-white border border-slate-200 px-3 py-2 rounded-xl"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Explorer</span>
          </button>
          <span className="text-xs font-bold bg-orange-100 text-orange-800 px-3 py-1 rounded-full">
            City Hub
          </span>
        </div>

        {/* City Overview Header */}
        <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white rounded-3xl p-6 shadow-xl space-y-4">
          <div>
            <div className="text-xs font-bold text-orange-400 uppercase tracking-widest">City Overview</div>
            <h1 className="text-3xl sm:text-4xl font-black mt-1">LineDekho — {selectedCityName}</h1>
            <p className="text-xs text-slate-300 mt-1">
              Live crowdsourced queue analytics and wait time reports in {selectedCityName}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="bg-white/10 backdrop-blur-xs p-3 rounded-2xl border border-white/10">
              <div className="text-xs text-slate-400">Live Reports Today</div>
              <div className="text-xl font-black text-white">{cityStats?.live_reports_today || 88}</div>
            </div>
            <div className="bg-white/10 backdrop-blur-xs p-3 rounded-2xl border border-white/10">
              <div className="text-xs text-slate-400">Places Tracked</div>
              <div className="text-xl font-black text-white">{cityPlaces.length || 36}</div>
            </div>
            <div className="bg-white/10 backdrop-blur-xs p-3 rounded-2xl border border-white/10">
              <div className="text-xs text-slate-400">Average Waiting Time</div>
              <div className="text-xl font-black text-orange-400">~{cityStats?.avg_wait || 28} min</div>
            </div>
            <div className="bg-white/10 backdrop-blur-xs p-3 rounded-2xl border border-white/10">
              <div className="text-xs text-slate-400">City Queue Index</div>
              <div className="text-xl font-black text-emerald-400">{cityStats?.queue_index || 65}/100</div>
            </div>
          </div>
        </div>

        {/* Places List for City */}
        <div className="space-y-3">
          <h2 className="text-xl font-extrabold text-slate-900">Queued Places in {selectedCityName}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {cityPlaces.map((place) => (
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
  }

  return (
    <div className="space-y-8 pb-20">
      {/* Header */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-1 text-xs font-bold text-orange-700 bg-orange-100 px-3 py-1 rounded-full">
          <Globe className="w-3.5 h-3.5" />
          <span>Hierarchy: India → State → City → Category</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900">Explore India Queues</h1>
        <p className="text-xs text-slate-500">
          Browse state-wise and city-wise live queue stats across India
        </p>

        {/* Search */}
        <div className="relative max-w-md pt-2">
          <Search className="w-4 h-4 absolute left-3.5 top-5 text-slate-400" />
          <input
            type="text"
            placeholder="Filter states or cities..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-orange-500"
          />
        </div>
      </div>

      {/* State Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {filteredStates.map((state) => (
          <div
            key={state.id}
            onClick={() => setSelectedState(state)}
            className="bg-white rounded-3xl p-5 border border-slate-200/90 hover:border-orange-400 hover:shadow-xl transition-all cursor-pointer space-y-4 group"
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-extrabold text-orange-600 bg-orange-50 px-2.5 py-0.5 rounded-full">
                  {state.code}
                </span>
                <h3 className="text-xl font-extrabold text-slate-900 group-hover:text-orange-600 transition-colors mt-1">
                  {state.name}
                </h3>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-orange-600 transition-colors" />
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-slate-50 p-2 rounded-xl">
                <div className="text-slate-400">Reports Today</div>
                <div className="font-extrabold text-slate-800">{state.reports_today}</div>
              </div>
              <div className="bg-slate-50 p-2 rounded-xl">
                <div className="text-slate-400">Avg Wait</div>
                <div className="font-extrabold text-orange-600">~{state.avg_wait} min</div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 text-xs text-slate-500 space-y-1">
              <div>Most Crowded City: <strong>{state.most_crowded_city}</strong></div>
              <div>Top Category: <strong>{state.most_crowded_category}</strong></div>
            </div>

            {/* Quick action to jump directly to top city */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setSelectedCityName(state.most_crowded_city);
              }}
              className="w-full py-2 bg-slate-100 hover:bg-orange-50 hover:text-orange-600 text-slate-700 text-xs font-bold rounded-xl transition-colors"
            >
              Open {state.most_crowded_city} Hub →
            </button>
          </div>
        ))}
      </div>

      {/* Major Cities List */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-4">
        <h3 className="font-extrabold text-lg text-slate-900">Major Metro & Tourist City Hubs</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {INITIAL_CITIES.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedCityName(c.name)}
              className="p-3 border border-slate-200 rounded-2xl text-left hover:border-orange-400 hover:bg-orange-50/40 transition-all group"
            >
              <div className="font-bold text-sm text-slate-900 group-hover:text-orange-600">{c.name}</div>
              <div className="text-xs text-slate-500">{c.state}</div>
              <div className="text-[11px] font-semibold text-orange-600 mt-2">Avg ~{c.avg_wait}m wait</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
