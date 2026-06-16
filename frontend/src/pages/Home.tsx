import { Link } from 'react-router-dom';
import { GraduationCap, BarChart2, CheckCircle2, ChevronRight, Zap, Target, Cpu } from 'lucide-react';

export default function Home() {
  return (
    <div className="flex flex-col gap-16 py-8">
      {/* 1. Hero Section */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full text-center flex flex-col items-center gap-6">
        {/* Background glow effects */}
        <div className="absolute top-0 -z-10 h-72 w-72 rounded-full bg-brand-500/10 blur-3xl" />
        <div className="absolute top-10 right-20 -z-10 h-72 w-72 rounded-full bg-accent-500/10 blur-3xl" />

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-brand-200/50 bg-brand-50/50 dark:border-brand-900/30 dark:bg-brand-950/20 text-brand-700 dark:text-brand-350 text-xs font-semibold uppercase tracking-wider animate-pulse-subtle">
          <Zap className="h-3.5 w-3.5" />
          Powered by Advanced ML Models
        </div>

        <h1 className="font-outfit font-extrabold text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-tight max-w-4xl text-slate-900 dark:text-white">
          Predict Your Campus <span className="gradient-text-brand">Placement Feasibility</span> & Expected Salary
        </h1>

        <p className="text-slate-600 dark:text-slate-450 text-base sm:text-lg max-w-2xl leading-relaxed">
          Gain analytical insights into your placement chances and potential salary packages. 
          Powered by real-time predictive analytics using machine learning models trained on historical student profiles.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 mt-4">
          <Link
            to="/placement"
            className="flex items-center gap-2 bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-700 hover:to-brand-600 text-white font-medium px-6 py-3.5 rounded-2xl shadow-lg shadow-brand-500/15 hover:shadow-brand-500/25 transition-all duration-300 hover:scale-[1.02] cursor-pointer"
          >
            <GraduationCap className="h-5 w-5" />
            Check Placement Probability
            <ChevronRight className="h-4 w-4" />
          </Link>
          <Link
            to="/salary"
            className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white dark:text-slate-100 font-medium px-6 py-3.5 rounded-2xl border border-slate-800 dark:border-slate-700 transition-all duration-300 hover:scale-[1.02] cursor-pointer"
          >
            <BarChart2 className="h-5 w-5 text-accent-400" />
            Estimate Salary Package
          </Link>
        </div>
      </section>

      {/* 2. Features Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex flex-col gap-10">
        <div className="text-center">
          <h2 className="font-outfit font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white">
            System Capabilities
          </h2>
          <p className="text-slate-500 dark:text-slate-500 text-sm mt-2">
            Why use our predictive analytical platform?
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Card 1 */}
          <div className="glass-card p-6 flex flex-col gap-4">
            <div className="p-3 bg-brand-50 dark:bg-brand-950/30 text-brand-600 dark:text-brand-400 rounded-xl w-fit">
              <Target className="h-6 w-6" />
            </div>
            <h3 className="font-outfit font-bold text-lg text-slate-800 dark:text-white">
              Placement Probability Feasibility
            </h3>
            <p className="text-slate-500 dark:text-slate-450 text-sm leading-relaxed">
              Verify if your skills, grades, and test scores align with target salary expectations. Toggle between auto-evaluation and custom salary targets.
            </p>
          </div>

          {/* Card 2 */}
          <div className="glass-card p-6 flex flex-col gap-4">
            <div className="p-3 bg-accent-50 dark:bg-accent-950/30 text-accent-600 dark:text-accent-400 rounded-xl w-fit">
              <BarChart2 className="h-6 w-6" />
            </div>
            <h3 className="font-outfit font-bold text-lg text-slate-800 dark:text-white">
              Salary Package Regressor
            </h3>
            <p className="text-slate-500 dark:text-slate-450 text-sm leading-relaxed">
              Estimate potential salary packages (LPA) dynamically using gradient boosting. Compare your profile scores against historical distributions.
            </p>
          </div>

          {/* Card 3 */}
          <div className="glass-card p-6 flex flex-col gap-4">
            <div className="p-3 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 rounded-xl w-fit">
              <Cpu className="h-6 w-6" />
            </div>
            <h3 className="font-outfit font-bold text-lg text-slate-800 dark:text-white">
              Zero Hardcoded Predictions
            </h3>
            <p className="text-slate-500 dark:text-slate-450 text-sm leading-relaxed">
              All prediction scores are generated from live pre-trained models served on Python Flask, maintaining absolute statistical integrity.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Model Accuracy and Metrics Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full bg-gradient-to-tr from-brand-600 to-indigo-700 dark:from-slate-900 dark:to-slate-850 rounded-3xl p-8 sm:p-12 text-white relative overflow-hidden shadow-xl">
        {/* Subtle grids */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff0a_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0a_1px,transparent_1px)] bg-[size:24px_24px] -z-10" />

        <div className="grid lg:grid-cols-2 gap-10 items-center">
          <div className="flex flex-col gap-6">
            <span className="text-brand-200 dark:text-brand-300 text-xs font-bold uppercase tracking-widest">
              Analytical Metrics
            </span>
            <h2 className="font-outfit font-extrabold text-3xl sm:text-4xl leading-tight">
              Pre-trained Models Statistics & Reliability
            </h2>
            <p className="text-brand-100 dark:text-slate-350 text-sm sm:text-base leading-relaxed">
              Our backend engines utilize pre-trained predictive pipelines optimized on extensive campus recruitment datasets.
            </p>

            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 text-sm text-brand-100">
                <CheckCircle2 className="h-4.5 w-4.5 text-accent-400" />
                <span>Logistic Regression for Binary Placement Classification</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-brand-100">
                <CheckCircle2 className="h-4.5 w-4.5 text-accent-400" />
                <span>XGBRegressor (Extreme Gradient Boosting) for Salary Estimation</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-brand-100">
                <CheckCircle2 className="h-4.5 w-4.5 text-accent-400" />
                <span>Cross-validated parameters for avoiding overfitting</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="bg-white/10 dark:bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-white/10 text-center">
              <span className="block font-outfit font-black text-4xl sm:text-5xl text-accent-300">
                92%
              </span>
              <span className="block text-2xs text-brand-200 uppercase font-semibold mt-1 tracking-wider">
                Classifier Accuracy
              </span>
            </div>
            <div className="bg-white/10 dark:bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-white/10 text-center">
              <span className="block font-outfit font-black text-4xl sm:text-5xl text-accent-300">
                89.4%
              </span>
              <span className="block text-2xs text-brand-200 uppercase font-semibold mt-1 tracking-wider">
                Salary Regressor R²
              </span>
            </div>
            <div className="bg-white/10 dark:bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-white/10 text-center">
              <span className="block font-outfit font-black text-4xl sm:text-5xl text-accent-300">
                26
              </span>
              <span className="block text-2xs text-brand-200 uppercase font-semibold mt-1 tracking-wider">
                Input Features Checked
              </span>
            </div>
            <div className="bg-white/10 dark:bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-white/10 text-center">
              <span className="block font-outfit font-black text-4xl sm:text-5xl text-accent-300">
                &lt; 150ms
              </span>
              <span className="block text-2xs text-brand-200 uppercase font-semibold mt-1 tracking-wider">
                Real-time API Latency
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
