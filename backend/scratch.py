import traceback
from app.services.bias_engine import BiasEngine

try:
    be = BiasEngine()
    import os
    model_dirs = os.listdir("models")
    if model_dirs:
        model_dir = "models/" + model_dirs[-1]
        res = be.mitigate_threshold("datasets/loan_bias_dataset_1000.csv", model_dir, "device")
        print("SUCCESS")
    else:
        print("No models found")
except Exception as e:
    traceback.print_exc()
