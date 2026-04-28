import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, precision_score, recall_score
from sklearn.preprocessing import LabelEncoder
import joblib
import os

class MLService:
    def __init__(self):
        self.encoders = {}
        self.categorical_cols = ['location', 'device', 'gender', 'region']

    def train(self, csv_path: str):
        df = pd.read_csv(csv_path)
        
        target_col = 'label'
        if target_col not in df.columns:
            target_col = 'Loan_Approved' if 'Loan_Approved' in df.columns else df.columns[-1]

        # Preprocessing
        le_dict = {}
        cat_cols = list(set(self.categorical_cols + df.select_dtypes(include=['object', 'category']).columns.tolist()))
        for col in cat_cols:
            if col in df.columns and col != target_col:
                le = LabelEncoder()
                df[col] = le.fit_transform(df[col].astype(str))
                le_dict[col] = le
        
        X = df.drop(target_col, axis=1)
        
        # Encode target column to 0/1
        y_le = LabelEncoder()
        y = y_le.fit_transform(df[target_col].astype(str))
        le_dict['__target__'] = y_le
        
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
        
        model = RandomForestClassifier(class_weight='balanced', n_estimators=100, random_state=42)
        model.fit(X_train, y_train)
        
        y_pred = model.predict(X_test)
        
        metrics = {
            "accuracy": accuracy_score(y_test, y_pred),
            "precision": precision_score(y_test, y_pred),
            "recall": recall_score(y_test, y_pred)
        }
        
        # Save model and encoders
        model_id = f"model_{np.random.randint(1000, 9999)}"
        base_dir = "/tmp/models" if os.environ.get("VERCEL") else "models"
        model_dir = f"{base_dir}/{model_id}"
        os.makedirs(model_dir, exist_ok=True)
        
        joblib.dump(model, f"{model_dir}/model.joblib")
        joblib.dump(le_dict, f"{model_dir}/encoders.joblib")
        
        return metrics, model_dir

    def predict(self, model_dir: str, data: dict):
        model = joblib.load(f"{model_dir}/model.joblib")
        le_dict = joblib.load(f"{model_dir}/encoders.joblib")
        
        df = pd.DataFrame([data])
        
        for col, le in le_dict.items():
            if col in df.columns:
                # Handle unseen labels by assigning a default or the first seen label
                try:
                    df[col] = le.transform(df[col].astype(str))
                except:
                    df[col] = 0 # Default fallback
        
        prob = model.predict_proba(df)[0][1]
        prediction = bool(model.predict(df)[0])
        
        return prob, prediction
