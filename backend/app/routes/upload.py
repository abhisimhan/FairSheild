from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from sqlalchemy.orm import Session
from ..db.database import get_db
from ..models import Dataset
import os
import shutil
import pandas as pd

router = APIRouter()

UPLOAD_DIR = "/tmp/datasets" if os.environ.get("VERCEL") else "datasets"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/upload")
async def upload_dataset(file: UploadFile = File(...), db: Session = Depends(get_db)):
    file_path = os.path.join(UPLOAD_DIR, file.filename)
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    db_dataset = Dataset(filename=file.filename, filepath=file_path)
    db.add(db_dataset)
    db.commit()
    db.refresh(db_dataset)
    
    return {"dataset_id": db_dataset.id, "filename": db_dataset.filename}

@router.get("/datasets")
async def list_datasets(db: Session = Depends(get_db)):
    return db.query(Dataset).all()

@router.get("/dataset/{dataset_id}/columns")
async def get_dataset_columns(dataset_id: int, db: Session = Depends(get_db)):
    dataset = db.query(Dataset).filter(Dataset.id == dataset_id).first()
    if not dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")
    
    try:
        df = pd.read_csv(dataset.filepath)
        cat_cols = df.select_dtypes(include=['object', 'category']).columns.tolist()
        cat_cols = [c for c in cat_cols if c.lower() not in ['label', 'loan_approved', 'is_fraud']]
        return {"columns": cat_cols}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
