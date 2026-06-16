import { useState } from 'react';
import { apiService } from '../services/api';
import type { StudentProfile, PlacementResponse } from '../services/api';
import InputField from '../components/InputField';
import PredictionHistory from '../components/PredictionHistory';
import type { HistoryItem } from '../components/PredictionHistory';
import { downloadPredictionReport } from '../utils/pdfGenerator';
import confetti from 'canvas-confetti';
import { GraduationCap, AlertCircle, Sparkles, Loader2, Download, ArrowRight, ShieldCheck } from 'lucide-react';

interface PlacementPredictorProps {
  history: HistoryItem[];
  addHistoryItem: (item: HistoryItem) => void;
  clearHistory: () => void;
}

export default function PlacementPredictor({
  history,
  addHistoryItem,
  clearHistory
}: PlacementPredictorProps) {
  // Default student profile state
  const [profile, setProfile] = useState<StudentProfile>({
    cgpa: 8.0,
    college_tier: 2,
    python_skill: true,
    dsa_skill: true,
    ml_skill: false,
    web_dev_skill: true,
    coding_score: 75.0,
    communication_score: 7.5,
    aptitude_score: 75.0,
    internships: 1,
    projects: 2,
    backlogs: 0,
    resume_score: 80.0,
    branch: 'IT',
    company_type: 'Mid-size',
    job_role: 'Software Engineer',
  });

  // Dual salary mode: 'auto' or 'custom'
  const [salaryMode, setSalaryMode] = useState<'auto' | 'custom'>('auto');
  const [customSalary, setCustomSalary] = useState<number>(15.0);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<PlacementResponse | null>(null);

  // Field change handler
  const handleChange = (name: string, value: any) => {
    setProfile(prev => ({ ...prev, [name]: value }));
    // Clear validation error when editing
    if (validationErrors[name]) {
      setValidationErrors(prev => {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      });
    }
  };

  // Form Validation
  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (profile.cgpa < 0 || profile.cgpa > 10) errors.cgpa = 'CGPA must be between 0 and 10';
    if (profile.coding_score < 0 || profile.coding_score > 100) errors.coding_score = 'Coding score must be between 0 and 100';
    if (profile.communication_score < 0 || profile.communication_score > 10) errors.communication_score = 'Communication score must be between 0 and 10';
    if (profile.aptitude_score < 0 || profile.aptitude_score > 100) errors.aptitude_score = 'Aptitude score must be between 0 and 100';
    if (profile.resume_score < 0 || profile.resume_score > 100) errors.resume_score = 'Resume score must be between 0 and 100';
    if (profile.internships < 0 || profile.internships > 5) errors.internships = 'Internships count must be 0 to 5';
    if (profile.projects < 0 || profile.projects > 10) errors.projects = 'Projects count must be 0 to 10';
    if (profile.backlogs < 0 || profile.backlogs > 5) errors.backlogs = 'Backlogs count must be 0 to 5';
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Run prediction
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      // Build request payload
      const payload: StudentProfile = {
        ...profile,
        target_salary: salaryMode === 'custom' ? customSalary : undefined
      };

      const res = await apiService.predictPlacement(payload);
      setResult(res);

      // Trigger Confetti if Placed
      if (res.prediction === 'Placed') {
        confetti({
          particleCount: 80,
          spread: 60,
          origin: { y: 0.75 },
          colors: ['#8b5cf6', '#10b981', '#3b82f6']
        });
      }

      // Add to Session History
      const historyItem: HistoryItem = {
        id: `pl-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'placement',
        input: payload,
        result: res
      };
      addHistoryItem(historyItem);

    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || 'Failed to fetch prediction from the backend API. Please make sure the Flask server is running.');
    } finally {
      setLoading(false);
    }
  };

  const loadHistoryItem = (item: HistoryItem) => {
    setProfile(item.input);
    if (item.input.target_salary !== undefined) {
      setSalaryMode('custom');
      setCustomSalary(item.input.target_salary);
    } else {
      setSalaryMode('auto');
    }
    setResult(item.result);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-8">
      {/* Page Header */}
      <div>
        <h1 className="font-outfit font-extrabold text-3xl text-slate-900 dark:text-white flex items-center gap-3">
          <GraduationCap className="h-8 w-8 text-brand-500" />
          Placement Feasibility Predictor
        </h1>
        <p className="text-slate-500 dark:text-slate-450 text-sm mt-1">
          Evaluate your placement outcome likelihood under custom target salaries or auto-predicted packages.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Input Form Column (Takes 2 grid columns on large screens) */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="glass-card p-6 sm:p-8">
            <form onSubmit={handleSubmit} className="flex flex-col gap-8">
              {/* Form Grid */}
              <div className="grid sm:grid-cols-2 gap-6">
                
                {/* 1. Academic Details */}
                <div className="flex flex-col gap-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 font-outfit border-b border-slate-100 dark:border-slate-800/40 pb-2">
                    Academic Scores
                  </h3>
                  <InputField
                    label="CGPA (0 - 10)"
                    name="cgpa"
                    type="slider"
                    value={profile.cgpa}
                    onChange={handleChange}
                    min={4.0}
                    max={10.0}
                    step={0.05}
                    tooltip="Your cumulative Grade Point Average."
                  />
                  <InputField
                    label="College Tier (1 - 3)"
                    name="college_tier"
                    type="select"
                    value={profile.college_tier}
                    onChange={handleChange}
                    options={[
                      { label: 'Tier 1 (IIT/NIT/Top State)', value: 1 },
                      { label: 'Tier 2 (Reputed Private/State)', value: 2 },
                      { label: 'Tier 3 (Other Colleges)', value: 3 }
                    ]}
                    tooltip="Ranking tier of your undergraduate institution."
                  />
                  <InputField
                    label="Active Backlogs"
                    name="backlogs"
                    type="number"
                    value={profile.backlogs}
                    onChange={handleChange}
                    min={0}
                    max={5}
                    step={1}
                    placeholder="Enter backlog count"
                    error={validationErrors.backlogs}
                    tooltip="Number of current, unresolved academic backlogs."
                  />
                </div>

                {/* 2. Quantifiable Experience */}
                <div className="flex flex-col gap-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 font-outfit border-b border-slate-100 dark:border-slate-800/40 pb-2">
                    Experience & Ratings
                  </h3>
                  <InputField
                    label="Completed Internships"
                    name="internships"
                    type="number"
                    value={profile.internships}
                    onChange={handleChange}
                    min={0}
                    max={5}
                    step={1}
                    placeholder="e.g. 1"
                    error={validationErrors.internships}
                    tooltip="Number of professional internships completed."
                  />
                  <InputField
                    label="Projects Count"
                    name="projects"
                    type="number"
                    value={profile.projects}
                    onChange={handleChange}
                    min={0}
                    max={10}
                    step={1}
                    placeholder="e.g. 3"
                    error={validationErrors.projects}
                    tooltip="Major software development/ML projects built."
                  />
                  <InputField
                    label="Resume Score (1 - 100)"
                    name="resume_score"
                    type="slider"
                    value={profile.resume_score}
                    onChange={handleChange}
                    min={30}
                    max={100}
                    step={1}
                    tooltip="An evaluation score of your CV formatting, keywords, and impact."
                  />
                </div>

                {/* 3. Skill Set (Toggles) */}
                <div className="sm:col-span-2 flex flex-col gap-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 font-outfit border-b border-slate-100 dark:border-slate-800/40 pb-2">
                    Core Programming Skills
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <InputField
                      label="Python Skill"
                      name="python_skill"
                      type="toggle"
                      value={profile.python_skill}
                      onChange={handleChange}
                      tooltip="Whether you possess Python programming capability."
                    />
                    <InputField
                      label="DSA Skill"
                      name="dsa_skill"
                      type="toggle"
                      value={profile.dsa_skill}
                      onChange={handleChange}
                      tooltip="Data Structures and Algorithms expertise."
                    />
                    <InputField
                      label="ML Skill"
                      name="ml_skill"
                      type="toggle"
                      value={profile.ml_skill}
                      onChange={handleChange}
                      tooltip="Machine Learning principles and library knowledge."
                    />
                    <InputField
                      label="Web Dev Skill"
                      name="web_dev_skill"
                      type="toggle"
                      value={profile.web_dev_skill}
                      onChange={handleChange}
                      tooltip="Fullstack/Frontend web development expertise."
                    />
                  </div>
                </div>

                {/* 4. Test Scores */}
                <div className="flex flex-col gap-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 font-outfit border-b border-slate-100 dark:border-slate-800/40 pb-2">
                    Evaluation Test Scores
                  </h3>
                  <InputField
                    label="Coding Test (0 - 100)"
                    name="coding_score"
                    type="slider"
                    value={profile.coding_score}
                    onChange={handleChange}
                    min={20}
                    max={100}
                    step={1}
                    tooltip="Standard coding round assessment percentage."
                  />
                  <InputField
                    label="Communication (0 - 10)"
                    name="communication_score"
                    type="slider"
                    value={profile.communication_score}
                    onChange={handleChange}
                    min={1.0}
                    max={10.0}
                    step={0.1}
                    tooltip="Verbal & non-verbal interview evaluation rating."
                  />
                  <InputField
                    label="Aptitude Test (0 - 100)"
                    name="aptitude_score"
                    type="slider"
                    value={profile.aptitude_score}
                    onChange={handleChange}
                    min={20}
                    max={100}
                    step={1}
                    tooltip="Logical, mathematical, and analytical reasoning round score."
                  />
                </div>

                {/* 5. Categorical Profiles */}
                <div className="flex flex-col gap-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 font-outfit border-b border-slate-100 dark:border-slate-800/40 pb-2">
                    Academic Branch & Preference
                  </h3>
                  <InputField
                    label="Branch of Study"
                    name="branch"
                    type="select"
                    value={profile.branch}
                    onChange={handleChange}
                    options={[
                      { label: 'Computer Science (CS)', value: 'CS' },
                      { label: 'Information Technology (IT)', value: 'IT' },
                      { label: 'Electronics (ECE)', value: 'ECE' },
                      { label: 'Electrical (EEE)', value: 'EEE' },
                      { label: 'Mechanical', value: 'Mechanical' },
                      { label: 'Civil', value: 'Civil' }
                    ]}
                  />
                  <InputField
                    label="Preferred Job Role"
                    name="job_role"
                    type="select"
                    value={profile.job_role}
                    onChange={handleChange}
                    options={[
                      { label: 'Software Engineer', value: 'Software Engineer' },
                      { label: 'Web Developer', value: 'Web Developer' },
                      { label: 'Data Scientist', value: 'Data Scientist' },
                      { label: 'Other Role', value: 'Other' }
                    ]}
                  />
                  <InputField
                    label="Target Company Type"
                    name="company_type"
                    type="select"
                    value={profile.company_type}
                    onChange={handleChange}
                    options={[
                      { label: 'Top Tech (FAANG / Product)', value: 'Top Tech' },
                      { label: 'Mid-sized Product / Service', value: 'Mid-size' },
                      { label: 'Fast-growing Startup', value: 'Startup' },
                      { label: 'Service-Based Consultancy', value: 'Service-based' }
                    ]}
                  />
                </div>

                {/* 6. Dual Salary Prediction Mode */}
                <div className="sm:col-span-2 p-5 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 flex flex-col gap-4">
                  <div>
                    <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                      Expected Salary Package Evaluation
                    </h4>
                    <p className="text-slate-400 dark:text-slate-500 text-3xs mt-0.5 leading-relaxed">
                      Because the model evaluates placement probability *against* a target package salary, select how we supply the package value.
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setSalaryMode('auto')}
                      className={`flex-1 p-2.5 rounded-xl border text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                        salaryMode === 'auto'
                          ? 'bg-brand-500 border-brand-500 text-white shadow-sm'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      Auto Predicted Salary
                    </button>
                    <button
                      type="button"
                      onClick={() => setSalaryMode('custom')}
                      className={`flex-1 p-2.5 rounded-xl border text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                        salaryMode === 'custom'
                          ? 'bg-brand-500 border-brand-500 text-white shadow-sm'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      Custom Target Salary
                    </button>
                  </div>

                  {salaryMode === 'custom' && (
                    <div className="flex flex-col gap-2 mt-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-500 dark:text-slate-400 font-medium">Target Package:</span>
                        <span className="font-bold text-brand-600 dark:text-brand-400">{customSalary.toFixed(1)} LPA</span>
                      </div>
                      <input
                        type="range"
                        min={5.0}
                        max={120.0}
                        step={1.0}
                        value={customSalary}
                        onChange={(e) => setCustomSalary(parseFloat(e.target.value))}
                        className="w-full h-1.5 rounded-lg appearance-none bg-slate-200 dark:bg-slate-800 accent-brand-500 cursor-pointer"
                      />
                    </div>
                  )}
                </div>

              </div>

              {/* Error messages */}
              {error && (
                <div className="flex items-start gap-2.5 p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-250 dark:border-rose-900/50 rounded-xl text-rose-800 dark:text-rose-350 text-xs">
                  <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{error}</span>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-brand-600 to-brand-500 text-white font-medium p-4 rounded-2xl hover:from-brand-700 hover:to-brand-600 focus:outline-none transition-all duration-300 shadow-md shadow-brand-500/10 cursor-pointer hover:scale-[1.005] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Calculating Probability...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5" />
                    Calculate Placement Chances
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Prediction Results and Session History column */}
        <div className="flex flex-col gap-6">
          {/* Result Card */}
          {result && (
            <div className="glass-card p-6 overflow-hidden relative flex flex-col gap-6 border-brand-300 dark:border-brand-900 shadow-xl shadow-brand-50/20">
              <div className="absolute top-0 right-0 p-3 bg-brand-500/10 dark:bg-brand-500/20 text-brand-600 dark:text-brand-400 rounded-bl-3xl">
                <ShieldCheck className="h-5 w-5" />
              </div>

              <div>
                <h3 className="font-outfit font-black text-sm uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Prediction Outcome
                </h3>
                <div className="flex items-baseline gap-2 mt-2">
                  <span
                    className={`font-outfit font-extrabold text-3xl sm:text-4xl ${
                      result.prediction === 'Placed'
                        ? 'text-accent-600 dark:text-accent-400'
                        : 'text-rose-600 dark:text-rose-450'
                    }`}
                  >
                    {result.prediction}
                  </span>
                </div>
              </div>

              {/* Confidence Circle Indicator */}
              <div className="flex items-center gap-4 bg-slate-50 dark:bg-slate-900/60 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/40">
                <div className="relative h-14 w-14 flex items-center justify-center flex-shrink-0">
                  {/* SVG Circle */}
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      cx="28"
                      cy="28"
                      r="24"
                      className="stroke-slate-200 dark:stroke-slate-800"
                      strokeWidth="4"
                      fill="transparent"
                    />
                    <circle
                      cx="28"
                      cy="28"
                      r="24"
                      className={`stroke-current ${
                        result.prediction === 'Placed'
                          ? 'text-accent-500'
                          : 'text-rose-500'
                      }`}
                      strokeWidth="4"
                      fill="transparent"
                      strokeDasharray={150.79}
                      strokeDashoffset={150.79 - (150.79 * result.confidence)}
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="absolute font-outfit font-bold text-xs text-slate-800 dark:text-white">
                    {(result.confidence * 100).toFixed(0)}%
                  </span>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    Model Confidence Score
                  </h4>
                  <p className="text-slate-400 dark:text-slate-500 text-3xs mt-0.5 leading-normal">
                    This represents the likelihood of correct classification.
                  </p>
                </div>
              </div>

              {/* Insight Text */}
              <div className="text-2xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {result.prediction === 'Placed' ? (
                  <span>
                    Congratulations! Your profile is extremely strong and yields high feasibility for a package of{' '}
                    <strong>{result.predicted_salary.toFixed(1)} LPA</strong>. Keep maintaining your scores and projects.
                  </span>
                ) : (
                  <span>
                    Your profile has higher risks for a package of{' '}
                    <strong>{result.predicted_salary.toFixed(1)} LPA</strong>. Try raising your coding test scores, completing
                    more internships, or reducing active backlogs to boost your feasibility.
                  </span>
                )}
              </div>

              {/* PDF Download Action */}
              <button
                onClick={() => downloadPredictionReport('placement', profile, result)}
                className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white p-3 rounded-xl transition-colors cursor-pointer text-xs font-semibold shadow-sm"
              >
                <Download className="h-4.5 w-4.5" />
                Download Report PDF
              </button>
            </div>
          )}

          {/* History Accordion list */}
          <div className="glass-card p-6">
            <PredictionHistory
              history={history.filter(h => h.type === 'placement')}
              onClear={clearHistory}
              onSelect={loadHistoryItem}
              onDownloadPdf={(item) => downloadPredictionReport('placement', item.input, item.result)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
