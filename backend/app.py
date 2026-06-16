import os
import joblib
import pandas as pd
import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
# Enable CORS for the frontend port (typically 5173 for Vite)
CORS(app, resources={r"/*": {"origins": "*"}})

# Load models
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PLACEMENT_MODEL_PATH = os.path.join(BASE_DIR, 'placement_model_placed.sav')
SALARY_MODEL_PATH = os.path.join(BASE_DIR, 'salary_pred.pkl')

try:
    placement_model = joblib.load(PLACEMENT_MODEL_PATH)
    print("Placement model loaded successfully.")
except Exception as e:
    print(f"Error loading placement model: {e}")
    placement_model = None

try:
    salary_model = joblib.load(SALARY_MODEL_PATH)
    print("Salary model loaded successfully.")
except Exception as e:
    print(f"Error loading salary model: {e}")
    salary_model = None

# Columns expected by the models
PLACEMENT_COLS = [
    'cgpa', 'college_tier', 'python_skill', 'dsa_skill', 'ml_skill',
    'web_dev_skill', 'coding_score', 'communication_score', 'aptitude_score',
    'internships', 'projects', 'backlogs', 'resume_score', 'skill_score',
    'salary_lpa', 'branch_Civil', 'branch_ECE', 'branch_EEE', 'branch_IT',
    'branch_Mechanical', 'company_type_Mid-size', 'company_type_Startup',
    'company_type_Top Tech', 'job_role_Data Scientist',
    'job_role_Software Engineer', 'job_role_Web Developer'
]

SALARY_COLS = [
    'cgpa', 'college_tier', 'python_skill', 'dsa_skill', 'ml_skill',
    'web_dev_skill', 'coding_score', 'communication_score', 'aptitude_score',
    'internships', 'projects', 'backlogs', 'resume_score', 'skill_score',
    'placed', 'branch_Civil', 'branch_ECE', 'branch_EEE', 'branch_IT',
    'branch_Mechanical', 'company_type_Mid-size', 'company_type_Startup',
    'company_type_Top Tech', 'job_role_Data Scientist',
    'job_role_Software Engineer', 'job_role_Web Developer'
]

def map_categorical(data, target_dict):
    """Helper to map categorical values to one-hot variables."""
    # Branch
    branch = data.get('branch', 'CS')
    if branch in ['Civil', 'ECE', 'EEE', 'IT', 'Mechanical']:
        target_dict[f'branch_{branch}'] = 1.0
        
    # Company Type
    company_type = data.get('company_type', 'Service-based')
    if company_type in ['Mid-size', 'Startup', 'Top Tech']:
        target_dict[f'company_type_{company_type}'] = 1.0
        
    # Job Role
    job_role = data.get('job_role', 'Other')
    if job_role in ['Data Scientist', 'Software Engineer', 'Web Developer']:
        target_dict[f'job_role_{job_role}'] = 1.0

def build_features_dict(data, cols_list):
    """Initializes and populates a features dictionary with the input data."""
    feats = {col: 0.0 for col in cols_list}
    
    # Simple numeric fields
    feats['cgpa'] = float(data.get('cgpa', 7.0))
    feats['college_tier'] = float(data.get('college_tier', 3))
    
    # Skills (binary values)
    p_skill = 1.0 if data.get('python_skill') in [True, 1, '1', 1.0] else 0.0
    d_skill = 1.0 if data.get('dsa_skill') in [True, 1, '1', 1.0] else 0.0
    m_skill = 1.0 if data.get('ml_skill') in [True, 1, '1', 1.0] else 0.0
    w_skill = 1.0 if data.get('web_dev_skill') in [True, 1, '1', 1.0] else 0.0
    
    feats['python_skill'] = p_skill
    feats['dsa_skill'] = d_skill
    feats['ml_skill'] = m_skill
    feats['web_dev_skill'] = w_skill
    feats['skill_score'] = p_skill + d_skill + m_skill + w_skill
    
    # Scores
    feats['coding_score'] = float(data.get('coding_score', 50.0))
    feats['communication_score'] = float(data.get('communication_score', 5.0))
    feats['aptitude_score'] = float(data.get('aptitude_score', 50.0))
    feats['resume_score'] = float(data.get('resume_score', 50.0))
    
    # Quantities
    feats['internships'] = float(data.get('internships', 0))
    feats['projects'] = float(data.get('projects', 0))
    feats['backlogs'] = float(data.get('backlogs', 0))
    
    # Map categorical
    map_categorical(data, feats)
    
    return feats

def predict_potential_salary(data):
    """Predicts potential salary using the XGBoost Regressor assuming placed=1.0."""
    if not salary_model:
        return 50.0 # fallback
        
    feats = build_features_dict(data, SALARY_COLS)
    feats['placed'] = 1.0
    
    df = pd.DataFrame([feats])
    pred = salary_model.predict(df)[0]
    return float(pred)

@app.route('/predict-salary', methods=['POST'])
def predict_salary_endpoint():
    if not salary_model:
        return jsonify({"error": "Salary prediction model not available on backend"}), 500
        
    try:
        data = request.json or {}
        # We assume placed=1.0 to predict potential salary package if placed
        placed_val = 1.0 if data.get('placed') is None else float(data.get('placed'))
        
        feats = build_features_dict(data, SALARY_COLS)
        feats['placed'] = placed_val
        
        df = pd.DataFrame([feats])
        pred_salary = salary_model.predict(df)[0]
        
        # Ensure predicted salary is not negative
        pred_salary = max(0.0, float(pred_salary))
        
        return jsonify({
            "predicted_salary": round(pred_salary, 2),
            "placed_assumed": placed_val == 1.0
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 400

@app.route('/predict-placement', methods=['POST'])
def predict_placement_endpoint():
    if not placement_model:
        return jsonify({"error": "Placement prediction model not available on backend"}), 500
        
    try:
        data = request.json or {}
        
        # Determine the salary LPA to send to the placement model
        custom_target_salary = data.get('target_salary')
        
        if custom_target_salary is not None:
            # Mode 1: Custom expected salary
            salary_lpa = float(custom_target_salary)
            auto_salary = False
        else:
            # Mode 2: Auto-predicted salary based on profile
            salary_lpa = predict_potential_salary(data)
            auto_salary = True
            
        feats = build_features_dict(data, PLACEMENT_COLS)
        feats['salary_lpa'] = salary_lpa
        
        df = pd.DataFrame([feats])
        pred_class = placement_model.predict(df)[0]
        probs = placement_model.predict_proba(df)[0]
        confidence = float(probs[pred_class])
        
        return jsonify({
            "prediction": "Placed" if pred_class == 1 else "Not Placed",
            "confidence": round(confidence, 4),
            "predicted_salary": round(salary_lpa, 2),
            "is_auto_salary": auto_salary
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 400

@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        "status": "healthy",
        "models": {
            "placement_classifier": "loaded" if placement_model else "failed",
            "salary_regressor": "loaded" if salary_model else "failed"
        }
    })

if __name__ == '__main__':
    # Run server on port 5000
    app.run(host='0.0.0.0', port=5000, debug=True)
