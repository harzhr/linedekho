import React from 'react';
import { Place } from '../types';
import { dataService } from '../services/dataService';
import { PlaceCard } from '../components/PlaceCard';
import { User, Award, ShieldCheck, Bookmark, Sparkles, CheckCircle } from 'lucide-react';

interface ProfilePageProps {
  places: Place[];
  onSelectPlace: (place: Place) => void;
  onReportClick: (place: Place) => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({ places, onSelectPlace, onReportClick }) => {
  const profile = dataService.getUserProfile();
  const savedPlacesList = dataService.getSavedPlaces();
  const savedPlaceObjects = places.filter((p) => savedPlacesList.some((sp) => sp.place_id === p.id));

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      {/* Profile Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-orange-500 to-amber-600 text-white font-black text-2xl flex items-center justify-center shadow-lg shadow-orange-500/20">
              {profile.name[0]}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black text-slate-900">{profile.name}</h1>
                <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> Verified Citizen
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {profile.city} • Member since {profile.joined_date}
              </p>
            </div>
          </div>

          <div className="bg-orange-50 border border-orange-200 px-4 py-2.5 rounded-2xl text-right">
            <div className="text-[11px] font-bold text-orange-700">Contribution Points</div>
            <div className="text-2xl font-black text-orange-600 tracking-tight">{profile.contribution_score} pts</div>
          </div>
        </div>

        {/* User Badges */}
        <div>
          <div className="text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-2">Unlocked Badges</div>
          <div className="flex flex-wrap gap-2">
            {profile.badges.map((b) => (
              <span key={b} className="bg-slate-100 text-slate-800 border border-slate-200 text-xs font-bold px-3 py-1 rounded-xl">
                {b}
              </span>
            ))}
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-3 gap-3 pt-2">
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-center">
            <div className="text-2xl font-black text-slate-900">{profile.reports_submitted}</div>
            <div className="text-xs font-semibold text-slate-500 mt-0.5">Reports Submitted</div>
          </div>
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-center">
            <div className="text-2xl font-black text-emerald-600">{profile.reports_confirmed}</div>
            <div className="text-xs font-semibold text-slate-500 mt-0.5">Confirmations</div>
          </div>
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-center">
            <div className="text-2xl font-black text-orange-600">{profile.helpful_reports}</div>
            <div className="text-xs font-semibold text-slate-500 mt-0.5">Citizens Helped</div>
          </div>
        </div>
      </div>

      {/* SAVED PLACES SECTION (Prompt Section 20) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
            <Bookmark className="w-5 h-5 text-orange-600 fill-orange-600" />
            <span>Your Saved Places ({savedPlaceObjects.length})</span>
          </h2>
          <span className="text-xs font-bold text-slate-500">Quick queue status for your daily spots</span>
        </div>

        {savedPlaceObjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedPlaceObjects.map((place) => (
              <PlaceCard
                key={place.id}
                place={place}
                onSelect={onSelectPlace}
                onReportClick={onReportClick}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-8 text-center border border-slate-200 space-y-2">
            <Bookmark className="w-8 h-8 text-slate-300 mx-auto" />
            <h3 className="font-extrabold text-slate-900 text-base">No saved places yet</h3>
            <p className="text-xs text-slate-500">
              Save your daily temple, bank, hospital or office to quickly monitor live queue statuses.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
