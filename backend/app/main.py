from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .db.database import engine, Base
from .routes import upload, train, predict, bias, mitigate

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="FairShield API")

# CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(upload.router, tags=["Upload"])
app.include_router(train.router, tags=["Train"])
app.include_router(predict.router, tags=["Predict"])
app.include_router(bias.router, tags=["Bias"])
app.include_router(mitigate.router, tags=["Mitigate"])

@app.get("/")
async def root():
    return {"message": "Welcome to FairShield API"}
