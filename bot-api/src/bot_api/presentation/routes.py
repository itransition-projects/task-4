from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Request

from bot_api.application.chat_use_case import ChatOrchestratorUseCase
from bot_api.application.interfaces import LlmEngine, RulesPort
from bot_api.domain.entities import MoveValidationError, ToolCall
from bot_api.presentation.schemas import (
    ChatRequest,
    ChatResponse,
    CompareRequest,
    HealthResponse,
    ListMovesRequest,
    MoveQueryRequest,
)

router = APIRouter()


def get_engine(request: Request) -> LlmEngine:
    return request.app.state.engine


def get_rules(request: Request) -> RulesPort:
    return request.app.state.rules


def get_chat_use_case(request: Request) -> ChatOrchestratorUseCase:
    return request.app.state.chat_use_case


@router.get("/health", response_model=HealthResponse, tags=["system"])
def health(engine: LlmEngine = Depends(get_engine)) -> HealthResponse:
    return HealthResponse(
        status="ok",
        model=engine.model_path,
        device=engine.device,
        dtype=engine.dtype,
    )


@router.post("/api/chat", response_model=ChatResponse, tags=["chat"])
def chat(
    body: ChatRequest,
    use_case: ChatOrchestratorUseCase = Depends(get_chat_use_case),
) -> ChatResponse:
    history_pairs = [(turn.user, turn.assistant) for turn in body.history] or None
    try:
        turn = use_case.execute(
            body.message,
            body.moves,
            history=history_pairs,
            temperature=body.temperature,
        )
    except MoveValidationError as exc:
        raise HTTPException(status_code=400, detail={"error": exc.code, "message": exc.message}) from exc
    except ValueError as exc:
        raise HTTPException(status_code=400, detail={"error": "INVALID_REQUEST", "message": str(exc)}) from exc

    return ChatResponse(
        reply=turn.reply,
        toolUsed=turn.tool_used,
        toolCall=turn.tool_call,
        toolResult=turn.tool_result,
        toolPayload=turn.tool_payload,
    )


def _run_tool(rules: RulesPort, moves: list[str], call: ToolCall) -> dict[str, Any]:
    try:
        return rules.execute_tool(moves, call).payload
    except MoveValidationError as exc:
        raise HTTPException(status_code=400, detail={"error": exc.code, "message": exc.message}) from exc


@router.post("/api/tools/what-beats", tags=["tools"])
def what_beats(
    body: MoveQueryRequest,
    rules: RulesPort = Depends(get_rules),
) -> dict[str, Any]:
    return _run_tool(rules, body.moves, ToolCall("WHAT_BEATS", f'<CALL:WHAT_BEATS move="{body.move}">', {"move": body.move}))


@router.post("/api/tools/what-defeats", tags=["tools"])
def what_defeats(
    body: MoveQueryRequest,
    rules: RulesPort = Depends(get_rules),
) -> dict[str, Any]:
    return _run_tool(rules, body.moves, ToolCall("WHAT_DEFEATS", f'<CALL:WHAT_DEFEATS move="{body.move}">', {"move": body.move}))


@router.post("/api/tools/compare", tags=["tools"])
def compare(
    body: CompareRequest,
    rules: RulesPort = Depends(get_rules),
) -> dict[str, Any]:
    return _run_tool(rules, body.moves, ToolCall("COMPARE", f'<CALL:COMPARE a="{body.moveA}" b="{body.moveB}">', {"a": body.moveA, "b": body.moveB}))


@router.post("/api/tools/list-moves", tags=["tools"])
def list_moves(
    body: ListMovesRequest,
    rules: RulesPort = Depends(get_rules),
) -> dict[str, Any]:
    return _run_tool(rules, body.moves, ToolCall("LIST_MOVES", "<CALL:LIST_MOVES>", {}))
