from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class DatasetSchema(BaseModel):
    id: int
    filename: str
    created_at: datetime

    class Config:
        from_attributes = True

class ModelSchema(BaseModel):
    id: int
    dataset_id: int
    accuracy: float
    precision: float
    recall: float
    created_at: datetime

    class Config:
        from_attributes = True

class PredictionInput(BaseModel):
    amount: float
    time_hour: int
    location: str
    device: str
    gender: str
    region: str

class PredictionOutput(BaseModel):
    fraud_probability: float
    is_fraud: bool

class BiasMetrics(BaseModel):
    sensitive_attribute: str
    fpr_per_group: dict
    statistical_parity_difference: float
