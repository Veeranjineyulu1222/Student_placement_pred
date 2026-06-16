import { jsPDF } from 'jspdf';

export function downloadPredictionReport(type: 'placement' | 'salary', input: any, result: any) {
  const doc = new jsPDF();
  const dateStr = new Date().toLocaleString();

  // Color Palette
  const primaryColor = [139, 92, 246]; // Brand 500 (Purple)
  const secondaryColor = [16, 185, 129]; // Accent 500 (Green)
  const textColor = [30, 41, 59]; // Slate 800
  const lightBg = [248, 250, 252]; // Slate 50

  // 1. Header Banner
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(0, 0, 210, 40, 'F');

  // Title
  doc.setTextColor(255, 255, 255);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('ANTIGRAVITY ML', 20, 20);

  // Subtitle
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('ML PLACEMENT & SALARY PREDICTION SYSTEM', 20, 28);
  doc.text(`Generated: ${dateStr}`, 130, 28);

  // 2. Main Title
  doc.setTextColor(textColor[0], textColor[1], textColor[2]);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(16);
  const titleText = type === 'placement' ? 'Placement Feasibility Report' : 'Salary Package Estimation Report';
  doc.text(titleText, 20, 55);
  doc.setDrawColor(226, 232, 240);
  doc.line(20, 58, 190, 58);

  // 3. Results Section
  doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
  doc.rect(20, 64, 170, 32, 'F');
  doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(20, 64, 170, 32, 'D');

  doc.setFontSize(12);
  doc.setFont('Helvetica', 'bold');
  
  if (type === 'placement') {
    const isPlaced = result.prediction === 'Placed';
    const statusColor = isPlaced ? secondaryColor : [225, 29, 72]; // Green or Red
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.text('PLACEMENT PREDICTION STATUS:', 28, 74);
    
    doc.setTextColor(statusColor[0], statusColor[1], statusColor[2]);
    doc.text(result.prediction.toUpperCase(), 110, 74);

    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.setFont('Helvetica', 'normal');
    doc.text(`Model Confidence Score: ${(result.confidence * 100).toFixed(1)}%`, 28, 81);
    doc.text(`Evaluated Salary Package: ${result.predicted_salary.toFixed(2)} LPA`, 28, 88);
  } else {
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.text('PREDICTED SALARY PACKAGE:', 28, 74);
    
    doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    doc.setFontSize(14);
    doc.text(`${result.predicted_salary.toFixed(2)} Lakhs Per Annum (LPA)`, 102, 74);

    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(12);
    doc.text('Assumed placement status: Active (Placed)', 28, 85);
  }

  // 4. Student Profile Section
  doc.setTextColor(textColor[0], textColor[1], textColor[2]);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('Student Profile Inputs Evaluated', 20, 110);
  doc.setDrawColor(226, 232, 240);
  doc.line(20, 113, 190, 113);

  // Table parameters
  const colX1 = 20;
  const colX2 = 105;
  let currentY = 122;
  const rowHeight = 8;

  const addTableRow = (label1: string, val1: string, label2: string, val2: string) => {
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(10);
    doc.text(label1, colX1, currentY);
    doc.text(label2, colX2, currentY);

    doc.setFont('Helvetica', 'normal');
    doc.text(val1, colX1 + 45, currentY);
    doc.text(val2, colX2 + 45, currentY);

    doc.setDrawColor(241, 245, 249);
    doc.line(20, currentY + 2, 190, currentY + 2);
    currentY += rowHeight;
  };

  // Add data rows
  const branchName = input.branch || 'CS';
  const collegeTierStr = `Tier ${input.college_tier || 3}`;
  
  addTableRow('CGPA:', (input.cgpa || 0.0).toFixed(2), 'College Tier:', collegeTierStr);
  addTableRow('Engineering Branch:', branchName, 'Backlogs Count:', String(input.backlogs || 0));
  addTableRow('Coding Test Score:', `${input.coding_score || 0}/100`, 'Resume score:', `${input.resume_score || 0}/100`);
  addTableRow('Aptitude Test Score:', `${input.aptitude_score || 0}/100`, 'Communication (1-10):', `${input.communication_score || 0.0}/10.0`);
  addTableRow('Projects Completed:', String(input.projects || 0), 'Internships Completed:', String(input.internships || 0));

  // Skills row
  const skillsList = [];
  if (input.python_skill) skillsList.push('Python');
  if (input.dsa_skill) skillsList.push('DSA');
  if (input.ml_skill) skillsList.push('ML');
  if (input.web_dev_skill) skillsList.push('Web Dev');
  const skillsStr = skillsList.length > 0 ? skillsList.join(', ') : 'None';
  
  addTableRow('Aggregated Skills:', skillsStr, 'Skill Score (0-4):', String((input.python_skill ? 1 : 0) + (input.dsa_skill ? 1 : 0) + (input.ml_skill ? 1 : 0) + (input.web_dev_skill ? 1 : 0)));

  // Add Job details if present
  if (input.job_role || input.company_type) {
    addTableRow('Preferred Job Role:', input.job_role || 'N/A', 'Target Company Type:', input.company_type || 'N/A');
  }

  // 5. Disclaimer / Footer Section
  currentY += 15;
  doc.setFontSize(9);
  doc.setTextColor(148, 163, 184); // Slate 400
  doc.setFont('Helvetica', 'oblique');
  doc.text('Note: This report is a decision-support output generated from pre-trained machine learning', 20, currentY);
  doc.text('models (Logistic Regression & XGBoost Regressor) trained on historical placement datasets.', 20, currentY + 4);
  doc.text('Actual placement outcomes may vary and are dependent on individual performance during company drives.', 20, currentY + 8);

  // Footer separator
  doc.setDrawColor(241, 245, 249);
  doc.line(20, 270, 190, 270);
  doc.setFont('Helvetica', 'normal');
  doc.text('Antigravity ML Decision Support Engine', 20, 275);
  doc.text('Page 1 of 1', 170, 275);

  // Save the PDF
  const filename = `${type}_prediction_report_${Date.now()}.pdf`;
  doc.save(filename);
}
