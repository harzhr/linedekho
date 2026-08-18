import {
  Place,
  QueueReport,
  CityStats,
  StateStats,
  UserProfile,
  SavedPlace,
  NotificationItem,
} from "../types";
import { supabase, isSupabaseConfigured } from "../lib/supabase";
import { calculateQueueLevel, calculateGoAdvisory } from "./queueEngine";

const STORAGE_KEYS = {
  PLACES: "linedekho_places_v1",
  REPORTS: "linedekho_reports_v1",
  CITIES: "linedekho_cities_v1",
  USER: "linedekho_user_v1",
  SAVED_PLACES: "linedekho_saved_places_v1",
  NOTIFICATIONS: "linedekho_notifications_v1",
};

class DataService {
  private places: Place[];
  private reports: QueueReport[];
  private cities: CityStats[];
  private states: StateStats[];
  private userProfile: UserProfile;
  private savedPlaces: SavedPlace[];
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.places = this.loadFromStorage(STORAGE_KEYS.PLACES, [] as Place[]);
    this.reports = this.loadFromStorage(
      STORAGE_KEYS.REPORTS,
      [] as QueueReport[],
    );
    this.cities = this.loadFromStorage(STORAGE_KEYS.CITIES, [] as CityStats[]);
    this.states = [] as StateStats[];
    this.userProfile = this.loadFromStorage(STORAGE_KEYS.USER, {
      id: "usr-guest-789",
      name: "Citizen Reporter",
      city: "Not set",
      reports_submitted: 0,
      reports_confirmed: 0,
      helpful_reports: 0,
      contribution_score: 0,
      badges: [],
      joined_date: new Date().toISOString(),
    } satisfies UserProfile);
    this.savedPlaces = this.loadFromStorage(
      STORAGE_KEYS.SAVED_PLACES,
      [] as SavedPlace[],
    );

    void this.syncFromSupabase();
  }

  private normalizePlace(row: any): Place | null {
    if (!row) return null;

    const busyHours = Array.isArray(row.busy_hours)
      ? row.busy_hours.map((hour: any) => ({
          hour: Number(hour.hour ?? 0),
          label: hour.label ?? `${hour.hour ?? 0}:00`,
          avgWait: Number(hour.avgWait ?? hour.avg_wait ?? 0),
        }))
      : [];

    return {
      id: row.id ?? row.place_id ?? `place-${Date.now()}`,
      name: row.name ?? "Untitled Place",
      hindiName: row.hindiName ?? row.hindi_name,
      category: (row.category ?? "other") as Place["category"],
      city: row.city ?? "Unknown City",
      district: row.district ?? row.city ?? "Unknown District",
      state: row.state ?? "Unknown State",
      address: row.address ?? "Address unavailable",
      latitude: Number(row.latitude ?? 0),
      longitude: Number(row.longitude ?? 0),
      average_wait: Number(row.average_wait ?? row.avg_wait ?? 0),
      current_wait: Number(row.current_wait ?? row.currentWait ?? 0),
      queue_level: (row.queue_level ?? "moderate") as Place["queue_level"],
      last_reported_at: row.last_reported_at ?? new Date().toISOString(),
      recent_reports_count: Number(row.recent_reports_count ?? 0),
      confidence_score: Number(row.confidence_score ?? 0),
      image_url: row.image_url ?? row.imageUrl,
      description: row.description ?? "",
      is_verified: Boolean(row.is_verified ?? true),
      busy_hours: busyHours,
      should_go_now: (row.should_go_now ??
        "maybe_wait") as Place["should_go_now"],
      spike_alert: row.spike_alert ?? undefined,
      today_stats: {
        avg_wait: Number(row.today_stats?.avg_wait ?? row.avg_wait ?? 0),
        min_wait: Number(row.today_stats?.min_wait ?? 0),
        max_wait: Number(row.today_stats?.max_wait ?? 0),
        reports: Number(
          row.today_stats?.reports ?? row.recent_reports_count ?? 0,
        ),
        confirmations: Number(row.today_stats?.confirmations ?? 0),
      },
    };
  }

  private normalizeReport(row: any): QueueReport | null {
    if (!row) return null;

    return {
      id: row.id ?? `report-${Date.now()}`,
      place_id: row.place_id ?? row.placeId ?? "unknown-place",
      place_name: row.place_name ?? row.placeName ?? "Unknown Place",
      category: (row.category ?? "other") as QueueReport["category"],
      city: row.city ?? "Unknown City",
      state: row.state ?? "Unknown State",
      user_id: row.user_id ?? row.userId ?? "anonymous",
      user_name: row.user_name ?? row.userName ?? "Anonymous Citizen",
      is_anonymous: Boolean(row.is_anonymous ?? true),
      wait_time: Number(row.wait_time ?? row.waitTime ?? 0),
      wait_range: row.wait_range ?? row.waitRange ?? "0-10 min",
      queue_level: (row.queue_level ??
        "moderate") as QueueReport["queue_level"],
      queue_size: (row.queue_size ?? "medium") as QueueReport["queue_size"],
      service_type: row.service_type ?? row.serviceType ?? "General",
      photo_url: row.photo_url ?? row.photoUrl,
      reported_at:
        row.reported_at ?? row.reportedAt ?? new Date().toISOString(),
      confidence: Number(row.confidence ?? 0),
      confirmations_count: Number(row.confirmations_count ?? 0),
      rejections_count: Number(row.rejections_count ?? 0),
      status: (row.status ?? "verified") as QueueReport["status"],
      user_vote: row.user_vote ?? row.userVote,
    };
  }

  private async syncFromSupabase() {
    if (!isSupabaseConfigured || !supabase) return;

    try {
      const placesResult = await supabase
        .from("places")
        .select("*")
        .order("last_reported_at", { ascending: false });

      if (placesResult.error) {
        console.warn("Supabase places sync failed:", placesResult.error);
      } else {
        const mappedPlaces = (placesResult.data ?? [])
          .map((row) => this.normalizePlace(row))
          .filter((place): place is Place => Boolean(place));

        this.places = mappedPlaces;
        this.saveToStorage(STORAGE_KEYS.PLACES, this.places);
      }

      const reportsResult = await supabase
        .from("queue_reports")
        .select("*")
        .order("reported_at", { ascending: false });

      if (reportsResult.error) {
        console.warn("Supabase reports sync failed:", reportsResult.error);
      } else {
        const mappedReports = (reportsResult.data ?? [])
          .map((row) => this.normalizeReport(row))
          .filter((report): report is QueueReport => Boolean(report));

        this.reports = mappedReports;
        this.saveToStorage(STORAGE_KEYS.REPORTS, this.reports);
      }

      this.notify();
    } catch (error) {
      console.warn("Supabase sync failed, keeping local data:", error);
    }
  }

  private async persistPlaceToSupabase(place: Place) {
    if (!isSupabaseConfigured || !supabase) return;

    try {
      const { error } = await supabase.from("places").upsert(
        {
          id: place.id,
          name: place.name,
          hindi_name: place.hindiName,
          category: place.category,
          city: place.city,
          district: place.district,
          state: place.state,
          address: place.address,
          latitude: place.latitude,
          longitude: place.longitude,
          average_wait: place.average_wait,
          current_wait: place.current_wait,
          queue_level: place.queue_level,
          last_reported_at: place.last_reported_at,
          recent_reports_count: place.recent_reports_count,
          confidence_score: place.confidence_score,
          image_url: place.image_url,
          description: place.description,
          is_verified: place.is_verified,
          busy_hours: place.busy_hours,
          should_go_now: place.should_go_now,
          spike_alert: place.spike_alert,
          today_stats: place.today_stats,
        },
        { onConflict: "id" },
      );

      if (error) throw error;
    } catch (error) {
      console.warn("Failed to sync place to Supabase:", error);
    }
  }

  private async persistReportToSupabase(report: QueueReport) {
    if (!isSupabaseConfigured || !supabase) return;

    try {
      const { error } = await supabase.from("queue_reports").insert({
        id: report.id,
        place_id: report.place_id,
        place_name: report.place_name,
        category: report.category,
        city: report.city,
        state: report.state,
        user_id: report.user_id,
        user_name: report.user_name,
        is_anonymous: report.is_anonymous,
        wait_time: report.wait_time,
        wait_range: report.wait_range,
        queue_level: report.queue_level,
        queue_size: report.queue_size,
        service_type: report.service_type,
        photo_url: report.photo_url,
        reported_at: report.reported_at,
        confidence: report.confidence,
        confirmations_count: report.confirmations_count,
        rejections_count: report.rejections_count,
        status: report.status,
        user_vote: report.user_vote,
      });

      if (error) throw error;
    } catch (error) {
      console.warn("Failed to sync report to Supabase:", error);
    }
  }

  private loadFromStorage<T>(key: string, fallback: T): T {
    try {
      const stored = localStorage.getItem(key);
      if (!stored) return fallback;
      const parsed = JSON.parse(stored);
      if (Array.isArray(fallback)) {
        return Array.isArray(parsed) && parsed.length > 0
          ? (parsed as unknown as T)
          : fallback;
      }
      return parsed && typeof parsed === "object" ? (parsed as T) : fallback;
    } catch {
      return fallback;
    }
  }

  private saveToStorage(key: string, data: any) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
      console.warn("LocalStorage save failed", e);
    }
  }

  public subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    this.listeners.forEach((cb) => cb());
  }

  // --- PLACES ---
  public getPlaces(): Place[] {
    return [...this.places];
  }

  public getPlaceById(id: string): Place | undefined {
    return this.places.find((p) => p.id === id);
  }

  public addPlace(
    newPlaceData: Omit<
      Place,
      | "id"
      | "last_reported_at"
      | "recent_reports_count"
      | "confidence_score"
      | "today_stats"
    >,
  ): Place {
    const id = `place-custom-${Date.now()}`;
    const fullPlace: Place = {
      ...newPlaceData,
      id,
      last_reported_at: new Date().toISOString(),
      recent_reports_count: 1,
      confidence_score: 100,
      today_stats: {
        avg_wait: newPlaceData.current_wait,
        min_wait: newPlaceData.current_wait,
        max_wait: newPlaceData.current_wait,
        reports: 1,
        confirmations: 1,
      },
    };
    this.places.unshift(fullPlace);
    this.saveToStorage(STORAGE_KEYS.PLACES, this.places);
    void this.persistPlaceToSupabase(fullPlace);
    this.notify();
    return fullPlace;
  }

  // --- QUEUE REPORTS ---
  public getReports(): QueueReport[] {
    return [...this.reports];
  }

  public getReportsForPlace(placeId: string): QueueReport[] {
    return this.reports.filter((r) => r.place_id === placeId);
  }

  public submitReport(reportData: {
    place_id: string;
    wait_time: number;
    wait_range: string;
    queue_size: "small" | "medium" | "large" | "extreme";
    service_type: string;
    photo_url?: string;
    is_anonymous?: boolean;
  }): QueueReport {
    const place = this.getPlaceById(reportData.place_id);
    if (!place) throw new Error("Place not found");

    const queue_level = calculateQueueLevel(reportData.wait_time);
    const newReport: QueueReport = {
      id: `report-${Date.now()}`,
      place_id: reportData.place_id,
      place_name: place.name,
      category: place.category,
      city: place.city,
      state: place.state,
      user_id: this.userProfile.id,
      user_name: reportData.is_anonymous
        ? "Anonymous Citizen"
        : this.userProfile.name,
      is_anonymous: !!reportData.is_anonymous,
      wait_time: reportData.wait_time,
      wait_range: reportData.wait_range,
      queue_level,
      queue_size: reportData.queue_size,
      service_type: reportData.service_type || "General",
      photo_url: reportData.photo_url,
      reported_at: new Date().toISOString(),
      confidence: 100,
      confirmations_count: 1,
      rejections_count: 0,
      status: "verified",
    };

    // Update Place statistics dynamically & accurately
    place.current_wait = reportData.wait_time;
    place.queue_level = queue_level;
    place.last_reported_at = newReport.reported_at;
    place.recent_reports_count += 1;
    place.today_stats.reports += 1;

    // Recalculate average wait time
    const prevTotalWait =
      (place.today_stats.reports - 1) * place.today_stats.avg_wait;
    place.today_stats.avg_wait = Math.round(
      (prevTotalWait + reportData.wait_time) / place.today_stats.reports,
    );

    place.today_stats.min_wait = Math.min(
      place.today_stats.min_wait,
      reportData.wait_time,
    );
    place.today_stats.max_wait = Math.max(
      place.today_stats.max_wait,
      reportData.wait_time,
    );
    place.should_go_now = calculateGoAdvisory(
      reportData.wait_time,
      place.average_wait,
    );

    this.reports.unshift(newReport);

    // Update user profile stats
    this.userProfile.reports_submitted += 1;
    this.userProfile.contribution_score += 15;

    // Save state
    this.saveToStorage(STORAGE_KEYS.REPORTS, this.reports);
    this.saveToStorage(STORAGE_KEYS.PLACES, this.places);
    this.saveToStorage(STORAGE_KEYS.USER, this.userProfile);
    void this.persistReportToSupabase(newReport);
    void this.persistPlaceToSupabase(place);

    this.notify();
    return newReport;
  }

  public verifyReport(
    reportId: string,
    isConfirm: boolean,
  ): QueueReport | undefined {
    const report = this.reports.find((r) => r.id === reportId);
    if (!report) return undefined;

    if (isConfirm) {
      report.confirmations_count += 1;
      report.confidence = Math.min(100, report.confidence + 3);
      report.user_vote = "yes";
      this.userProfile.reports_confirmed += 1;
      this.userProfile.contribution_score += 5;
    } else {
      report.rejections_count += 1;
      report.confidence = Math.max(10, report.confidence - 12);
      report.user_vote = "no";
    }

    // Sync Place Confidence
    const place = this.getPlaceById(report.place_id);
    if (place) {
      place.today_stats.confirmations += 1;
      const placeReports = this.getReportsForPlace(place.id);
      if (placeReports.length > 0) {
        const totalConf = placeReports.reduce(
          (acc, r) => acc + r.confidence,
          0,
        );
        place.confidence_score = Math.round(totalConf / placeReports.length);
      }
      this.saveToStorage(STORAGE_KEYS.PLACES, this.places);
    }

    this.saveToStorage(STORAGE_KEYS.REPORTS, this.reports);
    this.saveToStorage(STORAGE_KEYS.USER, this.userProfile);
    if (place) {
      void this.persistPlaceToSupabase(place);
    }
    void this.persistReportToSupabase(report);
    this.notify();
    return report;
  }

  // --- CITIES & STATES ---
  public getCities(): CityStats[] {
    return [...this.cities];
  }

  public getStates(): StateStats[] {
    return [...this.states];
  }

  // --- USER PROFILE & SAVED PLACES ---
  public getUserProfile(): UserProfile {
    return { ...this.userProfile };
  }

  public getSavedPlaces(): SavedPlace[] {
    return [...this.savedPlaces];
  }

  public isSavedPlace(placeId: string): boolean {
    return this.savedPlaces.some((sp) => sp.place_id === placeId);
  }

  public toggleSavedPlace(
    placeId: string,
    label: SavedPlace["label"] = "Custom",
  ): boolean {
    const index = this.savedPlaces.findIndex((sp) => sp.place_id === placeId);
    if (index >= 0) {
      this.savedPlaces.splice(index, 1);
      this.saveToStorage(STORAGE_KEYS.SAVED_PLACES, this.savedPlaces);
      this.notify();
      return false;
    } else {
      const savedPlace: SavedPlace = {
        id: `sp-${Date.now()}`,
        place_id: placeId,
        label,
        added_at: new Date().toISOString(),
      };
      this.savedPlaces.push(savedPlace);
      this.saveToStorage(STORAGE_KEYS.SAVED_PLACES, this.savedPlaces);
      this.notify();
      return true;
    }
  }

  // --- MODERATION / ADMIN ---
  public removeReport(reportId: string) {
    this.reports = this.reports.filter((r) => r.id !== reportId);
    this.saveToStorage(STORAGE_KEYS.REPORTS, this.reports);
    if (isSupabaseConfigured && supabase) {
      void supabase.from("queue_reports").delete().eq("id", reportId);
    }
    this.notify();
  }

  public flagReport(reportId: string) {
    const report = this.reports.find((r) => r.id === reportId);
    if (report) {
      report.status = "flagged";
      this.saveToStorage(STORAGE_KEYS.REPORTS, this.reports);
      if (isSupabaseConfigured && supabase) {
        void supabase
          .from("queue_reports")
          .update({ status: "flagged" })
          .eq("id", reportId);
      }
      this.notify();
    }
  }
}

export const dataService = new DataService();
