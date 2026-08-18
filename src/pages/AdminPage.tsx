import React, { useState } from 'react';
import { QueueReport } from '../types';
import { dataService } from '../services/dataService';
import { ShieldCheck, AlertOctagon, CheckCircle2, Trash2, Flag, UserX, Search } from 'lucide-react';

export const AdminPage: React.FC = () => {
  const [reports, setReports] = useState<QueueReport[]>(dataService.getReports());
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const handleAction = (reportId: string, action: 'verify' | 'flag' | 'remove') => {
    if (action === 'remove') {
      dataService.removeReport(reportId);
    } else if (action === 'flag') {
      dataService.flagReport(reportId);
    }
    setReports(dataService.getReports());
  };

  const filteredReports = reports.filter((r) => {
    if (filterStatus === 'all') return true;
    return r.status === filterStatus;
  });

  return (
    <div className="space-y-6 pb-20 max-w-6xl mx-auto">
      {/* Header */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-orange-500" />
            <h1 className="text-2xl font-black">LineDekho Moderation & Trust Center</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Community integrity tools: Review crowd reports, flag spam/false claims, and ensure data credibility.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-800 p-1.5 rounded-2xl text-xs font-bold">
          {['all', 'verified', 'flagged'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-xl capitalize transition-colors ${
                filterStatus === st ? 'bg-orange-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Moderation Queue List */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-xs">
        <h2 className="font-extrabold text-lg text-slate-900">Recent Crowdsourced Reports ({filteredReports.length})</h2>

        <div className="space-y-3">
          {filteredReports.map((report) => (
            <div key={report.id} className="p-4 border border-slate-200 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-50/60">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-black text-slate-900 text-sm">{report.place_name} ({report.city})</span>
                  <span className="text-xs font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-md">
                    ~{report.wait_time} min
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                    report.status === 'flagged' ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    {report.status}
                  </span>
                </div>

                <div className="text-xs text-slate-500 mt-1">
                  Reporter: <strong>{report.user_name}</strong> • Purpose: {report.service_type} • Confidence: {report.confidence}% ({report.confirmations_count} votes)
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleAction(report.id, 'flag')}
                  className="px-3 py-1.5 bg-amber-100 text-amber-800 hover:bg-amber-200 text-xs font-bold rounded-xl flex items-center gap-1"
                >
                  <Flag className="w-3.5 h-3.5" />
                  <span>Flag</span>
                </button>

                <button
                  onClick={() => handleAction(report.id, 'remove')}
                  className="px-3 py-1.5 bg-rose-100 text-rose-800 hover:bg-rose-200 text-xs font-bold rounded-xl flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
