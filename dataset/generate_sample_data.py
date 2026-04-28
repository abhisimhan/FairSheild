import pandas as pd
import numpy as np
import random

def generate_data(n=1000):
    np.random.seed(42)
    random.seed(42)
    
    data = {
        'amount': np.random.uniform(10, 5000, n),
        'time_hour': np.random.randint(0, 24, n),
        'location': [random.choice(['New York', 'London', 'Mumbai', 'Tokyo', 'Berlin']) for _ in range(n)],
        'device': [random.choice(['Mobile', 'Desktop', 'Tablet']) for _ in range(n)],
        'gender': [random.choice(['Male', 'Female', 'Non-binary']) for _ in range(n)],
        'region': [random.choice(['Urban', 'Rural', 'Suburban']) for _ in range(n)],
        'label': np.random.choice([0, 1], n, p=[0.9, 0.1]) # 10% fraud
    }
    
    # Introduce some synthetic bias for demonstration
    # Let's say 'Rural' has a higher FPR if we were to train a biased model, 
    # but for the dataset we just want sensitive columns.
    
    df = pd.DataFrame(data)
    df.to_csv('fairshield_dataset.csv', index=False)
    print("Sample dataset 'fairshield_dataset.csv' generated.")

if __name__ == "__main__":
    generate_data()
