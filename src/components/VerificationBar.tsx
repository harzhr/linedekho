import React, { useState } from 'react';
import { Check, X, ShieldCheck } from 'lucide-react';
import { dataService } from '../services/dataService';

interface VerificationBarProps {
  reportId: string;
  confidenceScore: number;
  confirmationsCount: number;
  initialVote?: 'yes' | 'no';
  onVerified?: () => void;
}

export const VerificationBar: React.FC<VerificationBarProps> = ({
  reportId,
  confidenceScore,
  confirmationsCount,
  initialVote,
  onVerified,
}) => {
  const [voted, setVoted] = useState<'yes' | 'no' | undefined>(initialVote);
  const [confirmCount, setConfirmCount] = useState(confirmationsCount);
  const [score, setScore] = useState(confidenceScore);

  const handleVote = (isConfirm: boolean) => {
    const updated = dataService.verifyReport(reportId, isConfirm);
    if (updated) {
      setVoted(isConfirm ? 'yes' : 'no');
      setConfirmCount(updated.confirmations_count);
      setScore(updated.confidence);
      if (onVerified) onVerified();
    }
  };

  return (
    <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm">
      <div className="flex items-center gap-2">
        <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
        <span className="font-semibold text-slate-800">Is the queue still like this?</span>
        <span className="bg-emerald-100 text-emerald-800 text-xs px-2 py-0.5 rounded-full font-bold">
          {score}% community confirmed ({confirmCount} votes)
        </span>
      </div>

      <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
        <button
          onClick={() => handleVote(true)}
          disabled={voted !== undefined}
          className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg font-semibold transition-all ${
            voted === 'yes'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white border border-slate-300 text-slate-700 hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-700'
          } ${voted !== undefined && voted !== 'yes' ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <Check className="w-3.5 h-3.5" />
          <span>Yes, same</span>
        </button>

        <button
          onClick={() => handleVote(false)}
          disabled={voted !== undefined}
          className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg font-semibold transition-all ${
            voted === 'no'
              ? 'bg-rose-600 text-white shadow-xs'
              : 'bg-white border border-slate-300 text-slate-700 hover:bg-rose-50 hover:border-rose-300 hover:text-rose-700'
          } ${voted !== undefined && voted !== 'no' ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <X className="w-3.5 h-3.5" />
          <span>No, different</span>
        </button>
      </div>
    </div>
  );
};
