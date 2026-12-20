from __future__ import annotations

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from bot_api.application.chat_use_case import ChatOrchestratorUseCase
from bot_api.application.interfaces import LlmEngine
from bot_api.domain.rules import GameRulesService
from bot_api.infrastructure.config import load_settings
from bot_api.infrastructure.llamacpp_engine import LlamaCppHttpEngine
from bot_api.infrastructure.tag_parser import RegexToolCallParser
from bot_api.presentation.routes import router


def _build_engine(settings) -> LlmEngine:
    if settings.llm_backend == "llamacpp":
        dtype_label = settings.dtype if settings.dtype != "auto" else "Q8_0"
        return LlamaCppHttpEngine(
            settings.llamacpp_url,
            model_label=settings.model_path,
            dtype=dtype_label,
        )
    from bot_api.infrastructure.hf_engine import HuggingFaceLlmEngine

    return HuggingFaceLlmEngine(
        settings.model_path,
        device=settings.device,
        dtype=settings.dtype,
    )


def create_app() -> FastAPI:
    settings = load_settings()

    @asynccontextmanager
    async def lifespan(app: FastAPI) -> AsyncIterator[None]:
        engine = _build_engine(settings)
        rules = GameRulesService()
        parser = RegexToolCallParser()
        app.state.settings = settings
        app.state.engine = engine
        app.state.rules = rules
        app.state.chat_use_case = ChatOrchestratorUseCase(
            llm=engine,
            parser=parser,
            rules=rules,
            max_new_tokens=settings.max_new_tokens,
            default_temperature=settings.default_temperature,
        )
        yield

    app = FastAPI(
        title="HEX-03 Chatbot API",
        description="Clean Architecture FastAPI service for RPS: Cyber Duel (Task #4).",
        version="1.0.0",
        lifespan=lifespan,
    )
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=False,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    app.include_router(router)
    return app


app = create_app()
