from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..db.database import get_db
from ..models import Dataset, ModelMeta
from ..services.ml_model import MLService

router = APIRouter()
ml_service = MLService()

@router.post("/train")
async def train_model(dataset_id: int, db: Session = Depends(get_db)):
    dataset = db.query(Dataset).filter(Dataset.id == dataset_id).first()
    if not dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")
    
    metrics, model_path = ml_service.train(dataset.filepath)
    
    db_model = ModelMeta(
        dataset_id=dataset_id,
        accuracy=metrics["accuracy"],
        precision=metrics["precision"],
        recall=metrics["recall"],
        model_path=model_path
    )
    db.add(db_model)
    db.commit()
    db.refresh(db_model)
    
    return {
        "model_id": db_model.id,
        "accuracy": db_model.accuracy,
        "precision": db_model.precision,
        "recall": db_model.recall
    }

@router.get("/models")
async def list_models(db: Session = Depends(get_db)):
    return db.query(ModelMeta).all()
