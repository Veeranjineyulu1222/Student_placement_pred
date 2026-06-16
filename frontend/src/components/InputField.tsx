import { HelpCircle } from 'lucide-react';

interface InputFieldProps {
  label: string;
  name: string;
  type: 'number' | 'select' | 'slider' | 'toggle';
  value: any;
  onChange: (name: string, value: any) => void;
  options?: { label: string; value: any }[];
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
  tooltip?: string;
  error?: string;
}

export default function InputField({
  label,
  name,
  type,
  value,
  onChange,
  options = [],
  min = 0,
  max = 100,
  step = 1,
  placeholder = '',
  tooltip = '',
  error = ''
}: InputFieldProps) {
  return (
    <div className="flex flex-col gap-1.5 w-full">
      {/* Label and Tooltip */}
      <div className="flex items-center gap-1.5 justify-between">
        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 font-outfit uppercase tracking-wider">
          {label}
        </label>
        {tooltip && (
          <div className="group relative">
            <HelpCircle className="h-3.5 w-3.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 cursor-help" />
            <div className="absolute bottom-full right-0 mb-2 w-48 scale-0 transition-all rounded-lg bg-slate-900/95 p-2 text-3xs text-white group-hover:scale-100 shadow-md font-sans leading-relaxed z-50">
              {tooltip}
            </div>
          </div>
        )}
      </div>

      {/* Inputs according to type */}
      {type === 'toggle' ? (
        <button
          type="button"
          onClick={() => onChange(name, !value)}
          className={`flex items-center justify-between w-full p-3 rounded-xl border font-medium transition-all duration-300 cursor-pointer ${
            value
              ? 'bg-brand-50 border-brand-300 dark:bg-brand-950/40 dark:border-brand-800 text-brand-700 dark:text-brand-300 shadow-sm'
              : 'bg-white border-slate-200 dark:bg-slate-900 dark:border-slate-800/80 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900/50'
          }`}
        >
          <span>{value ? 'Skills Acquired' : 'Not Learned'}</span>
          <span
            className={`w-3.5 h-3.5 rounded-full transition-colors ${
              value ? 'bg-brand-500' : 'bg-slate-300 dark:bg-slate-700'
            }`}
          />
        </button>
      ) : type === 'select' ? (
        <select
          value={value}
          onChange={(e) => onChange(name, e.target.value)}
          className="w-full p-3 rounded-xl border border-slate-200 bg-white text-slate-800 dark:border-slate-800/80 dark:bg-slate-900 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500/35 transition-all text-sm"
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ) : type === 'slider' ? (
        <div className="flex items-center gap-3">
          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => onChange(name, parseFloat(e.target.value))}
            className="flex-grow h-1.5 rounded-lg appearance-none bg-slate-200 dark:bg-slate-800 accent-brand-500 cursor-pointer"
          />
          <span className="min-w-[48px] text-center text-sm font-bold bg-slate-100 dark:bg-slate-900 px-2 py-1 rounded-md border border-slate-200/50 dark:border-slate-800/50 text-slate-700 dark:text-slate-300">
            {value.toFixed(step >= 1 ? 0 : 2)}
          </span>
        </div>
      ) : (
        <input
          type="number"
          min={min}
          max={max}
          step={step}
          value={value === 0 ? '' : value}
          onChange={(e) => {
            const val = e.target.value === '' ? 0 : parseFloat(e.target.value);
            onChange(name, val);
          }}
          placeholder={placeholder}
          className={`w-full p-3 rounded-xl border text-slate-800 dark:bg-slate-900 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500/35 transition-all text-sm ${
            error
              ? 'border-rose-400 focus:ring-rose-500/35'
              : 'border-slate-200 dark:border-slate-800/80'
          }`}
        />
      )}

      {/* Error display */}
      {error && <span className="text-2xs text-rose-500 font-medium">{error}</span>}
    </div>
  );
}
