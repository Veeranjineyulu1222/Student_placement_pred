import unittest
import json
from backend.app import app

class TestBackendAPIs(unittest.TestCase):
    def setUp(self):
        self.ctx = app.app_context()
        self.ctx.push()
        self.client = app.test_client()

    def tearDown(self):
        self.ctx.pop()

    def test_health_check(self):
        response = self.client.get('/health')
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertEqual(data['status'], 'healthy')
        self.assertEqual(data['models']['placement_classifier'], 'loaded')
        self.assertEqual(data['models']['salary_regressor'], 'loaded')

    def test_predict_salary(self):
        payload = {
            "cgpa": 9.2,
            "college_tier": 1,
            "python_skill": True,
            "dsa_skill": True,
            "ml_skill": True,
            "web_dev_skill": True,
            "coding_score": 90.0,
            "communication_score": 9.0,
            "aptitude_score": 92.0,
            "resume_score": 88.0,
            "internships": 2,
            "projects": 3,
            "backlogs": 0,
            "branch": "IT",
            "company_type": "Top Tech",
            "job_role": "Software Engineer"
        }
        response = self.client.post('/predict-salary', 
                                    data=json.dumps(payload),
                                    content_type='application/json')
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertIn("predicted_salary", data)
        self.assertTrue(data["predicted_salary"] > 0)
        print("Salary Prediction Result (Test):", data)

    def test_predict_placement_auto_salary(self):
        payload = {
            "cgpa": 9.2,
            "college_tier": 1,
            "python_skill": True,
            "dsa_skill": True,
            "ml_skill": True,
            "web_dev_skill": True,
            "coding_score": 90.0,
            "communication_score": 9.0,
            "aptitude_score": 92.0,
            "resume_score": 88.0,
            "internships": 2,
            "projects": 3,
            "backlogs": 0,
            "branch": "IT",
            "company_type": "Top Tech",
            "job_role": "Software Engineer"
        }
        # Mode: Auto Salary (no target_salary provided)
        response = self.client.post('/predict-placement', 
                                    data=json.dumps(payload),
                                    content_type='application/json')
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertIn("prediction", data)
        self.assertIn("confidence", data)
        self.assertIn("predicted_salary", data)
        self.assertTrue(data["is_auto_salary"])
        print("Placement Prediction Result (Auto-Salary, Test):", data)

    def test_predict_placement_custom_salary(self):
        payload = {
            "cgpa": 7.0,
            "college_tier": 3,
            "python_skill": False,
            "dsa_skill": True,
            "ml_skill": False,
            "web_dev_skill": False,
            "coding_score": 60.0,
            "communication_score": 6.0,
            "aptitude_score": 60.0,
            "resume_score": 55.0,
            "internships": 0,
            "projects": 1,
            "backlogs": 1,
            "branch": "Civil",
            "company_type": "Startup",
            "job_role": "Web Developer",
            "target_salary": 80.0  # High custom expected salary (should make placing harder/unlikely or vice versa depending on logic)
        }
        response = self.client.post('/predict-placement', 
                                    data=json.dumps(payload),
                                    content_type='application/json')
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertIn("prediction", data)
        self.assertIn("confidence", data)
        self.assertEqual(data["predicted_salary"], 80.0)
        self.assertFalse(data["is_auto_salary"])
        print("Placement Prediction Result (Custom-Salary, Test):", data)

if __name__ == '__main__':
    unittest.main()
