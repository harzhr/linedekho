import React from 'react';
import { Place } from '../types';
import { QueueBadge, FreshnessBadge } from './QueueBadge';
import { CATEGORIES } from '../data/mockData';
import { MapPin, Clock, Users, ArrowRight, ShieldCheck, Bookmark, BookmarkCheck, AlertTriangle } from 'lucide-react';
import { dataService } from '../services/dataService';

interface PlaceCardProps {
  place: Place;
  onSelect: (place: Place) => void;
  onReportClick: (place: Place) => void;
  distanceKm?: number;
}

export const PlaceCard: React.FC<PlaceCardProps> = ({ place, onSelect, onReportClick, distanceKm }) => {
  const categoryInfo = CATEGORIES.find((c) => c.id === place.category) || CATEGORIES[CATEGORIES.length - 1];
  const [isSaved, setIsSaved] = React.useState(dataService.isSavedPlace(place.id));

  const handleToggleSave = (e: React.MouseEvent) => {
    e.stopPropagation();
    const newState = dataService.toggleSavedPlace(place.id);
    setIsSaved(newState);
  };

  return (
    <div
      onClick={() => onSelect(place)}
      className="group bg-white rounded-2xl border border-slate-200/90 hover:border-orange-300 hover:shadow-lg transition-all duration-200 p-5 flex flex-col justify-between cursor-pointer relative overflow-hidden"
    >
      {/* Top row: Category tag & Save button */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full border ${categoryInfo.color}`}>
            <span>{categoryInfo.icon}</span>
            <span>{categoryInfo.name.split('&')[0]}</span>
          </span>

          <div className="flex items-center gap-1.5">
            {distanceKm !== undefined && (
              <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                📍 {distanceKm} km away
              </span>
            )}
            <button
              onClick={handleToggleSave}
              title={isSaved ? 'Remove from Saved' : 'Save Place'}
              className="p-1.5 rounded-lg text-slate-400 hover:text-orange-600 hover:bg-orange-50 transition-colors"
            >
              {isSaved ? <BookmarkCheck className="w-4 h-4 text-orange-600 fill-orange-600" /> : <Bookmark className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Place Title & City */}
        <h3 className="font-extrabold text-lg text-slate-900 group-hover:text-orange-600 transition-colors line-clamp-1">
          {place.name}
        </h3>
        <p className="text-xs text-slate-500 flex items-center gap-1 mb-3">
          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span>{place.city}, {place.state}</span>
        </p>

        {/* Spike Warning if active */}
        {place.spike_alert?.is_active && (
          <div className="mb-3 p-2 bg-rose-50 border border-rose-200 rounded-lg flex items-center gap-2 text-xs text-rose-800 font-semibold">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 animate-bounce" />
            <span className="line-clamp-1">Unusually high queue: {place.spike_alert.reason}</span>
          </div>
        )}

        {/* Main Wait Time display */}
        <div className="bg-slate-50 rounded-xl p-3 mb-3 border border-slate-100 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 font-medium">Estimated Waiting Time</div>
            <div className="text-2xl font-black text-slate-900 tracking-tight flex items-baseline gap-1">
              ~{place.current_wait} <span className="text-sm font-semibold text-slate-500">min</span>
            </div>
          </div>
          <QueueBadge level={place.queue_level} size="md" />
        </div>

        {/* Meta Stats */}
        <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 mb-3">
          <div className="flex items-center gap-1 bg-slate-100/60 p-1.5 rounded-lg">
            <Users className="w-3.5 h-3.5 text-slate-400" />
            <span><strong>{place.recent_reports_count}</strong> recent reports</span>
          </div>
          <div className="flex items-center gap-1 bg-slate-100/60 p-1.5 rounded-lg">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span><strong>{place.confidence_score}%</strong> confirmed</span>
          </div>
        </div>
      </div>

      {/* Footer: Freshness tag & CTA button */}
      <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
        <FreshnessBadge isoDateString={place.last_reported_at} />
        
        <div className="flex items-center gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onReportClick(place);
            }}
            className="text-xs font-semibold text-orange-600 bg-orange-50 hover:bg-orange-100 px-2.5 py-1.5 rounded-lg transition-colors"
          >
            + Report
          </button>

          <span className="p-1.5 text-slate-400 group-hover:text-orange-600 transition-colors">
            <ArrowRight className="w-4 h-4" />
          </span>
        </div>
      </div>
    </div>
  );
};
