import React, { useState, useEffect } from "react";
import { Place } from "../types";
import { PlaceCard } from "../components/PlaceCard";
import { calculateDistanceKm } from "../services/queueEngine";
import { MapPin, Navigation, Compass, AlertCircle } from "lucide-react";

interface NearMePageProps {
  places: Place[];
  onSelectPlace: (place: Place) => void;
  onReportClick: (place: Place) => void;
}

export const NearMePage: React.FC<NearMePageProps> = ({
  places,
  onSelectPlace,
  onReportClick,
}) => {
  const [userCoords, setUserCoords] = useState<{
    lat: number;
    lon: number;
  } | null>(null);
  const [sortBy, setSortBy] = useState<"distance" | "wait" | "reports">(
    "distance",
  );
  const [locationStatus, setLocationStatus] = useState<
    "loading" | "success" | "fallback"
  >("loading");

  const requestUserLocation = () => {
    setLocationStatus("loading");

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserCoords({
            lat: pos.coords.latitude,
            lon: pos.coords.longitude,
          });
          setLocationStatus("success");
        },
        () => {
          setUserCoords({ lat: 25.3109, lon: 83.0107 });
          setLocationStatus("fallback");
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000,
        },
      );
      return;
    }

    setUserCoords({ lat: 25.3109, lon: 83.0107 });
    setLocationStatus("fallback");
  };

  useEffect(() => {
    requestUserLocation();
  }, []);

  const placesWithDist = places.map((p) => {
    const dist = userCoords
      ? calculateDistanceKm(
          userCoords.lat,
          userCoords.lon,
          p.latitude,
          p.longitude,
        )
      : 2.5;
    return { ...p, distanceKm: dist };
  });

  const sortedPlaces = [...placesWithDist].sort((a, b) => {
    if (sortBy === "distance") return a.distanceKm - b.distanceKm;
    if (sortBy === "wait") return a.current_wait - b.current_wait;
    return b.recent_reports_count - a.recent_reports_count;
  });

  return (
    <div className="space-y-6 pb-20">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <span className="text-xs font-bold text-orange-600 bg-orange-50 px-2.5 py-0.5 rounded-full">
              GPS Location Lookup
            </span>
            <h1 className="text-3xl font-extrabold text-slate-900 mt-1 flex items-center gap-2">
              <Navigation className="w-6 h-6 text-orange-600" />
              <span>Queues Near Me</span>
            </h1>
            <p className="text-xs text-slate-500">
              {locationStatus === "success"
                ? "Displaying queues near your current device coordinates"
                : "Geolocation unavailable. Showing queues centered around Varanasi / major hubs."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 bg-slate-100 p-1.5 rounded-2xl text-xs font-bold">
            <button
              onClick={() => setSortBy("distance")}
              className={`px-3 py-1.5 rounded-xl transition-colors ${
                sortBy === "distance"
                  ? "bg-white text-orange-600 shadow-2xs"
                  : "text-slate-600"
              }`}
            >
              By Distance
            </button>
            <button
              onClick={() => setSortBy("wait")}
              className={`px-3 py-1.5 rounded-xl transition-colors ${
                sortBy === "wait"
                  ? "bg-white text-orange-600 shadow-2xs"
                  : "text-slate-600"
              }`}
            >
              By Wait Time
            </button>
            <button
              onClick={() => setSortBy("reports")}
              className={`px-3 py-1.5 rounded-xl transition-colors ${
                sortBy === "reports"
                  ? "bg-white text-orange-600 shadow-2xs"
                  : "text-slate-600"
              }`}
            >
              By Reports
            </button>
            <button
              onClick={requestUserLocation}
              className="px-3 py-1.5 rounded-xl bg-orange-600 text-white"
            >
              {locationStatus === "loading" ? "Finding..." : "Use My Location"}
            </button>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sortedPlaces.map((place) => (
          <PlaceCard
            key={place.id}
            place={place}
            distanceKm={place.distanceKm}
            onSelect={onSelectPlace}
            onReportClick={onReportClick}
          />
        ))}
      </div>
    </div>
  );
};
