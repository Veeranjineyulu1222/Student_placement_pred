import { Cpu } from 'lucide-react';

export default function AboutModel() {
  const featuresList = [
    { name: 'cgpa', type: 'Float', range: '0.0 - 10.0', desc: 'Cumulative Grade Point Average representing overall academic performance.' },
    { name: 'college_tier', type: 'Integer', range: '1, 2, 3', desc: 'Represents the ranking class of the college. Tier 1 is highest.' },
    { name: 'python_skill', type: 'Binary', range: '0 or 1', desc: 'Flag indicating python programming proficiency.' },
    { name: 'dsa_skill', type: 'Binary', range: '0 or 1', desc: 'Flag indicating data structures and algorithms capability.' },
    { name: 'ml_skill', type: 'Binary', range: '0 or 1', desc: 'Flag indicating machine learning library expertise.' },
    { name: 'web_dev_skill', type: 'Binary', range: '0 or 1', desc: 'Flag indicating fullstack/frontend web development knowledge.' },
    { name: 'coding_score', type: 'Float', range: '0.0 - 100.0', desc: 'Percentage score attained in quantitative coding test rounds.' },
    { name: 'communication_score', type: 'Float', range: '0.0 - 10.0', desc: 'Subjective rating score of candidate verbal & presentation skills.' },
    { name: 'aptitude_score', type: 'Float', range: '0.0 - 100.0', desc: 'Logical, quantitative, and reasoning test score percentage.' },
    { name: 'internships', type: 'Integer', range: '0 - 5', desc: 'Number of industrial internship placements completed.' },
    { name: 'projects', type: 'Integer', range: '0 - 10', desc: 'Number of major academic/portfolio engineering projects completed.' },
    { name: 'backlogs', type: 'Integer', range: '0 - 5', desc: 'Count of current active backlogs/uncleared papers.' },
    { name: 'resume_score', type: 'Float', range: '0.0 - 100.0', desc: 'CV scanning assessment score based on formatting and skills.' },
    { name: 'skill_score', type: 'Float', range: '0.0 - 4.0', desc: 'Sum total of core programming skill flags (python + dsa + ml + web_dev).' },
    { name: 'salary_lpa', type: 'Float', range: '0.0 - 140.0', desc: 'Placement Salary in Lakhs Per Annum. Used as predictor in placement model.' },
    { name: 'placed', type: 'Binary', range: '0 or 1', desc: 'Placement success flag. Used as predictor in salary model.' },
    { name: 'branch_*', type: 'One-hot', range: '0 or 1', desc: 'Academic specialization branch. Encompasses branch_Civil, branch_ECE, branch_EEE, branch_IT, branch_Mechanical, and branch_CS.' },
    { name: 'company_type_*', type: 'One-hot', range: '0 or 1', desc: 'Recruiting company business model. Encompasses company_type_Mid-size, company_type_Startup, company_type_Top Tech, and company_type_Service-based.' },
    { name: 'job_role_*', type: 'One-hot', range: '0 or 1', desc: 'Designated role profile. Encompasses job_role_Data Scientist, job_role_Software Engineer, job_role_Web Developer, and job_role_Other.' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-12">
      {/* Page Header */}
      <div>
        <h1 className="font-outfit font-extrabold text-3xl text-slate-900 dark:text-white flex items-center gap-3">
          <Cpu className="h-8 w-8 text-brand-500" />
          About Predictive Models
        </h1>
        <p className="text-slate-500 dark:text-slate-450 text-sm mt-1">
          Explore the algorithmic architecture, feature variables, and workflow of our decision support engines.
        </p>
      </div>

      {/* 1. Model Descriptions Grid */}
      <section className="grid md:grid-cols-2 gap-8">
        {/* Placement Model Card */}
        <div className="glass-card p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="font-outfit font-black text-sm uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Model A: Classification Engine
            </h3>
            <span className="bg-brand-50 dark:bg-brand-950/45 text-brand-700 dark:text-brand-300 text-3xs font-bold uppercase tracking-widest px-2.5 py-1 rounded-md border border-brand-200/50 dark:border-brand-900/30">
              Logistic Regression
            </span>
          </div>

          <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
            The placement feasibility model uses a classical <strong>Logistic Regression</strong> classifier. It performs binary classification, mapping inputs to the probability of belonging to class <code>1</code> (Placed) or class <code>0</code> (Not Placed).
          </p>

          <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800/40 text-xs font-mono text-slate-700 dark:text-slate-300">
            <span className="block text-slate-400 dark:text-slate-500 font-bold uppercase text-4xs tracking-widest mb-1.5">Mathematical Formula</span>
            <span>P(y=1|X) = 1 / (1 + exp(-(&beta;₀ + &sum; &beta;ᵢxᵢ)))</span>
          </div>

          <p className="text-slate-500 dark:text-slate-450 text-2xs leading-normal">
            <strong>Key Characteristic:</strong> The model assigns a large positive coefficient (<code>+0.6148</code>) to the <code>salary_lpa</code> feature. This represents a strong data leakage relationship where placement status is highly conditional on expected salary scales.
          </p>
        </div>

        {/* Salary Model Card */}
        <div className="glass-card p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="font-outfit font-black text-sm uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Model B: Regression Engine
            </h3>
            <span className="bg-accent-50 dark:bg-accent-950/45 text-accent-700 dark:text-accent-300 text-3xs font-bold uppercase tracking-widest px-2.5 py-1 rounded-md border border-accent-200/50 dark:border-accent-900/30">
              XGBRegressor
            </span>
          </div>

          <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
            The salary prediction engine is built on <strong>Extreme Gradient Boosting (XGBoost)</strong>. XGBoost builds an ensemble of shallow decision trees sequentially, with each tree learning to correct the residuals of previous trees.
          </p>

          <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800/40 text-xs font-mono text-slate-700 dark:text-slate-300">
            <span className="block text-slate-400 dark:text-slate-500 font-bold uppercase text-4xs tracking-widest mb-1.5">Model Architecture</span>
            <span>y_pred = &sum; f_k(X_i) where f_k &isin; Tree Ensemble space</span>
          </div>

          <p className="text-slate-500 dark:text-slate-450 text-2xs leading-normal">
            <strong>Key Characteristic:</strong> The <code>placed</code> flag has a dominant feature importance (<code>83.15%</code>). Under <code>placed=0.0</code>, the predicted salary is very low (mean 4.8 LPA). Under <code>placed=1.0</code>, packages range from 48 LPA to 132 LPA based on skills.
          </p>
        </div>
      </section>

      {/* 2. System Workflow Step-by-Step */}
      <section className="glass-card p-6 sm:p-8 flex flex-col gap-8">
        <div>
          <h2 className="font-outfit font-bold text-xl text-slate-900 dark:text-white">
            System Workflow Architecture
          </h2>
          <p className="text-slate-400 dark:text-slate-500 text-3xs uppercase tracking-wider font-semibold mt-1">
            Dual-model resolution sequence
          </p>
        </div>

        <div className="grid sm:grid-cols-4 gap-6 relative">
          {/* Step 1 */}
          <div className="flex flex-col gap-3">
            <div className="h-10 w-10 bg-brand-500 text-white rounded-xl flex items-center justify-center font-bold text-sm">
              1
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-850 dark:text-slate-200">Profile Input</h4>
              <p className="text-slate-500 dark:text-slate-450 text-3xs leading-relaxed mt-1">
                Student completes forms on the React UI. Data is validated and cast to proper numeric and binary datatypes.
              </p>
            </div>
          </div>

          {/* Step 2 */}
          <div className="flex flex-col gap-3">
            <div className="h-10 w-10 bg-brand-500 text-white rounded-xl flex items-center justify-center font-bold text-sm">
              2
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-850 dark:text-slate-200">API Dispatch</h4>
              <p className="text-slate-500 dark:text-slate-450 text-3xs leading-relaxed mt-1">
                Axios dispatches payload to Flask. Categorical variables are converted to one-hot fields to match the 26 feature matrix.
              </p>
            </div>
          </div>

          {/* Step 3 */}
          <div className="flex flex-col gap-3">
            <div className="h-10 w-10 bg-brand-500 text-white rounded-xl flex items-center justify-center font-bold text-sm">
              3
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-850 dark:text-slate-200">Model Inference</h4>
              <p className="text-slate-500 dark:text-slate-450 text-3xs leading-relaxed mt-1">
                Models are unpickled from disk via joblib. Pandas DataFrames are passed into classifier/regressor functions.
              </p>
            </div>
          </div>

          {/* Step 4 */}
          <div className="flex flex-col gap-3">
            <div className="h-10 w-10 bg-brand-500 text-white rounded-xl flex items-center justify-center font-bold text-sm">
              4
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-850 dark:text-slate-200">Dynamic Response</h4>
              <p className="text-slate-500 dark:text-slate-450 text-3xs leading-relaxed mt-1">
                Predictions are rendered. PDF report generator extracts session parameters to compile portable reports.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Features Reference Table */}
      <section className="glass-card p-6 overflow-hidden">
        <div className="mb-6">
          <h2 className="font-outfit font-bold text-xl text-slate-900 dark:text-white">
            Feature Variables Matrix
          </h2>
          <p className="text-slate-400 dark:text-slate-500 text-3xs uppercase tracking-wider font-semibold mt-1">
            Glossary of the 26 feature fields expected by both models
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-900/60 font-outfit uppercase text-slate-400 dark:text-slate-500 tracking-wider">
                <th className="p-4 font-bold">Feature Name</th>
                <th className="p-4 font-bold">Datatype</th>
                <th className="p-4 font-bold">Value Range</th>
                <th className="p-4 font-bold">Description / Purpose</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-850 text-slate-700 dark:text-slate-300">
              {featuresList.map((feat) => (
                <tr key={feat.name} className="hover:bg-slate-100/30 dark:hover:bg-slate-900/10">
                  <td className="p-4 font-mono font-bold text-brand-600 dark:text-brand-450">{feat.name}</td>
                  <td className="p-4 font-medium">{feat.type}</td>
                  <td className="p-4 font-semibold text-slate-600 dark:text-slate-400">{feat.range}</td>
                  <td className="p-4 text-slate-500 dark:text-slate-450 leading-relaxed">{feat.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
