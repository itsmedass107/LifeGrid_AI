"""
LifeGrid AI — Edge AI Emergency Intelligence Platform
Backend entrypoint. Wires together the database, all routers, the
WebSocket endpoint, and the background sensor simulation loop.

Run with:  uvicorn app.main:app --reload
"""
import asyncio
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.database.session import Base, engine, SessionLocal
from app.database.seed import run_seed
from app.hardware.simulator import simulation_loop

from app.routers import auth, devices, incidents, analytics, admin, dashboard, ws

import app.models  # noqa: F401 — ensures all models are registered on Base before create_all


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        run_seed(db)
    finally:
        db.close()

    task = asyncio.create_task(simulation_loop())
    yield
    task.cancel()
    try:
        await task
    except asyncio.CancelledError:
        pass


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="Edge AI Emergency Intelligence Platform — sensor fusion, explainable AI, realtime incident response.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(dashboard.router)
app.include_router(devices.router)
app.include_router(incidents.router)
app.include_router(analytics.router)
app.include_router(admin.router)
app.include_router(ws.router)


@app.get("/")
def root():
    return {
        "app": settings.app_name,
        "version": settings.app_version,
        "status": "operational",
        "docs": "/docs",
    }


@app.get("/api/health")
def health():
    return {"status": "ok"}
