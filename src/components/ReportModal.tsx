import React, { useState, useEffect } from "react";
import {
  X,
  Search,
  Plus,
  MapPin,
  Clock,
  Camera,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import { Place, CategoryId } from "../types";
import { CATEGORIES } from "../data/mockData";
import { dataService } from "../services/dataService";
import confetti from "canvas-confetti";

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedPlace?: Place | null;
  onReportSubmitted?: () => void;
}

const WAIT_OPTIONS = [
  { label: "No Wait (0 min)", min: 0, range: "No wait", icon: "🟢" },
  { label: "1–10 min", min: 5, range: "1–10 min", icon: "🟢" },
  { label: "10–30 min", min: 20, range: "10–30 min", icon: "🟡" },
  { label: "30–60 min", min: 45, range: "30–60 min", icon: "🟠" },
  { label: "1–2 hours", min: 90, range: "1–2 hours", icon: "🔴" },
  { label: "2+ hours", min: 150, range: "2+ hours", icon: "🔴" },
];

const PURPOSE_OPTIONS = [
  "Darshan / Entry",
  "OPD / Consultation",
  "Token / Registration",
  "Cash Counter",
  "Ticket Counter",
  "Billing & Check-in",
  "Document Verification",
  "Other",
];

export const ReportModal: React.FC<ReportModalProps> = ({
  isOpen,
  onClose,
  preselectedPlace,
  onReportSubmitted,
}) => {
  // Step state: 1: Place, 2: Wait Time, 3: Details & Photo, 4: Success
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Search & place selection
  const [places, setPlaces] = useState<Place[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(
    preselectedPlace || null,
  );

  // Create new place form state
  const [isCreatingPlace, setIsCreatingPlace] = useState(false);
  const [newPlaceName, setNewPlaceName] = useState("");
  const [newPlaceCity, setNewPlaceCity] = useState("");
  const [newPlaceCategory, setNewPlaceCategory] = useState<CategoryId | "">("");

  // Report fields
  const [selectedWaitMin, setSelectedWaitMin] = useState<number | null>(null);
  const [selectedWaitRange, setSelectedWaitRange] = useState<string>("");
  const [customWaitMin, setCustomWaitMin] = useState<string>("");
  const [queueSize, setQueueSize] = useState<
    "small" | "medium" | "large" | "extreme"
  >("medium");
  const [serviceType, setServiceType] = useState<string>("Darshan / Entry");
  const [photoUrl, setPhotoUrl] = useState<string>("");
  const [isAnonymous, setIsAnonymous] = useState<boolean>(false);

  useEffect(() => {
    setPlaces(dataService.getPlaces());
  }, [isOpen]);

  useEffect(() => {
    if (preselectedPlace) {
      setSelectedPlace(preselectedPlace);
      setStep(2);
    } else {
      setSelectedPlace(null);
      setStep(1);
    }
  }, [preselectedPlace, isOpen]);

  if (!isOpen) return null;

  const filteredPlaces = places.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handleCreatePlaceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlaceName.trim() || !newPlaceCategory) return;

    const category = newPlaceCategory || "other";
    const city = newPlaceCity.trim() || "India";

    const created = dataService.addPlace({
      name: newPlaceName.trim(),
      category,
      city,
      district: city,
      state: "India",
      address: `${newPlaceName.trim()}, ${city}`,
      latitude: 20.5937,
      longitude: 78.9629,
      average_wait: 20,
      current_wait: 10,
      queue_level: "moderate",
      busy_hours: [
        { hour: 9, label: "9 AM", avgWait: 25 },
        { hour: 13, label: "1 PM", avgWait: 35 },
        { hour: 17, label: "5 PM", avgWait: 20 },
      ],
      should_go_now: "go_now",
    });

    setSelectedPlace(created);
    setIsCreatingPlace(false);
    setStep(2);
  };

  const handleSelectWaitOption = (opt: (typeof WAIT_OPTIONS)[0]) => {
    setSelectedWaitMin(opt.min);
    setSelectedWaitRange(opt.range);
    setStep(3);
  };

  const handleCustomWaitSubmit = () => {
    const val = parseInt(customWaitMin, 10);
    if (isNaN(val) || val < 0) return;
    setSelectedWaitMin(val);
    setSelectedWaitRange(`~${val} min`);
    setStep(3);
  };

  const handleSubmitFinalReport = () => {
    if (!selectedPlace || selectedWaitMin === null) return;

    dataService.submitReport({
      place_id: selectedPlace.id,
      wait_time: selectedWaitMin,
      wait_range: selectedWaitRange || `${selectedWaitMin} min`,
      queue_size: queueSize,
      service_type: serviceType,
      photo_url: photoUrl.trim() || undefined,
      is_anonymous: isAnonymous,
    });

    try {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
      });
    } catch {}

    setStep(4);
    if (onReportSubmitted) onReportSubmitted();
  };

  const handleResetModal = () => {
    setStep(1);
    setSelectedPlace(null);
    setSelectedWaitMin(null);
    setSearchQuery("");
    setIsCreatingPlace(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full sm:max-w-xl rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center font-bold text-sm">
              ⚡
            </span>
            <div>
              <h2 className="font-extrabold text-base text-slate-900">
                {step === 4 ? "Report Submitted!" : "Report Queue Status"}
              </h2>
              <p className="text-xs text-slate-500">
                Takes less than 10 seconds • Community Powered
              </p>
            </div>
          </div>

          <button
            onClick={handleResetModal}
            className="p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Progress Bar */}
        {step < 4 && (
          <div className="w-full bg-slate-100 h-1.5 flex">
            <div
              className={`bg-orange-500 h-full transition-all duration-300 ${step === 1 ? "w-1/3" : step === 2 ? "w-2/3" : "w-full"}`}
            />
          </div>
        )}

        {/* Body Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {/* STEP 1: PLACE SELECTION */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="text-sm font-bold text-slate-800 flex items-center justify-between">
                <span>STEP 1: Where are you right now?</span>
                <span className="text-xs font-normal text-slate-500">
                  Select place
                </span>
              </div>

              {/* Search input */}
              <div className="relative">
                <Search className="w-5 h-5 absolute left-3.5 top-3 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search temple, hospital, bank, station or place..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all"
                />
              </div>

              {/* Toggle create new place */}
              {!isCreatingPlace ? (
                <button
                  onClick={() => setIsCreatingPlace(true)}
                  className="w-full py-2.5 px-4 border border-dashed border-orange-300 bg-orange-50/50 hover:bg-orange-50 text-orange-700 text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Can't find your location? Add a new place</span>
                </button>
              ) : (
                <form
                  onSubmit={handleCreatePlaceSubmit}
                  className="bg-orange-50/40 p-4 border border-orange-200 rounded-2xl space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-orange-800">
                      Add New Place
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsCreatingPlace(false)}
                      className="text-xs text-slate-500 hover:text-slate-700"
                    >
                      Cancel
                    </button>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-700 block mb-1">
                      Place Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Sub District Hospital Saket"
                      value={newPlaceName}
                      onChange={(e) => setNewPlaceName(e.target.value)}
                      className="w-full p-2 bg-white border border-slate-200 rounded-lg text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-xs font-medium text-slate-700 block mb-1">
                        City
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Varanasi, Delhi"
                        value={newPlaceCity}
                        onChange={(e) => setNewPlaceCity(e.target.value)}
                        className="w-full p-2 bg-white border border-slate-200 rounded-lg text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-slate-700 block mb-1">
                        Category
                      </label>
                      <select
                        value={newPlaceCategory}
                        onChange={(e) =>
                          setNewPlaceCategory(e.target.value as CategoryId | "")
                        }
                        className="w-full p-2 bg-white border border-slate-200 rounded-lg text-sm"
                        required
                      >
                        <option value="">Select category</option>
                        {CATEGORIES.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.icon} {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-lg transition-colors"
                  >
                    Save Place & Continue
                  </button>
                </form>
              )}

              {/* List of matching places */}
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {filteredPlaces.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => {
                      setSelectedPlace(p);
                      setStep(2);
                    }}
                    className="p-3 border border-slate-200 rounded-xl hover:border-orange-400 hover:bg-orange-50/30 transition-all cursor-pointer flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-sm text-slate-900">
                        {p.name}
                      </div>
                      <div className="text-xs text-slate-500 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        <span>
                          {p.city}, {p.state}
                        </span>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md">
                      Current ~{p.current_wait}m
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 2: CHOOSE WAITING TIME */}
          {step === 2 && selectedPlace && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-orange-600 bg-orange-50 px-2.5 py-0.5 rounded-full">
                    {selectedPlace.name} ({selectedPlace.city})
                  </span>
                  <h3 className="font-extrabold text-base text-slate-900 mt-1">
                    STEP 2: How long is the wait right now?
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">No More Queues</p>
                </div>
                <button
                  onClick={() => setStep(1)}
                  className="text-xs text-slate-500 underline"
                >
                  Change place
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {WAIT_OPTIONS.map((opt, i) => (
                  <button
                    key={i}
                    onClick={() => handleSelectWaitOption(opt)}
                    className="p-4 border-2 border-slate-200/90 hover:border-orange-500 hover:bg-orange-50/50 rounded-2xl flex flex-col items-center justify-center gap-1.5 transition-all text-center group"
                  >
                    <span className="text-xl">{opt.icon}</span>
                    <span className="font-extrabold text-sm text-slate-900 group-hover:text-orange-600">
                      {opt.label}
                    </span>
                  </button>
                ))}
              </div>

              {/* Custom minute entry */}
              <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                <input
                  type="number"
                  placeholder="Or enter exact minutes (e.g. 45)"
                  value={customWaitMin}
                  onChange={(e) => setCustomWaitMin(e.target.value)}
                  className="flex-1 p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:border-orange-500"
                />
                <button
                  onClick={handleCustomWaitSubmit}
                  disabled={!customWaitMin}
                  className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-colors disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: OPTIONAL DETAILS & SUBMIT */}
          {step === 3 && selectedPlace && selectedWaitMin !== null && (
            <div className="space-y-4">
              <div className="flex items-center justify-between bg-orange-50 p-3 rounded-xl border border-orange-200">
                <div>
                  <div className="text-xs font-semibold text-orange-700">
                    {selectedPlace.name}
                  </div>
                  <div className="text-sm font-black text-slate-900">
                    Selected Wait: ~{selectedWaitMin} minutes (
                    {selectedWaitRange})
                  </div>
                </div>
                <button
                  onClick={() => setStep(2)}
                  className="text-xs font-bold text-orange-600 underline"
                >
                  Edit Wait
                </button>
              </div>

              {/* Queue Size */}
              <div>
                <label className="text-xs font-bold text-slate-800 block mb-1.5">
                  Queue Size / Density
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { id: "small", label: "Small", sub: "< 10 people" },
                    { id: "medium", label: "Medium", sub: "10–30 people" },
                    { id: "large", label: "Large", sub: "30–80 people" },
                    {
                      id: "extreme",
                      label: "Extremely Crowded",
                      sub: "80+ people",
                    },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setQueueSize(item.id as any)}
                      className={`p-2 rounded-xl text-xs font-bold border transition-all text-center ${
                        queueSize === item.id
                          ? "border-orange-500 bg-orange-50 text-orange-700"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <div>{item.label}</div>
                      <div className="text-[10px] font-normal text-slate-500">
                        {item.sub}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Service / Purpose */}
              <div>
                <label className="text-xs font-bold text-slate-800 block mb-1.5">
                  What are you waiting for?
                </label>
                <div className="flex flex-wrap gap-2">
                  {PURPOSE_OPTIONS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setServiceType(p)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                        serviceType === p
                          ? "border-orange-500 bg-orange-600 text-white"
                          : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              {/* Photo Upload Simulation */}
              <div>
                <label className="text-xs font-bold text-slate-800 block mb-1 flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <Camera className="w-3.5 h-3.5 text-slate-500" />
                    <span>Optional Queue Photo URL</span>
                  </span>
                  <span className="text-[10px] font-normal text-slate-400">
                    Public proof
                  </span>
                </label>
                <input
                  type="url"
                  placeholder="https://... (Optional image URL)"
                  value={photoUrl}
                  onChange={(e) => setPhotoUrl(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              {/* Privacy option */}
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="anonCheck"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="rounded text-orange-600 focus:ring-orange-500"
                />
                <label
                  htmlFor="anonCheck"
                  className="text-xs font-medium text-slate-600 cursor-pointer"
                >
                  Submit anonymously (protect reporter identity)
                </label>
              </div>

              {/* Submit Button */}
              <button
                onClick={handleSubmitFinalReport}
                className="w-full py-3.5 bg-orange-600 hover:bg-orange-700 text-white font-extrabold text-sm rounded-2xl shadow-lg shadow-orange-600/25 transition-all flex items-center justify-center gap-2 mt-4"
              >
                <Sparkles className="w-4 h-4" />
                <span>Submit Report Now ( Instant Live )</span>
              </button>
            </div>
          )}

          {/* STEP 4: SUCCESS SCREEN */}
          {step === 4 && (
            <div className="text-center py-6 space-y-4 animate-in zoom-in-95 duration-200">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-md">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div>
                <h3 className="text-2xl font-black text-slate-900">
                  Report Added ✓
                </h3>
                <p className="text-sm font-semibold text-slate-600 mt-1">
                  "Thanks for helping India avoid unnecessary queues."
                </p>
                <p className="text-xs text-slate-500 max-w-sm mx-auto mt-2">
                  Your report will help thousands of citizens in{" "}
                  {selectedPlace?.city || "India"} plan their visit and save
                  hours of waiting time!
                </p>
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-left max-w-sm mx-auto text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">Location:</span>
                  <span className="font-bold text-slate-800">
                    {selectedPlace?.name}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Reported Wait:</span>
                  <span className="font-bold text-orange-600">
                    ~{selectedWaitMin} minutes
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Freshness Status:</span>
                  <span className="font-semibold text-emerald-600">
                    🟢 Fresh Live Data
                  </span>
                </div>
              </div>

              <button
                onClick={handleResetModal}
                className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm rounded-xl transition-colors"
              >
                Done
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
