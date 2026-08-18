import React from 'react';
import { ShieldCheck, Clock, Eye, AlertCircle, Info, Lock } from 'lucide-react';

export const MethodologyPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      {/* Header */}
      <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-xs space-y-4">
        <div className="inline-flex items-center gap-2 bg-orange-100 text-orange-800 text-xs font-extrabold px-3.5 py-1.5 rounded-full">
          <ShieldCheck className="w-4 h-4 text-orange-600" />
          <span>Transparency & Methodology</span>
        </div>

        <h1 className="text-4xl font-black text-slate-900">How LineDekho Works</h1>
        <p className="text-base text-slate-600">
          LineDekho is an open crowdsourced queue platform designed to save millions of hours spent standing in lines across India.
        </p>
      </div>

      {/* IMPORTANT DISCLAIMER (Prompt Section 37) */}
      <div className="bg-amber-50 border-2 border-amber-300 p-6 rounded-3xl space-y-2 text-amber-900 shadow-xs">
        <div className="flex items-center gap-2 font-black text-base text-amber-800">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
          <span>IMPORTANT PRODUCT DISCLAIMER</span>
        </div>
        <p className="text-xs font-semibold text-amber-800 leading-relaxed">
          LineDekho is NOT an official government service. LineDekho is a community-powered public utility platform. Queue information is based strictly on real-time crowdsourced citizen reports and historical statistical models and may not always reflect exact official waiting times.
        </p>
      </div>

      {/* Core Methodology Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-3">
          <div className="w-10 h-10 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center font-bold">
            ⚡
          </div>
          <h3 className="font-extrabold text-lg text-slate-900">Sub-10-Second Reporting</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Citizens standing in queue submit waiting time estimates in 3 simple taps without compulsory login friction.
          </p>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="font-extrabold text-lg text-slate-900">Peer Verification & Scoring</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Independent citizens nearby confirm ("Yes, same" / "No, different") to dynamically adjust the confidence percentage score.
          </p>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
            <Clock className="w-5 h-5" />
          </div>
          <h3 className="font-extrabold text-lg text-slate-900">Automatic Freshness Decay</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Queue status automatically transitions from Fresh (0–15m) to Aging (15–45m) to Stale (45m+) ensuring outdated information is never displayed as current.
          </p>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-3">
          <div className="w-10 h-10 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center font-bold">
            <Lock className="w-5 h-5" />
          </div>
          <h3 className="font-extrabold text-lg text-slate-900">Privacy Protection</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Personal identity and exact user GPS coordinates are never publicly broadcasted or published.
          </p>
        </div>
      </div>
    </div>
  );
};
