import { Calendar, Award, DollarSign, Download, Trash2, Eye } from 'lucide-react';

export interface HistoryItem {
  id: string;
  timestamp: string;
  type: 'placement' | 'salary';
  input: any;
  result: any;
}

interface PredictionHistoryProps {
  history: HistoryItem[];
  onClear: () => void;
  onSelect: (item: HistoryItem) => void;
  onDownloadPdf: (item: HistoryItem) => void;
}

export default function PredictionHistory({
  history,
  onClear,
  onSelect,
  onDownloadPdf
}: PredictionHistoryProps) {
  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-slate-200 dark:border-slate-800/80 rounded-2xl bg-white/40 dark:bg-slate-900/10 text-center">
        <span className="text-slate-400 dark:text-slate-600 text-sm">No predictions run in this session.</span>
        <span className="text-slate-300 dark:text-slate-700 text-2xs mt-1">Predictions will appear here as you run them.</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold font-outfit uppercase tracking-wider text-slate-800 dark:text-slate-200">
          Session History ({history.length})
        </h3>
        <button
          onClick={onClear}
          className="flex items-center gap-1 text-2xs text-rose-500 hover:text-rose-600 font-semibold uppercase tracking-wider transition-colors cursor-pointer"
        >
          <Trash2 className="h-3 w-3" />
          Clear
        </button>
      </div>

      <div className="flex flex-col gap-2 max-h-[380px] overflow-y-auto pr-1">
        {history.map((item) => {
          const isPlacement = item.type === 'placement';
          return (
            <div
              key={item.id}
              className="flex items-center justify-between p-3.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-150 dark:border-slate-800/60 shadow-sm hover:scale-[1.01] hover:border-brand-200 dark:hover:border-brand-900 transition-all duration-300 group"
            >
              <div className="flex items-start gap-3">
                <div
                  className={`p-2 rounded-lg text-white ${
                    isPlacement
                      ? 'bg-gradient-to-tr from-brand-600 to-brand-500'
                      : 'bg-gradient-to-tr from-accent-600 to-accent-500'
                  }`}
                >
                  {isPlacement ? <Award className="h-4 w-4" /> : <DollarSign className="h-4 w-4" />}
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      {isPlacement ? 'Placement Pred' : 'Salary Package Pred'}
                    </span>
                    <span className="text-4xs text-slate-400 dark:text-slate-500 flex items-center gap-0.5 font-medium">
                      <Calendar className="h-2.5 w-2.5" />
                      {item.timestamp}
                    </span>
                  </div>
                  <div className="text-2xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {isPlacement ? (
                      <span>
                        Result: <strong className="text-slate-700 dark:text-slate-350">{item.result.prediction}</strong>{' '}
                        ({(item.result.confidence * 100).toFixed(0)}%) at {item.result.predicted_salary.toFixed(1)} LPA
                      </span>
                    ) : (
                      <span>
                        Predicted Package:{' '}
                        <strong className="text-slate-700 dark:text-slate-350">
                          {item.result.predicted_salary.toFixed(1)} LPA
                        </strong>
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-1 opacity-80 md:opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <button
                  onClick={() => onSelect(item)}
                  className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 hover:text-brand-500 transition-colors cursor-pointer"
                  title="View Inputs"
                >
                  <Eye className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => onDownloadPdf(item)}
                  className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 hover:text-accent-500 transition-colors cursor-pointer"
                  title="Download Report"
                >
                  <Download className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
