from __future__ import annotations

from typing import Any

from pydantic import BaseModel, Field


class ChatHistoryTurn(BaseModel):
    user: str = Field(..., min_length=1, max_length=500)
    assistant: str = Field(..., min_length=1, max_length=1000)


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=1000)
    moves: list[str] = Field(
        default_factory=lambda: ["Rock", "Paper", "Scissors"],
        description="Active odd-length move list (>= 3 unique non-empty names).",
    )
    history: list[ChatHistoryTurn] = Field(
        default_factory=list,
        max_length=6,
        description="Optional short conversation history for follow-up questions.",
    )
    temperature: float | None = Field(default=None, ge=0.0, le=1.2)


class ChatResponse(BaseModel):
    reply: str
    toolUsed: str | None = None
    toolCall: str | None = None
    toolResult: str | None = None
    toolPayload: dict[str, Any] | None = None


class MoveQueryRequest(BaseModel):
    moves: list[str]
    move: str


class CompareRequest(BaseModel):
    moves: list[str]
    moveA: str
    moveB: str


class ListMovesRequest(BaseModel):
    moves: list[str]


class HealthResponse(BaseModel):
    status: str
    model: str
    device: str
    dtype: str
