import React, { useState, useEffect, useMemo } from "react";
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";
import { Place, CategoryId } from "./types";
import { dataService } from "./services/dataService";
import { Header } from "./components/Header";
import { BottomNav } from "./components/BottomNav";
import { ReportModal } from "./components/ReportModal";
import { HomePage } from "./pages/HomePage";
import { ExplorePage } from "./pages/ExplorePage";
import { MapView } from "./components/MapView";
import { DashboardPage } from "./pages/DashboardPage";
import { PlaceDetailPage } from "./pages/PlaceDetailPage";
import { NearMePage } from "./pages/NearMePage";
import { ProfilePage } from "./pages/ProfilePage";
import { AdminPage } from "./pages/AdminPage";
import { MethodologyPage } from "./pages/MethodologyPage";
import { Search, X } from "lucide-react";

const TAB_PATHS: Record<string, string> = {
  home: "/",
  explore: "/explore",
  map: "/map",
  dashboard: "/dashboard",
  nearme: "/near-me",
  profile: "/profile",
  saved: "/profile",
  admin: "/admin",
  about: "/methodology",
};

function getActiveTab(pathname: string): string {
  if (pathname.startsWith("/explore")) return "explore";
  if (pathname.startsWith("/map")) return "map";
  if (pathname.startsWith("/dashboard")) return "dashboard";
  if (pathname.startsWith("/near-me")) return "nearme";
  if (pathname.startsWith("/profile") || pathname.startsWith("/saved"))
    return "profile";
  if (pathname.startsWith("/admin")) return "admin";
  if (pathname.startsWith("/methodology") || pathname.startsWith("/about"))
    return "about";
  if (pathname.startsWith("/place/")) return "place-detail";
  return "home";
}

function PlaceDetailRoute({
  places,
  onBack,
  onReportDifferent,
}: {
  places: Place[];
  onBack: () => void;
  onReportDifferent: (place: Place) => void;
}) {
  const { placeId } = useParams();
  const place = places.find((p) => p.id === placeId);

  if (!place) {
    return (
      <div className="max-w-xl mx-auto bg-white border border-slate-200 rounded-3xl p-8 text-center space-y-3">
        <h1 className="text-2xl font-black text-slate-900">Place not found</h1>
        <p className="text-sm text-slate-500">
          This queue listing may have been removed or the link may be incorrect.
        </p>
        <button
          onClick={onBack}
          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold rounded-xl"
        >
          Back to Queues
        </button>
      </div>
    );
  }

  return (
    <PlaceDetailPage
      place={place}
      onBack={onBack}
      onReportDifferent={() => onReportDifferent(place)}
    />
  );
}

export function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const activeTab = getActiveTab(location.pathname);

  const [places, setPlaces] = useState<Place[]>(() => dataService.getPlaces());

  const [isReportModalOpen, setIsReportModalOpen] = useState<boolean>(false);
  const [reportPreselectedPlace, setReportPreselectedPlace] =
    useState<Place | null>(null);

  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [globalSearchQuery, setGlobalSearchQuery] = useState<string>("");

  useEffect(() => {
    const unsubscribe = dataService.subscribe(() => {
      setPlaces(dataService.getPlaces());
    });
    return () => {
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [location.pathname]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeElement = document.activeElement;
      const isTyping =
        activeElement instanceof HTMLInputElement ||
        activeElement instanceof HTMLTextAreaElement ||
        activeElement instanceof HTMLSelectElement;

      if (
        (e.ctrlKey && e.key.toLowerCase() === "k") ||
        (e.key === "/" && !isTyping)
      ) {
        e.preventDefault();
        setIsSearchOpen(true);
      } else if (e.key === "Escape") {
        setIsSearchOpen(false);
        setIsReportModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const setActiveTab = (tab: string) => {
    navigate(TAB_PATHS[tab] || "/");
  };

  const handleSelectPlace = (place: Place) => {
    setGlobalSearchQuery("");
    navigate(`/place/${place.id}`);
  };

  const handleOpenReportModal = (place?: Place | null) => {
    setReportPreselectedPlace(place || null);
    setIsReportModalOpen(true);
  };

  const handleCategoryClick = (categoryId: CategoryId) => {
    navigate(`/explore?category=${categoryId}`);
  };

  const filteredSearchPlaces = useMemo(() => {
    const query = globalSearchQuery.trim().toLowerCase();
    if (!query) return places.slice(0, 8);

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

      return haystack.includes(query);
    });
  }, [places, globalSearchQuery]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col font-sans">
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenReportModal={() => handleOpenReportModal(null)}
        onSearchClick={() => setIsSearchOpen(true)}
      />

      <main
        className={`flex-1 max-w-7xl w-full mx-auto ${activeTab === "map" ? "px-0 py-0" : "px-4 sm:px-6 py-6"}`}
      >
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                places={places}
                onSelectPlace={handleSelectPlace}
                onReportClick={(p) => handleOpenReportModal(p)}
                onCategoryClick={handleCategoryClick}
                onOpenReportModal={() => handleOpenReportModal(null)}
                onCityClick={(city) =>
                  navigate(`/explore?city=${encodeURIComponent(city)}`)
                }
              />
            }
          />
          <Route
            path="/explore"
            element={
              <ExplorePage
                places={places}
                onSelectPlace={handleSelectPlace}
                onReportClick={(p) => handleOpenReportModal(p)}
              />
            }
          />
          <Route
            path="/map"
            element={
              <MapView
                places={places}
                onSelectPlace={handleSelectPlace}
                onReportPlace={(p) => handleOpenReportModal(p)}
              />
            }
          />
          <Route
            path="/dashboard"
            element={
              <DashboardPage
                places={places}
                onSelectPlace={handleSelectPlace}
                onReportClick={(p) => handleOpenReportModal(p)}
              />
            }
          />
          <Route
            path="/near-me"
            element={
              <NearMePage
                places={places}
                onSelectPlace={handleSelectPlace}
                onReportClick={(p) => handleOpenReportModal(p)}
              />
            }
          />
          <Route
            path="/profile"
            element={
              <ProfilePage
                places={places}
                onSelectPlace={handleSelectPlace}
                onReportClick={(p) => handleOpenReportModal(p)}
              />
            }
          />
          <Route path="/saved" element={<Navigate to="/profile" replace />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/methodology" element={<MethodologyPage />} />
          <Route
            path="/about"
            element={<Navigate to="/methodology" replace />}
          />
          <Route
            path="/place/:placeId"
            element={
              <PlaceDetailRoute
                places={places}
                onBack={() => navigate("/")}
                onReportDifferent={(place) => handleOpenReportModal(place)}
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-8">
            <div className="xl:col-span-2">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xl font-black tracking-tight text-white">
                  Line
                </span>
                <span className="text-xl font-black tracking-tight text-orange-500">
                  Dekho
                </span>
              </div>
              <p className="max-w-md text-sm leading-6 text-slate-400">
                Community-powered queue intelligence for India. Explore live
                wait times, find less-crowded places, and make better decisions
                before you step out.
              </p>
            </div>

            <div>
              <h3 className="text-sm font-bold uppercase tracking-[0.12em] text-slate-200 mb-4">
                Product
              </h3>
              <ul className="space-y-3 text-sm text-slate-400">
                <li>
                  <button
                    onClick={() => setActiveTab("home")}
                    className="hover:text-white transition-colors"
                  >
                    Home
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setActiveTab("explore")}
                    className="hover:text-white transition-colors"
                  >
                    Explore
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setActiveTab("map")}
                    className="hover:text-white transition-colors"
                  >
                    Live Map
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setActiveTab("dashboard")}
                    className="hover:text-white transition-colors"
                  >
                    Dashboard
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-bold uppercase tracking-[0.12em] text-slate-200 mb-4">
                Discover
              </h3>
              <ul className="space-y-3 text-sm text-slate-400">
                <li>
                  <button
                    onClick={() => setActiveTab("about")}
                    className="hover:text-white transition-colors"
                  >
                    Methodology
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setActiveTab("profile")}
                    className="hover:text-white transition-colors"
                  >
                    Saved Places
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setActiveTab("admin")}
                    className="hover:text-white transition-colors"
                  >
                    Moderation
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-bold uppercase tracking-[0.12em] text-slate-200 mb-4">
                Contact
              </h3>
              <ul className="space-y-3 text-sm text-slate-400">
                <li>India</li>
                <li>Public data platform</li>
                <li>Queue reporting</li>
                <li className="text-orange-400 font-semibold">
                  Support available
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 border-t border-slate-800 pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
            <p>© 2026 LineDekho. All rights reserved.</p>
            <div className="flex items-center gap-4">
              <span>Privacy</span>
              <span>Terms</span>
              <span>Data Disclaimer</span>
            </div>
          </div>
        </div>
      </footer>

      <BottomNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenReportModal={() => handleOpenReportModal(null)}
      />

      <ReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        preselectedPlace={reportPreselectedPlace}
        onReportSubmitted={() => {
          setPlaces(dataService.getPlaces());
        }}
      />

      {isSearchOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-start justify-center pt-20 p-4 animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-xl rounded-3xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                <span>Search Places across India</span>
                <kbd className="hidden sm:inline bg-slate-100 text-slate-500 text-[10px] px-2 py-0.5 rounded-md border font-mono">
                  ESC to close
                </kbd>
              </div>
              <button
                onClick={() => {
                  setIsSearchOpen(false);
                  setGlobalSearchQuery("");
                }}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                aria-label="Close search"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative">
              <Search className="w-5 h-5 absolute left-3.5 top-3.5 text-slate-400" />
              <input
                type="text"
                autoFocus
                placeholder="Search passport office, temple, hospital, bank..."
                value={globalSearchQuery}
                onChange={(e) => setGlobalSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-semibold focus:outline-none focus:border-orange-500"
              />
            </div>

            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {filteredSearchPlaces.map((p) => (
                <div
                  key={p.id}
                  onClick={() => {
                    handleSelectPlace(p);
                    setIsSearchOpen(false);
                  }}
                  className="p-3 border border-slate-200 rounded-xl hover:border-orange-400 hover:bg-orange-50/40 transition-all cursor-pointer flex items-center justify-between"
                >
                  <div>
                    <div className="font-bold text-sm text-slate-900">
                      {p.name}
                    </div>
                    <div className="text-xs text-slate-500">
                      {p.city}, {p.state}
                    </div>
                  </div>
                  <span className="text-xs font-bold text-orange-600 bg-orange-50 px-2.5 py-1 rounded-md">
                    ~{p.current_wait}m wait
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
