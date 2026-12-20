"""Merge a trained HEX-03 LoRA adapter into the base Qwen2.5-1.5B-Instruct model."""

from __future__ import annotations

import argparse
import shutil
from pathlib import Path

import torch
from peft import PeftModel
from transformers import AutoModelForCausalLM, AutoTokenizer

CHATBOT_DIR = Path(__file__).resolve().parent.parent
DEFAULT_BASE_MODEL = CHATBOT_DIR / "models" / "base" / "Qwen2.5-1.5B-Instruct"
DEFAULT_ADAPTER_DIR = CHATBOT_DIR / "models" / "adapters" / "hex03-qwen2.5-1.5b-lora-v3"
DEFAULT_OUTPUT_DIR = CHATBOT_DIR / "models" / "merged" / "hex03-qwen2.5-1.5b-v3"


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Merge HEX-03 LoRA adapter into standalone HuggingFace model.")
    parser.add_argument("--base-model", type=Path, default=DEFAULT_BASE_MODEL)
    parser.add_argument("--adapter-dir", type=Path, default=DEFAULT_ADAPTER_DIR)
    parser.add_argument("--output-dir", type=Path, default=DEFAULT_OUTPUT_DIR)
    parser.add_argument("--dtype", choices=["bfloat16", "float16"], default="bfloat16")
    parser.add_argument("--overwrite", action="store_true", help="Remove existing output-dir before saving.")
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    torch_dtype = torch.bfloat16 if args.dtype == "bfloat16" else torch.float16

    if not args.base_model.exists():
        raise FileNotFoundError(f"Base model not found: {args.base_model}")
    if not args.adapter_dir.exists():
        raise FileNotFoundError(f"Adapter not found: {args.adapter_dir}")

    if args.output_dir.exists():
        if args.overwrite:
            shutil.rmtree(args.output_dir)
        elif any(args.output_dir.iterdir()):
            raise FileExistsError(
                f"Output directory is not empty: {args.output_dir}. Pass --overwrite to replace."
            )
    args.output_dir.mkdir(parents=True, exist_ok=True)

    print(f"Base model:  {args.base_model}")
    print(f"Adapter dir: {args.adapter_dir}")
    print(f"Output dir:  {args.output_dir}")
    print(f"Dtype:       {args.dtype}")

    tokenizer = AutoTokenizer.from_pretrained(str(args.adapter_dir), local_files_only=True)
    if tokenizer.pad_token is None:
        tokenizer.pad_token = tokenizer.eos_token

    # Load on CPU so merge never risks GPU memory overhead on large checkpoints
    base_model = AutoModelForCausalLM.from_pretrained(
        str(args.base_model),
        dtype=torch_dtype,
        device_map="cpu",
        use_kernels=False,
        local_files_only=True,
    )
    peft_model = PeftModel.from_pretrained(base_model, str(args.adapter_dir), local_files_only=True)

    print("Merging LoRA weights into base model ...")
    merged_model = peft_model.merge_and_unload()
    merged_model.config.use_cache = True

    print(f"Saving merged model and tokenizer to {args.output_dir} ...")
    merged_model.save_pretrained(str(args.output_dir), safe_serialization=True, max_shard_size="4GB")
    tokenizer.save_pretrained(str(args.output_dir))

    total_bytes = sum(p.stat().st_size for p in args.output_dir.rglob("*") if p.is_file())
    print(f"Done! Merged model size: {total_bytes / (1024**3):.2f} GB")


if __name__ == "__main__":
    main()
