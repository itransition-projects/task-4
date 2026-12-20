FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PYTHONPATH=/app/src \
    MODEL_PATH=/app/model/hex03-qwen2.5-1.5b-v3 \
    MODEL_DEVICE=cpu \
    MODEL_DTYPE=bfloat16 \
    OMP_NUM_THREADS=2 \
    MKL_NUM_THREADS=2 \
    HOST=0.0.0.0 \
    PORT=7860

WORKDIR /app

COPY --from=ghcr.io/astral-sh/uv:latest /uv /uvx /bin/

RUN uv pip install --system --no-cache \
    --extra-index-url https://download.pytorch.org/whl/cpu \
    "torch>=2.6.0" \
    "fastapi>=0.115.0" \
    "uvicorn[standard]>=0.30.0" \
    "pydantic>=2.9.0" \
    "python-dotenv>=1.0.1" \
    "transformers>=4.45.0" \
    "safetensors>=0.4.5" \
    "accelerate>=1.0.0"

COPY src ./src

RUN mkdir -p /app/model && useradd -m -u 1000 appuser && chown -R appuser:appuser /app
USER appuser

EXPOSE 7860

CMD ["uvicorn", "bot_api.presentation.main:app", "--host", "0.0.0.0", "--port", "7860"]
