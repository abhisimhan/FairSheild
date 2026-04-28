# FairShield: Unbiased Credit Card Fraud Detection System

FairShield is a full-stack web application designed to detect fraudulent transactions while identifying and mitigating algorithmic bias across sensitive attributes (gender, region, device).

## 🚀 Features

- **Dataset Upload**: Upload CSV files for analysis.
- **Model Training**: Train a `RandomForestClassifier` with balanced class weights.
- **Bias Analysis**: Compute fairness metrics like False Positive Rate (FPR) and Statistical Parity Difference.
- **Bias Mitigation**: Apply threshold adjustment techniques to improve fairness.
- **Interactive Dashboard**: Visualize results using modern charts and premium dark UI.

## ⚙️ Tech Stack

- **Backend**: FastAPI, Scikit-learn, Pandas, SQLAlchemy, SQLite.
- **Frontend**: React (Vite), Tailwind CSS, ShadCN UI, Recharts, Axios.

## 🛠️ Setup Instructions

### Backend
1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Create a virtual environment and install dependencies:
   ```bash
   python -m venv venv
   venv\Scripts\activate  # On Windows
   pip install -r requirements.txt
   ```
3. Run the FastAPI server:
   ```bash
   uvicorn app.main:app --reload
   ```

### Frontend
1. Navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```

### Dataset
A sample dataset generator is provided in `dataset/generate_sample_data.py`. Run it to create a testing CSV:
```bash
python dataset/generate_sample_data.py
```

## 📊 Dataset Format
Expects CSV with: `amount, time_hour, location, device, gender, region, label`

---
Built with ❤️ for Fairness in AI.
