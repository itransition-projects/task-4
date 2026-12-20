from __future__ import annotations

import threading
from typing import Any

import torch
from transformers import AutoModelForCausalLM, AutoTokenizer


class HuggingFaceLlmEngine:
    def __init__(
        self,
        model_path: str,
        *,
        device: str = "auto",
        dtype: str = "auto",
    ) -> None:
        if device == "auto":
            resolved_device = "cuda" if torch.cuda.is_available() else "cpu"
        else:
            resolved_device = device

        if dtype == "auto":
            resolved_dtype = torch.bfloat16 if resolved_device == "cuda" else torch.float32
        elif dtype == "bfloat16":
            resolved_dtype = torch.bfloat16
        elif dtype == "float16":
            resolved_dtype = torch.float16
        else:
            resolved_dtype = torch.float32

        self.model_path = model_path
        self.device = resolved_device
        self.dtype = str(resolved_dtype)
        self._lock = threading.Lock()

        self._tokenizer = AutoTokenizer.from_pretrained(model_path, local_files_only=True)
        if self._tokenizer.pad_token is None:
            self._tokenizer.pad_token = self._tokenizer.eos_token

        self._model = AutoModelForCausalLM.from_pretrained(
            model_path,
            dtype=resolved_dtype,
            device_map=resolved_device,
            low_cpu_mem_usage=True,
            use_kernels=False,
            local_files_only=True,
        )
        self._model.eval()
        self._im_end_id = self._tokenizer.encode("<|im_end|>", add_special_tokens=False)[0]

    def generate(
        self,
        prompt: str,
        *,
        max_new_tokens: int = 160,
        do_sample: bool = False,
        temperature: float = 0.25,
        top_p: float = 0.9,
    ) -> str:
        inputs = self._tokenizer(
            prompt,
            return_tensors="pt",
            add_special_tokens=False,
        ).to(self.device)

        gen_kwargs: dict[str, Any] = {
            "max_new_tokens": max_new_tokens,
            "do_sample": do_sample,
            "eos_token_id": self._im_end_id,
            "pad_token_id": self._tokenizer.pad_token_id,
        }
        if do_sample:
            gen_kwargs["temperature"] = temperature
            gen_kwargs["top_p"] = top_p
            gen_kwargs["repetition_penalty"] = 1.05

        with self._lock, torch.no_grad():
            output = self._model.generate(**inputs, **gen_kwargs)

        raw = self._tokenizer.decode(
            output[0][inputs["input_ids"].shape[1]:],
            skip_special_tokens=False,
        )
        for stop_tok in ("<|im_end|>", "<|endoftext|>"):
            idx = raw.find(stop_tok)
            if idx != -1:
                raw = raw[:idx]
        return raw.strip()
