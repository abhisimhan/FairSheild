from sqlalchemy import Column, Integer, String, Float, DateTime
from datetime import datetime
from .db.database import Base

class Dataset(Base):
    __tablename__ = "datasets"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String)
    filepath = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)

class ModelMeta(Base):
    __tablename__ = "models"

    id = Column(Integer, primary_key=True, index=True)
    dataset_id = Column(Integer)
    accuracy = Column(Float)
    precision = Column(Float)
    recall = Column(Float)
    model_path = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
