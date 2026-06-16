import { Briefcase } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200/50 dark:border-slate-800/30 bg-white/40 dark:bg-slate-950/20 py-8 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-gradient-to-tr from-brand-600 to-accent-500 rounded-lg text-white">
            <Briefcase className="h-4 w-4" />
          </div>
          <span className="font-outfit font-bold text-sm tracking-tight text-slate-800 dark:text-slate-200">
            Antigravity<span className="text-brand-500">ML</span>
          </span>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-500">
          &copy; {new Date().getFullYear()} AntigravityML Placement System. All rights reserved.
        </p>
        <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-500">
          <span>Model Engine v1.0</span>
          <span className="h-3 w-px bg-slate-200 dark:bg-slate-800"></span>
          <span>Powered by XGBoost & Scikit-Learn</span>
        </div>
      </div>
    </footer>
  );
}
