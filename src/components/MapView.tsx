import React, { useEffect, useRef, useState } from 'react';
import { Place, CategoryId, QueueLevel } from '../types';
import { CATEGORIES } from '../data/mockData';
import { getQueueLevelDetails, formatTimeAgo } from '../services/queueEngine';
import { MapPin, Search, Filter, RefreshCw, Crosshair, ArrowRight, ShieldCheck, Clock } from 'lucide-react';
import L from 'leaflet';

interface MapViewProps {
  places: Place[];
  onSelectPlace: (place: Place) => void;
  onReportPlace: (place: Place) => void;
}

export const MapView: React.FC<MapViewProps> = ({ places, onSelectPlace, onReportPlace }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersGroupRef = useRef<L.LayerGroup | null>(null);

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedQueueLevel, setSelectedQueueLevel] = useState<string>('all');
  const [selectedState, setSelectedState] = useState<string>('all');
  const [selectedPlacePreview, setSelectedPlacePreview] = useState<Place | null>(null);

  const statesList = Array.from(new Set(places.map((p) => p.state)));

  // Filter places logic
  const filteredPlaces = places.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.address.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCategory === 'all' || p.category === selectedCategory;
    const matchesLevel = selectedQueueLevel === 'all' || p.queue_level === selectedQueueLevel;
    const matchesState = selectedState === 'all' || p.state === selectedState;
    return matchesSearch && matchesCat && matchesLevel && matchesState;
  });

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      // Default centered on India (22.5937, 78.9629)
      const map = L.map(mapContainerRef.current, {
        center: [22.5937, 78.9629],
        zoom: 5,
        zoomControl: false,
      });

      // Esri World Street Map Tiles: Clean, crisp, high-resolution global cartography
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
        attribution: 'Tiles &copy; Esri &mdash; Source: Esri, DeLorme, NAVTEQ, USGS, Intermap, iPC, NRCAN, Esri Japan, METI, Esri China (Hong Kong), Esri (Thailand), TomTom',
        maxZoom: 18,
      }).addTo(map);

      L.control.zoom({ position: 'bottomright' }).addTo(map);

      mapInstanceRef.current = map;
      markersGroupRef.current = L.layerGroup().addTo(map);
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update Markers when places filter changes
  useEffect(() => {
    if (!mapInstanceRef.current || !markersGroupRef.current) return;

    markersGroupRef.current.clearLayers();

    filteredPlaces.forEach((place) => {
      const details = getQueueLevelDetails(place.queue_level);
      
      // Marker Pin HTML
      const pinHtml = `
        <div class="relative group cursor-pointer">
          <div class="w-9 h-9 rounded-full ${details.color} border-2 border-white shadow-xl flex items-center justify-center text-white text-xs font-black transform hover:scale-125 transition-transform duration-200">
            ~${place.current_wait}m
          </div>
          <div class="w-2.5 h-2.5 rounded-full ${details.color} mx-auto -mt-1 shadow-sm"></div>
        </div>
      `;

      const customIcon = L.divIcon({
        className: 'custom-div-icon',
        html: pinHtml,
        iconSize: [36, 42],
        iconAnchor: [18, 42],
      });

      const marker = L.marker([place.latitude, place.longitude], { icon: customIcon });

      marker.on('click', () => {
        setSelectedPlacePreview(place);
        if (mapInstanceRef.current) {
          mapInstanceRef.current.panTo([place.latitude, place.longitude]);
        }
      });

      markersGroupRef.current?.addLayer(marker);
    });
  }, [filteredPlaces]);

  // Center on User Location
  const handleNearMe = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          if (mapInstanceRef.current) {
            mapInstanceRef.current.setView([pos.coords.latitude, pos.coords.longitude], 13);
          }
        },
        () => {
          alert('Location access denied or unavailable. Centered on major hubs.');
        }
      );
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedQueueLevel('all');
    setSelectedState('all');
    setSelectedPlacePreview(null);
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([22.5937, 78.9629], 5);
    }
  };

  return (
    <div className="relative w-full h-[calc(100vh-4rem)] bg-slate-100 overflow-hidden flex flex-col">
      {/* Top Filter Bar */}
      <div className="absolute top-4 left-4 right-4 z-20 bg-white/95 backdrop-blur-md p-3 rounded-2xl shadow-xl border border-slate-200/80 flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search place, city, J&K, Katra, Delhi..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-orange-500"
          />
        </div>

        {/* Filter Dropdowns */}
        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700"
          >
            <option value="all">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.icon} {c.name}
              </option>
            ))}
          </select>

          <select
            value={selectedQueueLevel}
            onChange={(e) => setSelectedQueueLevel(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700"
          >
            <option value="all">All Queue Statuses</option>
            <option value="very_low">🟢 Very Low (0-10m)</option>
            <option value="moderate">🟡 Moderate (10-30m)</option>
            <option value="high">🟠 High (30-60m)</option>
            <option value="very_high">🔴 Very High (60m+)</option>
          </select>

          <select
            value={selectedState}
            onChange={(e) => setSelectedState(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700"
          >
            <option value="all">All States & UTs</option>
            {statesList.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <button
            onClick={handleNearMe}
            className="inline-flex items-center gap-1 bg-orange-50 border border-orange-200 text-orange-700 px-3 py-2 rounded-xl text-xs font-bold hover:bg-orange-100 transition-colors shrink-0"
          >
            <Crosshair className="w-3.5 h-3.5" />
            <span>Near Me</span>
          </button>

          <button
            onClick={handleResetFilters}
            title="Reset Filters"
            className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition-colors shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Leaflet Map Canvas */}
      <div ref={mapContainerRef} className="w-full h-full z-10" />

      {/* Floating Selected Place Preview Card */}
      {selectedPlacePreview && (
        <div className="absolute bottom-6 left-4 right-4 md:left-6 md:right-auto md:w-96 z-30 bg-white rounded-3xl p-5 shadow-2xl border border-slate-200 animate-in slide-in-from-bottom duration-200">
          <div className="flex items-start justify-between gap-2 mb-2">
            <div>
              <span className="text-xs font-bold text-orange-600 bg-orange-50 px-2.5 py-0.5 rounded-full">
                {selectedPlacePreview.category.toUpperCase()}
              </span>
              <h3 className="font-extrabold text-lg text-slate-900 mt-1 line-clamp-1">
                {selectedPlacePreview.name}
              </h3>
              <p className="text-xs text-slate-500 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                <span>{selectedPlacePreview.city}, {selectedPlacePreview.state}</span>
              </p>
            </div>
            <button
              onClick={() => setSelectedPlacePreview(null)}
              className="text-slate-400 hover:text-slate-600 p-1"
            >
              ✕
            </button>
          </div>

          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 flex items-center justify-between my-3">
            <div>
              <div className="text-xs text-slate-500 font-medium">Live Queue Estimate</div>
              <div className="text-2xl font-black text-slate-900">
                ~{selectedPlacePreview.current_wait} <span className="text-sm font-semibold text-slate-500">min</span>
              </div>
            </div>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-900 text-white">
              {getQueueLevelDetails(selectedPlacePreview.queue_level).label}
            </span>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 mb-4">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>{formatTimeAgo(selectedPlacePreview.last_reported_at)}</span>
            </span>
            <span className="flex items-center gap-1 font-semibold text-emerald-700">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{selectedPlacePreview.confidence_score}% confirmed</span>
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => onReportPlace(selectedPlacePreview)}
              className="py-2.5 bg-orange-50 border border-orange-200 text-orange-700 font-bold text-xs rounded-xl hover:bg-orange-100 transition-colors"
            >
              + Report Queue
            </button>
            <button
              onClick={() => onSelectPlace(selectedPlacePreview)}
              className="py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1"
            >
              <span>View Details</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
