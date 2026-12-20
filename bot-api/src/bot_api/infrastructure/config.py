from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv

load_dotenv()

PROJECT_ROOT = Path(__file__).resolve().parents[3]
DEFAULT_MODEL_PATH = PROJECT_ROOT / "model" / "hex03-qwen2.5-1.5b-v3"


@dataclass(frozen=True)
class Settings:
    model_path: str
    device: str
    dtype: str
    max_new_tokens: int
    default_temperature: float
    cors_origins: list[str]
    host: str
    port: int


def load_settings() -> Settings:
    raw_origins = os.getenv("CORS_ORIGINS", "*")
    origins = [o.strip() for o in raw_origins.split(",") if o.strip()] or ["*"]
    return Settings(
        model_path=os.getenv("MODEL_PATH", str(DEFAULT_MODEL_PATH)),
        device=os.getenv("MODEL_DEVICE", "auto"),
        dtype=os.getenv("MODEL_DTYPE", "auto"),
        max_new_tokens=int(os.getenv("MAX_NEW_TOKENS", "160")),
        default_temperature=float(os.getenv("DEFAULT_TEMPERATURE", "0.25")),
        cors_origins=origins,
        host=os.getenv("HOST", "0.0.0.0"),
        port=int(os.getenv("PORT", "7860")),
    )
