import React, { useState } from "react";
import {
  Search,
  MapPin,
  Plus,
  Bookmark,
  ShieldCheck,
  Map,
  Globe,
  Compass,
  Menu,
  X,
  Info,
} from "lucide-react";
import { dataService } from "../services/dataService";

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenReportModal: () => void;
  onSearchClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  onOpenReportModal,
  onSearchClick,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (tab: string) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 transition-all">
      {/* Top Disclaimer Banner */}
      <div className="bg-slate-900 text-white text-[11px] py-1 px-4 text-center font-medium flex items-center justify-center gap-1.5">
        <span className="bg-orange-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-xs">
          PUBLIC DATA
        </span>
        <span>
          LineDekho is a community-powered platform. Queue info is based on
          crowdsourced user reports.
        </span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <div
          onClick={() => handleNavClick("home")}
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center shadow-lg shadow-orange-500/15 ring-1 ring-slate-200/90 group-hover:scale-105 transition-transform overflow-hidden">
            <img
              src="/logo-mark.svg"
              alt="LineDekho logo"
              className="w-12 h-10 object-contain"
            />
          </div>

          <div className="leading-none">
            <div className="font-black text-[22px] tracking-tight text-slate-900 flex items-baseline gap-0.5">
              <span>Line</span>
              <span className="text-orange-600">Dekho</span>
            </div>
            <div className="mt-1 text-[10px] font-extrabold text-slate-500 leading-none">
              अब लाइन नहीं, पहले LineDekho
            </div>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-1">
          {[
            { id: "home", label: "Home", icon: Compass },
            { id: "explore", label: "Explore India", icon: Globe },
            { id: "map", label: "Live Map", icon: Map },
            { id: "dashboard", label: "Dashboard", icon: ShieldCheck },
            { id: "nearme", label: "Near Me", icon: MapPin },
            { id: "about", label: "Methodology", icon: Info },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                  isActive
                    ? "bg-slate-100 text-orange-600"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Action Controls */}
        <div className="flex items-center gap-2">
          {/* Global Search Button */}
          <button
            onClick={onSearchClick}
            className="p-2 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900 transition-colors flex items-center gap-1.5 text-xs font-semibold"
          >
            <Search className="w-4 h-4" />
            <span className="hidden sm:inline">Search place or city...</span>
          </button>

          {/* Primary CTA: Report Queue */}
          <button
            onClick={onOpenReportModal}
            className="flex items-center gap-1.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-extrabold px-4 py-2.5 rounded-xl shadow-md shadow-orange-600/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" />
            <span>Report Queue</span>
          </button>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 p-4 space-y-2 animate-in slide-in-from-top duration-200">
          {[
            { id: "home", label: "Home Page", icon: Compass },
            { id: "explore", label: "Explore India", icon: Globe },
            { id: "map", label: "Live Queue Map", icon: Map },
            {
              id: "dashboard",
              label: "India Dashboard & Queue Index",
              icon: ShieldCheck,
            },
            { id: "nearme", label: "Near Me Queues", icon: MapPin },
            { id: "saved", label: "Saved Places", icon: Bookmark },
            { id: "admin", label: "Admin Moderation", icon: ShieldCheck },
            { id: "about", label: "Methodology & Disclaimer", icon: Info },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold transition-colors ${
                  activeTab === item.id
                    ? "bg-orange-50 text-orange-600"
                    : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
};
