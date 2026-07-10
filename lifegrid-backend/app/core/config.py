"""
Central application configuration.
All environment-driven settings live here so no other module hardcodes
secrets, URLs, or tunables. Import `settings` everywhere else.
"""
from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    app_name: str = "LifeGrid AI"
    app_version: str = "1.0.0"

    # Security
    secret_key: str = "lifegrid-dev-secret-change-in-production-9f8a7d6c5b4e3f2a1"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60 * 12  # 12 hours

    # Database
    database_url: str = "sqlite:///./lifegrid.db"

    # CORS
    cors_origins: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
    ]

    # Simulator / Edge AI
    simulator_interval_seconds: float = 2.0
    simulator_enabled: bool = True

    # Qualcomm / Edge AI benchmark display values (representative of on-device inference)
    edge_model_name: str = "LifeGrid-FusionNet-v2.3 (Snapdragon-optimized)"
    edge_model_version: str = "2.3.1"

    class Config:
        env_file = ".env"


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
