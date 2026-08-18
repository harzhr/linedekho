import React, { useState } from 'react';
import { Place, QueueReport } from '../types';
import { QueueBadge, FreshnessBadge } from '../components/QueueBadge';
import { VerificationBar } from '../components/VerificationBar';
import { QueueChart } from '../components/QueueChart';
import { getGoAdvisoryDetails, formatTimeAgo } from '../services/queueEngine';
import { CATEGORIES } from '../data/mockData';
import { MapPin, Share2, Bookmark, BookmarkCheck, ShieldCheck, AlertTriangle, Clock, ArrowLeft, Plus, Check, Copy } from 'lucide-react';
import { dataService } from '../services/dataService';

interface PlaceDetailPageProps {
  place: Place;
  onBack: () => void;
  onReportDifferent: () => void;
}

export const PlaceDetailPage: React.FC<PlaceDetailPageProps> = ({
  place,
  onBack,
  onReportDifferent,
}) => {
  const [isSaved, setIsSaved] = useState(dataService.isSavedPlace(place.id));
  const [showShareModal, setShowShareModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const categoryInfo = CATEGORIES.find((c) => c.id === place.category) || CATEGORIES[CATEGORIES.length - 1];
  const advisoryDetails = getGoAdvisoryDetails(place.should_go_now);
  const reports = dataService.getReportsForPlace(place.id);

  const handleToggleSave = () => {
    const newState = dataService.toggleSavedPlace(place.id);
    setIsSaved(newState);
  };

  const shareUrl = `${window.location.origin}/place/${place.id}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-700 hover:text-slate-900 bg-white border border-slate-200 px-3 py-2 rounded-xl transition-colors shadow-2xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Queues</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={handleToggleSave}
            className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl border transition-colors ${
              isSaved
                ? 'bg-orange-50 border-orange-300 text-orange-700'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {isSaved ? <BookmarkCheck className="w-4 h-4 text-orange-600 fill-orange-600" /> : <Bookmark className="w-4 h-4" />}
            <span>{isSaved ? 'Saved' : 'Save'}</span>
          </button>

          <button
            onClick={() => setShowShareModal(true)}
            className="inline-flex items-center gap-1.5 text-xs font-bold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 px-3 py-2 rounded-xl transition-colors shadow-2xs"
          >
            <Share2 className="w-4 h-4" />
            <span>Share</span>
          </button>
        </div>
      </div>

      {/* Main Place Header Banner */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-lg space-y-5">
        <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className={`inline-flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full border ${categoryInfo.color}`}>
                <span>{categoryInfo.icon}</span>
                <span>{categoryInfo.name}</span>
              </span>
              {place.is_verified && (
                <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold px-2.5 py-0.5 rounded-full">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Verified Listing</span>
                </span>
              )}
            </div>

            <h1 className="text-3xl sm:text-4xl font-black text-slate-900">{place.name}</h1>
            {place.hindiName && <div className="text-sm font-semibold text-slate-500 mt-0.5">{place.hindiName}</div>}

            <p className="text-xs text-slate-600 flex items-center gap-1 mt-2">
              <MapPin className="w-4 h-4 text-orange-600 shrink-0" />
              <span>{place.address}</span>
            </p>
          </div>

          <div className="text-right shrink-0 bg-slate-50 p-4 rounded-2xl border border-slate-200 w-full sm:w-auto">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Current Wait Time</div>
            <div className="text-4xl font-black text-slate-900 tracking-tight my-1">
              ~{place.current_wait} <span className="text-lg font-bold text-slate-500">min</span>
            </div>
            <QueueBadge level={place.queue_level} size="lg" />
            <div className="mt-2 text-right">
              <FreshnessBadge isoDateString={place.last_reported_at} />
            </div>
          </div>
        </div>

        {/* Sudden Queue Spike Alert Banner */}
        {place.spike_alert?.is_active && (
          <div className="bg-rose-50 border-2 border-rose-200 p-4 rounded-2xl flex items-start gap-3 text-rose-900">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5 animate-bounce" />
            <div>
              <div className="font-extrabold text-sm text-rose-800">⚠️ SUDDEN QUEUE ALERT: Unusually high wait time!</div>
              <div className="text-xs font-medium text-rose-700 mt-0.5">
                Reason: <strong>{place.spike_alert.reason}</strong>. Typical wait here is {place.spike_alert.normal_range}, but current queue is ~{place.spike_alert.current_wait} min.
              </div>
            </div>
          </div>
        )}

        {/* CTAs */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
          <button
            onClick={onReportDifferent}
            className="py-3 bg-orange-600 hover:bg-orange-700 text-white font-extrabold text-xs sm:text-sm rounded-2xl shadow-md shadow-orange-600/20 transition-all flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Report Different</span>
          </button>

          <button
            onClick={() => {
              if (reports.length > 0) {
                dataService.verifyReport(reports[0].id, true);
                alert('Thank you for confirming current queue accuracy!');
              }
            }}
            className="py-3 bg-emerald-50 border border-emerald-300 text-emerald-800 hover:bg-emerald-100 font-extrabold text-xs sm:text-sm rounded-2xl transition-colors flex items-center justify-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            <span>Confirm (~{place.current_wait}m)</span>
          </button>

          <button
            onClick={() => setShowShareModal(true)}
            className="col-span-2 sm:col-span-1 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm rounded-2xl transition-colors flex items-center justify-center gap-1.5"
          >
            <Share2 className="w-4 h-4" />
            <span>Share Page</span>
          </button>
        </div>
      </div>

      {/* "SHOULD I GO NOW?" ADVISORY SECTION */}
      <div className={`p-5 rounded-3xl border-2 ${advisoryDetails.color} space-y-2 shadow-xs`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className={`text-xs font-black px-3 py-1 rounded-full ${advisoryDetails.badgeColor}`}>
              {advisoryDetails.badge}
            </span>
            <h3 className="font-black text-lg">{advisoryDetails.title}</h3>
          </div>
          <span className="text-xs font-bold text-slate-500">Data-driven Advisory</span>
        </div>

        <p className="text-xs font-semibold opacity-90">{advisoryDetails.description}</p>

        <div className="pt-2 border-t border-slate-200/60 text-xs font-bold flex items-center justify-between">
          <span>Best time to visit today: <strong>Early morning (7 AM - 9 AM) or Late Evening</strong></span>
          <span>Historical Avg: ~{place.average_wait} min</span>
        </div>
      </div>

      {/* TODAY'S STATISTICS GRID */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: 'Average Wait', val: `~${place.today_stats.avg_wait} min` },
          { label: 'Min Wait Today', val: `~${place.today_stats.min_wait} min` },
          { label: 'Max Wait Today', val: `~${place.today_stats.max_wait} min` },
          { label: 'Total Reports', val: `${place.today_stats.reports} reports` },
          { label: 'Confirmations', val: `${place.today_stats.confirmations} votes` },
        ].map((item, idx) => (
          <div key={idx} className="bg-white p-3.5 rounded-2xl border border-slate-200 text-center shadow-2xs">
            <div className="text-[11px] font-semibold text-slate-500">{item.label}</div>
            <div className="text-base font-extrabold text-slate-900 mt-0.5">{item.val}</div>
          </div>
        ))}
      </div>

      {/* HISTORICAL WAIT TIME CHART */}
      <QueueChart busyHours={place.busy_hours} />

      {/* RECENT COMMUNITY REPORTS FEED */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-lg text-slate-900">Recent Community Reports</h3>
            <p className="text-xs text-slate-500">Live crowdsourced entries from citizens standing in line</p>
          </div>
          <span className="text-xs font-bold text-slate-500">{reports.length} reports logged</span>
        </div>

        <div className="space-y-3">
          {reports.map((report) => (
            <div key={report.id} className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-slate-900 text-base">~{report.wait_time} min wait</span>
                    <QueueBadge level={report.queue_level} size="sm" />
                    <span className="text-xs font-semibold text-slate-600 bg-slate-200/70 px-2 py-0.5 rounded-md">
                      {report.service_type}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 flex items-center gap-2 mt-1">
                    <span>Reported by <strong>{report.user_name}</strong></span>
                    <span>•</span>
                    <span>{formatTimeAgo(report.reported_at)}</span>
                  </div>
                </div>
              </div>

              {/* Inline Community Verification Control */}
              <VerificationBar
                reportId={report.id}
                confidenceScore={report.confidence}
                confirmationsCount={report.confirmations_count}
                initialVote={report.user_vote}
              />
            </div>
          ))}
        </div>
      </div>

      {/* SHARE MODAL */}
      {showShareModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-lg text-slate-900">Share Public Queue Link</h3>
              <button onClick={() => setShowShareModal(false)} className="text-slate-400 hover:text-slate-600">
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Share live queue data for <strong>{place.name}</strong> on WhatsApp or social media.
            </p>

            <div className="flex items-center gap-2 bg-slate-50 p-2 border border-slate-200 rounded-xl text-xs">
              <input type="text" readOnly value={shareUrl} className="flex-1 bg-transparent border-none focus:outline-none font-mono text-slate-700" />
              <button
                onClick={handleCopyLink}
                className="px-3 py-1.5 bg-orange-600 text-white font-bold rounded-lg hover:bg-orange-700 flex items-center gap-1"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedLink ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <div className="pt-2 text-center text-xs text-slate-500">
              Title preview: "Kashi Vishwanath Temple Queue Status — LineDekho"
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
