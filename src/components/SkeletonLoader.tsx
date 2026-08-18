import React from 'react';

export const CardSkeleton: React.FC = () => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-5 space-y-4 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="w-24 h-5 bg-slate-200 rounded-full" />
        <div className="w-16 h-4 bg-slate-100 rounded-md" />
      </div>

      <div className="space-y-2">
        <div className="w-3/4 h-6 bg-slate-200 rounded-lg" />
        <div className="w-1/2 h-3.5 bg-slate-100 rounded-md" />
      </div>

      <div className="bg-slate-100/70 h-16 rounded-xl p-3 flex items-center justify-between">
        <div className="space-y-1">
          <div className="w-20 h-3 bg-slate-200 rounded-md" />
          <div className="w-16 h-6 bg-slate-300 rounded-lg" />
        </div>
        <div className="w-24 h-7 bg-slate-200 rounded-full" />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="h-7 bg-slate-100 rounded-lg" />
        <div className="h-7 bg-slate-100 rounded-lg" />
      </div>

      <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
        <div className="w-28 h-4 bg-slate-200 rounded-md" />
        <div className="w-20 h-7 bg-slate-200 rounded-lg" />
      </div>
    </div>
  );
};

export const PageSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 animate-pulse py-6">
      <div className="w-full h-48 bg-slate-200/70 rounded-3xl" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
    </div>
  );
};
