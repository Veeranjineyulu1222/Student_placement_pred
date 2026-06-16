import axios from 'axios';

// Dynamically load the backend URL from Vercel environment variables, falling back to localhost
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export interface StudentProfile {
  cgpa: number;
  college_tier: number;
  python_skill: boolean;
  dsa_skill: boolean;
  ml_skill: boolean;
  web_dev_skill: boolean;
  coding_score: number;
  communication_score: number; // 0-10
  aptitude_score: number;
  internships: number;
  projects: number;
  backlogs: number;
  resume_score: number;
  branch: string;
  company_type?: string;
  job_role?: string;
  target_salary?: number; // optional, for placement page
}

export interface PlacementResponse {
  prediction: 'Placed' | 'Not Placed';
  confidence: number;
  predicted_salary: number;
  is_auto_salary: boolean;
}

export interface SalaryResponse {
  predicted_salary: number;
  placed_assumed: boolean;
}

export interface HealthResponse {
  status: string;
  models: {
    placement_classifier: string;
    salary_regressor: string;
  };
}

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const apiService = {
  predictPlacement: async (profile: StudentProfile): Promise<PlacementResponse> => {
    const response = await api.post<PlacementResponse>('/predict-placement', profile);
    return response.data;
  },

  predictSalary: async (profile: StudentProfile): Promise<SalaryResponse> => {
    const response = await api.post<SalaryResponse>('/predict-salary', profile);
    return response.data;
  },

  checkHealth: async (): Promise<HealthResponse> => {
    const response = await api.get<HealthResponse>('/health');
    return response.data;
  },
};
