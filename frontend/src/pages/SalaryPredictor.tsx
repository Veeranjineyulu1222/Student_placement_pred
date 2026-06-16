import { useState } from 'react';
import { apiService } from '../services/api';
import type { StudentProfile, SalaryResponse } from '../services/api';
import InputField from '../components/InputField';
import PredictionHistory from '../components/PredictionHistory';
import type { HistoryItem } from '../components/PredictionHistory';
import { downloadPredictionReport } from '../utils/pdfGenerator';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { BarChart2, AlertCircle, Sparkles, Loader2, Download, ArrowRight, ArrowUpRight, Award } from 'lucide-react';

interface SalaryPredictorProps {
  history: HistoryItem[];
  addHistoryItem: (item: HistoryItem) => void;
  clearHistory: () => void;
}

// Generate static distribution data for the bell curve
const generateDistributionData = () => {
  const data = [];
  const mean = 84.5;
  const std = 18;
  for (let x = 30; x <= 140; x += 5) {
    const y = Math.round(100 * Math.exp(-0.5 * Math.pow((x - mean) / std, 2)));
    data.push({
      salary: x,
      'Student Count %': y
    });
  }
  return data;
};

const DISTRIBUTION_DATA = generateDistributionData();

export default function SalaryPredictor({
  history,
  addHistoryItem,
  clearHistory
}: SalaryPredictorProps) {
  // Default profile state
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

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<SalaryResponse | null>(null);

  // Field change handler
  const handleChange = (name: string, value: any) => {
    setProfile(prev => ({ ...prev, [name]: value }));
    if (validationErrors[name]) {
      setValidationErrors(prev => {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      });
    }
  };

  // Validation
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      // We predict the salary under the assumption they are placed (placed=1.0)
      const payload: StudentProfile = {
        ...profile
      };

      const res = await apiService.predictSalary(payload);
      setResult(res);

      // Add to Session History
      const historyItem: HistoryItem = {
        id: `sal-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'salary',
        input: payload,
        result: {
          predicted_salary: res.predicted_salary
        }
      };
      addHistoryItem(historyItem);

    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || 'Failed to fetch predicted salary from the backend. Please check if Flask server is running.');
    } finally {
      setLoading(false);
    }
  };

  const loadHistoryItem = (item: HistoryItem) => {
    setProfile(item.input);
    setResult({
      predicted_salary: item.result.predicted_salary,
      placed_assumed: true
    });
  };

  // Generate dynamic profile insights based on inputs
  const getInsights = () => {
    const insights = [];
    if (profile.company_type === 'Top Tech') {
      insights.push({
        title: 'Top Tech Premium',
        desc: 'Product/Top Tech target roles add a premium boost of ~28-30 LPA relative to service roles due to high base pay scales.',
        positive: true
      });
    }
    if (profile.cgpa >= 9.0) {
      insights.push({
        title: 'Elite CGPA Tier',
        desc: 'A CGPA of 9.0+ unlocks top-tier filters, improving base packages by clearing shortlisting brackets.',
        positive: true
      });
    }
    if (profile.college_tier === 1) {
      insights.push({
        title: 'Tier-1 Institution Boost',
        desc: 'Being in a Tier-1 college increases the starting benchmark package due to direct on-campus product hiring.',
        positive: true
      });
    }
    if (profile.backlogs > 0) {
      insights.push({
        title: 'Backlog Penalty Risk',
        desc: 'Active backlogs restrict access to certain product companies, forcing standard service packages.',
        positive: false
      });
    }
    const skillCount = (profile.python_skill ? 1 : 0) + (profile.dsa_skill ? 1 : 0) + (profile.ml_skill ? 1 : 0) + (profile.web_dev_skill ? 1 : 0);
    if (skillCount >= 3) {
      insights.push({
        title: 'Multidisciplinary Skill Set',
        desc: 'Acquiring 3+ core tech skills (DSA, ML, Web Dev) makes you a versatile asset, boosting offer multipliers.',
        positive: true
      });
    } else {
      insights.push({
        title: 'Skill Base Expansion Needed',
        desc: 'Broadening your stack (e.g. adding DSA + Web Dev or ML) would raise your aggregated skill score, leading to higher regression scores.',
        positive: false
      });
    }
    return insights;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-8">
      {/* Page Header */}
      <div>
        <h1 className="font-outfit font-extrabold text-3xl text-slate-900 dark:text-white flex items-center gap-3">
          <BarChart2 className="h-8 w-8 text-accent-500" />
          Salary Package Estimator
        </h1>
        <p className="text-slate-500 dark:text-slate-450 text-sm mt-1">
          Estimate your potential salary package (LPA) and analyze factors impacting your valuation.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Input Form Column (Takes 2 grid columns) */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="glass-card p-6 sm:p-8">
            <form onSubmit={handleSubmit} className="flex flex-col gap-8">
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
                  />
                </div>

                {/* 2. Experience */}
                <div className="flex flex-col gap-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 font-outfit border-b border-slate-100 dark:border-slate-800/40 pb-2">
                    Experience & CV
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
                  />
                </div>

                {/* 3. Skill Set (Toggles) */}
                <div className="sm:col-span-2 flex flex-col gap-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 font-outfit border-b border-slate-100 dark:border-slate-800/40 pb-2">
                    Programming Languages & Fields
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <InputField
                      label="Python Skill"
                      name="python_skill"
                      type="toggle"
                      value={profile.python_skill}
                      onChange={handleChange}
                    />
                    <InputField
                      label="DSA Skill"
                      name="dsa_skill"
                      type="toggle"
                      value={profile.dsa_skill}
                      onChange={handleChange}
                    />
                    <InputField
                      label="ML Skill"
                      name="ml_skill"
                      type="toggle"
                      value={profile.ml_skill}
                      onChange={handleChange}
                    />
                    <InputField
                      label="Web Dev Skill"
                      name="web_dev_skill"
                      type="toggle"
                      value={profile.web_dev_skill}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                {/* 4. Test Scores */}
                <div className="flex flex-col gap-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 font-outfit border-b border-slate-100 dark:border-slate-800/40 pb-2">
                    Test Performance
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
                  />
                </div>

                {/* 5. Categorical Selections */}
                <div className="flex flex-col gap-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 font-outfit border-b border-slate-100 dark:border-slate-800/40 pb-2">
                    Branch & Job Role Targets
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
                    label="Target Job Role"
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

              </div>

              {/* Error messages */}
              {error && (
                <div className="flex items-start gap-2.5 p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-250 dark:border-rose-900/50 rounded-xl text-rose-800 dark:text-rose-350 text-xs">
                  <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{error}</span>
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-accent-600 to-accent-500 text-white font-medium p-4 rounded-2xl hover:from-accent-700 hover:to-accent-600 focus:outline-none transition-all duration-300 shadow-md shadow-accent-500/10 cursor-pointer hover:scale-[1.005] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Regressing Package Value...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5" />
                    Estimate Salary Package
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Prediction Results column */}
        <div className="flex flex-col gap-6">
          {result && (
            <div className="flex flex-col gap-6">
              {/* Output Result Card */}
              <div className="glass-card p-6 overflow-hidden relative flex flex-col gap-5 border-accent-300 dark:border-accent-950/50 shadow-xl shadow-accent-50/10">
                <div className="absolute top-0 right-0 p-3 bg-accent-500/10 dark:bg-accent-500/20 text-accent-600 dark:text-accent-400 rounded-bl-3xl">
                  <Award className="h-5 w-5" />
                </div>

                <div>
                  <h3 className="font-outfit font-black text-sm uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    Predicted Package
                  </h3>
                  <div className="flex items-baseline gap-1 mt-2 text-accent-600 dark:text-accent-400">
                    <span className="font-outfit font-black text-4xl sm:text-5xl">
                      {result.predicted_salary.toFixed(2)}
                    </span>
                    <span className="font-outfit font-bold text-base uppercase">
                      LPA
                    </span>
                  </div>
                  <p className="text-slate-400 dark:text-slate-500 text-3xs mt-1">
                    Lakhs Per Annum starting base salary package.
                  </p>
                </div>

                {/* Distribution Plot container */}
                <div className="flex flex-col gap-2">
                  <h4 className="text-2xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    Salary Pool Distribution
                  </h4>
                  <div className="h-[140px] w-full text-slate-800 dark:text-slate-200">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={DISTRIBUTION_DATA} margin={{ top: 15, right: 5, left: -25, bottom: 0 }}>
                        <XAxis dataKey="salary" stroke="#94a3b8" fontSize={9} tickLine={false} />
                        <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'rgba(15, 23, 42, 0.9)',
                            border: 'none',
                            borderRadius: '8px',
                            color: '#fff',
                            fontSize: '10px'
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="Student Count %"
                          stroke="#10b981"
                          fill="rgba(16, 185, 129, 0.15)"
                          strokeWidth={2}
                        />
                        <ReferenceLine
                          x={result.predicted_salary}
                          stroke="#8b5cf6"
                          strokeWidth={2.5}
                          strokeDasharray="3 3"
                          label={{
                            value: 'You',
                            position: 'top',
                            fill: '#8b5cf6',
                            fontSize: 10,
                            fontWeight: 'bold'
                          }}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* PDF Actions */}
                <button
                  onClick={() => downloadPredictionReport('salary', profile, result)}
                  className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white p-3 rounded-xl transition-colors cursor-pointer text-xs font-semibold shadow-sm"
                >
                  <Download className="h-4.5 w-4.5" />
                  Download Report PDF
                </button>
              </div>

              {/* Dynamic Insights list */}
              <div className="glass-card p-6 flex flex-col gap-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 font-outfit">
                  Key Salary Drivers
                </h3>

                <div className="flex flex-col gap-3">
                  {getInsights().map((insight, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-850 flex flex-col gap-1"
                    >
                      <div className="flex items-center justify-between text-2xs font-bold font-outfit">
                        <span className="text-slate-800 dark:text-slate-200">{insight.title}</span>
                        <span
                          className={`flex items-center gap-0.5 uppercase tracking-wider ${
                            insight.positive ? 'text-accent-600' : 'text-rose-500'
                          }`}
                        >
                          {insight.positive ? (
                            <>
                              <ArrowUpRight className="h-3 w-3" />
                              Boost
                            </>
                          ) : (
                            'Risk'
                          )}
                        </span>
                      </div>
                      <p className="text-slate-400 dark:text-slate-500 text-3xs leading-relaxed">
                        {insight.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* History Accordion list */}
          <div className="glass-card p-6">
            <PredictionHistory
              history={history.filter(h => h.type === 'salary')}
              onClear={clearHistory}
              onSelect={loadHistoryItem}
              onDownloadPdf={(item) => downloadPredictionReport('salary', item.input, item.result)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
