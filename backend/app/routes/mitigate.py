from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..db.database import get_db
from ..models import Dataset, ModelMeta
from ..services.bias_engine import BiasEngine

router = APIRouter()
bias_engine = BiasEngine()

@router.post("/mitigate")
async def mitigate_bias(dataset_id: int, model_id: int, sensitive_column: str, db: Session = Depends(get_db)):
    dataset = db.query(Dataset).filter(Dataset.id == dataset_id).first()
    model_meta = db.query(ModelMeta).filter(ModelMeta.id == model_id).first()
    
    if not dataset or not model_meta:
        raise HTTPException(status_code=404, detail="Dataset or Model not found")
    
    mitigation_results = bias_engine.mitigate_threshold(dataset.filepath, model_meta.model_path, sensitive_column)
    return mitigation_results
