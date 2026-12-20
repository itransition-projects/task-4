from __future__ import annotations

import json
import urllib.error
import urllib.request
from typing import Any


class LlamaCppHttpEngine:
    def __init__(
        self,
        base_url: str,
        model_label: str = "qwen2.5-1.5b-instruct-q8_0.gguf",
        dtype: str = "Q8_0",
    ) -> None:
        self._base_url = base_url.rstrip("/")
        self.model_path = model_label
        self.device = "cpu-llamacpp"
        self.dtype = dtype

    def generate(
        self,
        prompt: str,
        *,
        max_new_tokens: int = 200,
        do_sample: bool = False,
        temperature: float = 0.55,
        top_p: float = 0.9,
    ) -> str:
        payload: dict[str, Any] = {
            "prompt": prompt,
            "n_predict": max_new_tokens,
            "temperature": temperature if do_sample else 0.0,
            "top_p": top_p,
            "repeat_penalty": 1.12 if do_sample else 1.0,
            "stop": ["<|im_end|>", "<|endoftext|>"],
            "cache_prompt": True,
            "stream": False,
        }
        body = json.dumps(payload).encode("utf-8")
        req = urllib.request.Request(
            f"{self._base_url}/completion",
            data=body,
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=120) as resp:
                data = json.loads(resp.read().decode("utf-8"))
        except urllib.error.URLError as exc:
            raise RuntimeError(f"llama.cpp server unreachable: {exc}") from exc

        raw = str(data.get("content", ""))
        for stop_tok in ("<|im_end|>", "<|endoftext|>"):
            idx = raw.find(stop_tok)
            if idx != -1:
                raw = raw[:idx]
        return raw.strip()
