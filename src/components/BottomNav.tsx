import React from 'react';
import { Compass, Globe, Map, Plus, User } from 'lucide-react';

interface BottomNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenReportModal: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, setActiveTab, onOpenReportModal }) => {
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 px-3 py-2 flex items-center justify-around shadow-2xl">
      <button
        onClick={() => setActiveTab('home')}
        className={`flex flex-col items-center gap-0.5 text-[10px] font-bold ${
          activeTab === 'home' ? 'text-orange-600' : 'text-slate-500'
        }`}
      >
        <Compass className="w-5 h-5" />
        <span>Home</span>
      </button>

      <button
        onClick={() => setActiveTab('explore')}
        className={`flex flex-col items-center gap-0.5 text-[10px] font-bold ${
          activeTab === 'explore' ? 'text-orange-600' : 'text-slate-500'
        }`}
      >
        <Globe className="w-5 h-5" />
        <span>Explore</span>
      </button>

      {/* Center Prominent Report CTA */}
      <button
        onClick={onOpenReportModal}
        className="-mt-5 bg-gradient-to-tr from-orange-600 to-amber-500 text-white p-3.5 rounded-full shadow-lg shadow-orange-600/30 flex items-center justify-center transform active:scale-95 transition-transform border-4 border-white"
        title="Report Queue"
      >
        <Plus className="w-6 h-6 stroke-[3]" />
      </button>

      <button
        onClick={() => setActiveTab('map')}
        className={`flex flex-col items-center gap-0.5 text-[10px] font-bold ${
          activeTab === 'map' ? 'text-orange-600' : 'text-slate-500'
        }`}
      >
        <Map className="w-5 h-5" />
        <span>Map</span>
      </button>

      <button
        onClick={() => setActiveTab('profile')}
        className={`flex flex-col items-center gap-0.5 text-[10px] font-bold ${
          activeTab === 'profile' ? 'text-orange-600' : 'text-slate-500'
        }`}
      >
        <User className="w-5 h-5" />
        <span>Profile</span>
      </button>
    </div>
  );
};
