from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..db.database import get_db
from ..models import ModelMeta
from ..schemas import PredictionInput, PredictionOutput
from ..services.ml_model import MLService

router = APIRouter()
ml_service = MLService()

@router.post("/predict", response_model=PredictionOutput)
async def predict(model_id: int, data: PredictionInput, db: Session = Depends(get_db)):
    model_meta = db.query(ModelMeta).filter(ModelMeta.id == model_id).first()
    if not model_meta:
        raise HTTPException(status_code=404, detail="Model not found")
    
    prob, is_fraud = ml_service.predict(model_meta.model_path, data.dict())
    
    return {"fraud_probability": prob, "is_fraud": is_fraud}
