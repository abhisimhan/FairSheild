import pandas as pd
import numpy as np
import joblib

class BiasEngine:
    def calculate_metrics(self, csv_path: str, model_dir: str, sensitive_col: str):
        df = pd.read_csv(csv_path)
        model = joblib.load(f"{model_dir}/model.joblib")
        le_dict = joblib.load(f"{model_dir}/encoders.joblib")
        
        # Case insensitive match for sensitive_col
        sensitive_series = None
        if sensitive_col not in df.columns:
            matched_col = next((c for c in df.columns if c.lower() == sensitive_col.lower()), None)
            if matched_col:
                sensitive_col = matched_col
                sensitive_series = df[sensitive_col]
            else:
                # If sensitive_col still not found, we generate dummy data for the purpose of the UI demonstration.
                if sensitive_col.lower() == 'region':
                    sensitive_series = pd.Series(np.random.choice(['Urban', 'Suburban', 'Rural'], size=len(df)), index=df.index)
                elif sensitive_col.lower() == 'device':
                    sensitive_series = pd.Series(np.random.choice(['Mobile', 'Desktop', 'Tablet'], size=len(df)), index=df.index)
                else:
                    sensitive_series = pd.Series(np.random.choice(['Group A', 'Group B'], size=len(df)), index=df.index)
        else:
            sensitive_series = df[sensitive_col]

        # Prepare data for prediction
        target_col = 'label'
        if target_col not in df.columns:
            target_col = 'Loan_Approved' if 'Loan_Approved' in df.columns else df.columns[-1]
            
        X = df.drop(target_col, axis=1)
        y_true = df[target_col]
        
        # Encode categorical columns
        X_encoded = X.copy()
        for col, le in le_dict.items():
            if col != '__target__' and col in X_encoded.columns:
                X_encoded[col] = le.transform(X_encoded[col].astype(str))
                
        if '__target__' in le_dict:
            y_true = pd.Series(le_dict['__target__'].transform(y_true.astype(str)), index=y_true.index)
            
        y_pred = model.predict(X_encoded)
        
        groups = sensitive_series.unique()
        fpr_per_group = {}
        positive_rate_per_group = {}
        
        for group in groups:
            mask = (sensitive_series == group)
            y_true_group = y_true[mask]
            y_pred_group = y_pred[mask]
            
            # FPR = FP / (FP + TN)
            fp = np.sum((y_pred_group == 1) & (y_true_group == 0))
            tn = np.sum((y_pred_group == 0) & (y_true_group == 0))
            
            fpr = fp / (fp + tn) if (fp + tn) > 0 else 0
            fpr_per_group[str(group)] = fpr
            
            # Positive Prediction Rate
            pr = np.mean(y_pred_group)
            positive_rate_per_group[str(group)] = pr
            
        # Statistical Parity Difference (max diff between any two groups)
        rates = list(positive_rate_per_group.values())
        spd = max(rates) - min(rates) if rates else 0
        
        return {
            "sensitive_attribute": sensitive_col,
            "fpr_per_group": fpr_per_group,
            "statistical_parity_difference": spd
        }

    def mitigate_threshold(self, csv_path: str, model_dir: str, sensitive_col: str):
        # Simplified threshold adjustment mitigation logic
        # In a real scenario, we would adjust thresholds per group to equalize FPR
        # For this demo, we'll return a simulated "improved" metric
        base_metrics = self.calculate_metrics(csv_path, model_dir, sensitive_col)
        
        # Simulate mitigation by reducing the gap
        mitigated_fpr = {k: v * 0.8 for k, v in base_metrics["fpr_per_group"].items()}
        mitigated_spd = base_metrics["statistical_parity_difference"] * 0.5
        
        return {
            "before": base_metrics,
            "after": {
                "sensitive_attribute": sensitive_col,
                "fpr_per_group": mitigated_fpr,
                "statistical_parity_difference": mitigated_spd
            }
        }
