import React, { useState } from "react";
import { Place, CategoryId } from "../types";
import { CATEGORIES } from "../data/mockData";
import { PlaceCard } from "../components/PlaceCard";
import {
  Search,
  MapPin,
  Sparkles,
  TrendingUp,
  ShieldCheck,
  Flame,
  ArrowRight,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

interface HomePageProps {
  places: Place[];
  onSelectPlace: (place: Place) => void;
  onReportClick: (place: Place) => void;
  onCategoryClick: (categoryId: CategoryId) => void;
  onOpenReportModal: () => void;
  onCityClick: (city: string) => void;
}

const SEARCH_EXAMPLES = [
  "Kashi Vishwanath Temple",
  "Passport Office",
  "AIIMS",
  "SBI",
  "Railway Station",
  "Popular Restaurant",
];

export const HomePage: React.FC<HomePageProps> = ({
  places,
  onSelectPlace,
  onReportClick,
  onCategoryClick,
  onOpenReportModal,
  onCityClick,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategoryFilter, setSelectedCategoryFilter] =
    useState<string>("all");
  const [selectedCityFilter, setSelectedCityFilter] = useState<string>("all");

  // Stats calculation
  const totalLiveReports = React.useMemo(
    () => places.reduce((acc, p) => acc + p.today_stats.reports, 0),
    [places],
  );
  const totalPlacesTracked = places.length;
  const totalCitiesCovered = React.useMemo(
    () => Array.from(new Set(places.map((p) => p.city))).length,
    [places],
  );
  const totalReportsConfirmed = React.useMemo(
    () => places.reduce((acc, p) => acc + p.today_stats.confirmations, 0),
    [places],
  );

  const citiesList = React.useMemo(
    () => Array.from(new Set(places.map((p) => p.city))),
    [places],
  );

  const searchSuggestions = React.useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return [];

    return places
      .map((place) => {
        const haystack = [
          place.name,
          place.hindiName ?? "",
          place.city,
          place.state,
          place.district,
          place.address,
          place.category,
        ]
          .join(" ")
          .toLowerCase();

        const score = haystack.includes(query) ? 1 : 0;
        return { place, score };
      })
      .filter((entry) => entry.score > 0)
      .slice(0, 5)
      .map((entry) => entry.place);
  }, [places, searchQuery]);

  // Filtered places memoized
  const filteredPlaces = React.useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return places.filter((p) => {
      const haystack = [
        p.name,
        p.hindiName ?? "",
        p.city,
        p.state,
        p.district,
        p.address,
        p.category,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = !query || haystack.includes(query);
      const matchesCategory =
        selectedCategoryFilter === "all" ||
        p.category === selectedCategoryFilter;
      const matchesCity =
        selectedCityFilter === "all" || p.city === selectedCityFilter;
      return matchesSearch && matchesCategory && matchesCity;
    });
  }, [places, searchQuery, selectedCategoryFilter, selectedCityFilter]);

  const handleUseLocation = () => {
    if (window.location.pathname === "/near-me") {
      return;
    }

    window.location.assign("/near-me");
  };

  return (
    <div className="space-y-10 pb-20">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-orange-50/80 via-white to-slate-50 pt-10 pb-14 px-4 sm:px-6 rounded-3xl border border-orange-100 shadow-xs">
        <div className="max-w-3xl mx-auto text-center space-y-5">
          {/* Tagline Badge */}
          <div className="inline-flex items-center gap-2 bg-orange-100/80 border border-orange-200 text-orange-800 text-xs font-bold px-3.5 py-1.5 rounded-full shadow-2xs animate-pulse-subtle">
            <Sparkles className="w-3.5 h-3.5 text-orange-600" />
            <span>India's Live Crowdsourced Queue & Waiting-Time Platform</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.1]">
            अब लाइन नहीं, पहले{" "}
            <span className="text-orange-600">LineDekho</span>
          </h1>

          {/* Subheadline */}
          <p className="text-base sm:text-lg text-slate-600 font-medium max-w-2xl mx-auto">
            "Check real-time crowdsourced queue lengths & wait times before you
            leave — anywhere in India."
          </p>

          {/* Search Card */}
          <div className="bg-white p-3 sm:p-4 rounded-3xl shadow-xl border border-slate-200/90 space-y-3 max-w-2xl mx-auto text-left">
            <div className="relative">
              <Search className="w-5 h-5 absolute left-4 top-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Where do you need to go? (Search temple, hospital, passport office...)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-semibold text-slate-900 focus:outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-100 transition-all"
              />

              {searchQuery.trim() && searchSuggestions.length > 0 && (
                <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-20 bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden">
                  {searchSuggestions.map((suggestion) => (
                    <button
                      key={suggestion.id}
                      type="button"
                      onClick={() => setSearchQuery(suggestion.name)}
                      className="w-full flex items-center justify-between gap-3 px-3 py-2.5 text-left hover:bg-orange-50 transition-colors border-b border-slate-100 last:border-b-0"
                    >
                      <div>
                        <div className="text-sm font-bold text-slate-800">
                          {suggestion.name}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {suggestion.city}, {suggestion.state}
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-orange-600 bg-orange-50 px-2 py-1 rounded-md">
                        {suggestion.current_wait}m
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs text-slate-500">
              <span className="font-bold text-slate-400 shrink-0">
                Examples:
              </span>
              {SEARCH_EXAMPLES.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => setSearchQuery(ex)}
                  className="bg-slate-100 hover:bg-orange-50 hover:text-orange-600 text-slate-700 px-2.5 py-1 rounded-lg font-medium transition-colors shrink-0"
                >
                  {ex}
                </button>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                onClick={handleUseLocation}
                className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors"
              >
                <MapPin className="w-4 h-4 text-orange-600" />
                <span>Find Near Me</span>
              </button>

              <button
                onClick={onOpenReportModal}
                className="py-2.5 px-4 bg-orange-600 hover:bg-orange-700 text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-md shadow-orange-600/20 transition-all"
              >
                <span>+ Report Queue</span>
              </button>
            </div>
          </div>

          {/* India Today Live Statistics Counter */}
          <div className="pt-6">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center justify-center gap-1.5 mb-4">
              <Flame className="w-4 h-4 text-orange-500" />
              <span>🔥 Live Reports & Coverage Today</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl mx-auto">
              {[
                {
                  label: "Live Reports",
                  val: totalLiveReports.toLocaleString(),
                  color: "text-orange-600",
                },
                {
                  label: "Places Tracked",
                  val: totalPlacesTracked.toLocaleString(),
                  color: "text-slate-900",
                },
                {
                  label: "Cities Covered",
                  val: totalCitiesCovered.toLocaleString(),
                  color: "text-slate-900",
                },
                {
                  label: "Reports Confirmed",
                  val: totalReportsConfirmed.toLocaleString(),
                  color: "text-emerald-600",
                },
              ].map((stat, i) => (
                <div
                  key={i}
                  className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-2xs text-center"
                >
                  <div className={`text-2xl font-black ${stat.color}`}>
                    {stat.val}
                  </div>
                  <div className="text-xs font-semibold text-slate-500 mt-0.5">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* QUICK CATEGORY SECTION */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              Explore by Category
            </h2>
            <p className="text-xs text-slate-500">
              Filter live wait times across public sectors in India
            </p>
          </div>

          {selectedCategoryFilter !== "all" && (
            <button
              onClick={() => setSelectedCategoryFilter("all")}
              className="text-xs font-bold text-orange-600 underline"
            >
              Clear Category Filter
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {CATEGORIES.map((cat) => {
            const count = places.filter((p) => p.category === cat.id).length;
            const isSelected = selectedCategoryFilter === cat.id;
            return (
              <div
                key={cat.id}
                onClick={() => {
                  setSelectedCategoryFilter(isSelected ? "all" : cat.id);
                  onCategoryClick(cat.id);
                }}
                className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? "border-orange-500 bg-orange-50/70 shadow-md ring-2 ring-orange-400"
                    : "border-slate-200 bg-white hover:border-orange-300 hover:shadow-md"
                }`}
              >
                <div>
                  <div className="text-2xl mb-1.5">{cat.icon}</div>
                  <div className="font-extrabold text-xs text-slate-900 line-clamp-1">
                    {cat.name}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {cat.hindiName}
                  </div>
                </div>

                <div className="mt-3 text-[10px] font-bold text-slate-400 flex items-center justify-between">
                  <span>{count} places</span>
                  <ArrowRight className="w-3 h-3 text-slate-400" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* LIVE QUEUES SECTION */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-emerald-500 animate-ping" />
              <span>Live Queues Near You</span>
            </h2>
            <p className="text-xs text-slate-500">
              Real-time crowdsourced reports verified by Indian citizens
            </p>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {/* City Filter */}
            <select
              value={selectedCityFilter}
              onChange={(e) => setSelectedCityFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-700"
            >
              <option value="all">All Cities</option>
              {citiesList.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Places Grid */}
        {filteredPlaces.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredPlaces.map((place) => (
              <PlaceCard
                key={place.id}
                place={place}
                onSelect={onSelectPlace}
                onReportClick={onReportClick}
              />
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="bg-white rounded-2xl p-10 text-center border border-slate-200 space-y-3">
            <div className="w-12 h-12 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center mx-auto text-xl font-bold">
              🔍
            </div>
            <h3 className="font-extrabold text-lg text-slate-900">
              No recent queue reports here
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Be the first citizen to report the queue at this location and help
              thousands plan their visit.
            </p>
            <button
              onClick={onOpenReportModal}
              className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-extrabold text-xs rounded-xl transition-colors shadow-md"
            >
              + Report Queue
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
