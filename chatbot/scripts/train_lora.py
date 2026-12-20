"""LoRA (bf16) SFT training script for HEX-03 (LIVE-AI) on Qwen2.5-1.5B-Instruct."""

from __future__ import annotations

import argparse
import json
import math
from pathlib import Path
from typing import Any

import torch
from peft import LoraConfig, get_peft_model
from torch.utils.data import Dataset
from transformers import (
    AutoModelForCausalLM,
    AutoTokenizer,
    Trainer,
    TrainingArguments,
    set_seed,
)

CHATBOT_DIR = Path(__file__).resolve().parent.parent
DEFAULT_BASE_MODEL = CHATBOT_DIR / "models" / "base" / "Qwen2.5-1.5B-Instruct"
DEFAULT_TRAIN_FILE = CHATBOT_DIR / "data" / "processed" / "sft_train.jsonl"
DEFAULT_EVAL_FILE = CHATBOT_DIR / "data" / "eval" / "sft_eval.jsonl"
DEFAULT_OUTPUT_DIR = CHATBOT_DIR / "models" / "adapters" / "hex03-qwen2.5-1.5b-lora"
DEFAULT_CHECKPOINT_DIR = CHATBOT_DIR / "outputs" / "lora_checkpoints"


class PromptCompletionDataset(Dataset):
    """Pre-tokenized dataset with completion-only labels (prompt masked to -100)."""

    def __init__(self, jsonl_path: Path, tokenizer: Any, max_length: int) -> None:
        self.samples: list[dict[str, list[int]]] = []
        self.prompt_lengths: list[int] = []

        with jsonl_path.open("r", encoding="utf-8") as f:
            for line_no, raw in enumerate(f, 1):
                row = json.loads(raw)
                prompt_ids = tokenizer.encode(row["prompt"], add_special_tokens=False)
                comp_ids = tokenizer.encode(row["completion"], add_special_tokens=False)

                input_ids = (prompt_ids + comp_ids)[:max_length]
                labels = ([-100] * len(prompt_ids) + comp_ids)[:max_length]
                attention_mask = [1] * len(input_ids)

                if not any(tok != -100 for tok in labels):
                    raise ValueError(
                        f"{jsonl_path}:{line_no} ({row.get('id')}) has zero unmasked target tokens!"
                    )

                self.samples.append(
                    {
                        "input_ids": input_ids,
                        "attention_mask": attention_mask,
                        "labels": labels,
                    }
                )
                self.prompt_lengths.append(min(len(prompt_ids), max_length))

    def __len__(self) -> int:
        return len(self.samples)

    def __getitem__(self, idx: int) -> dict[str, list[int]]:
        return self.samples[idx]


class CompletionDataCollator:
    """Right-pad input_ids, attention_mask, and labels (-100) to multiple of 8."""

    def __init__(self, pad_token_id: int, pad_to_multiple_of: int = 8) -> None:
        self.pad_token_id = pad_token_id
        self.pad_to_multiple_of = pad_to_multiple_of

    def __call__(self, features: list[dict[str, list[int]]]) -> dict[str, torch.Tensor]:
        max_len = max(len(f["input_ids"]) for f in features)
        if self.pad_to_multiple_of:
            max_len = math.ceil(max_len / self.pad_to_multiple_of) * self.pad_to_multiple_of

        batch_input_ids: list[list[int]] = []
        batch_attention_mask: list[list[int]] = []
        batch_labels: list[list[int]] = []

        for f in features:
            pad_len = max_len - len(f["input_ids"])
            batch_input_ids.append(f["input_ids"] + [self.pad_token_id] * pad_len)
            batch_attention_mask.append(f["attention_mask"] + [0] * pad_len)
            batch_labels.append(f["labels"] + [-100] * pad_len)

        return {
            "input_ids": torch.tensor(batch_input_ids, dtype=torch.long),
            "attention_mask": torch.tensor(batch_attention_mask, dtype=torch.long),
            "labels": torch.tensor(batch_labels, dtype=torch.long),
        }


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="LoRA SFT training for HEX-03 Qwen2.5-1.5B-Instruct")
    parser.add_argument("--base-model", type=Path, default=DEFAULT_BASE_MODEL)
    parser.add_argument("--train-file", type=Path, default=DEFAULT_TRAIN_FILE)
    parser.add_argument("--eval-file", type=Path, default=DEFAULT_EVAL_FILE)
    parser.add_argument("--output-dir", type=Path, default=DEFAULT_OUTPUT_DIR)
    parser.add_argument("--checkpoint-dir", type=Path, default=DEFAULT_CHECKPOINT_DIR)
    parser.add_argument("--epochs", type=int, default=3)
    parser.add_argument("--lr", type=float, default=2e-4)
    parser.add_argument("--batch-size", type=int, default=4)
    parser.add_argument("--grad-accum", type=int, default=4)
    parser.add_argument("--max-length", type=int, default=512)
    parser.add_argument("--lora-r", type=int, default=16)
    parser.add_argument("--lora-alpha", type=int, default=32)
    parser.add_argument("--lora-dropout", type=float, default=0.05)
    parser.add_argument("--warmup-steps", type=int, default=30)
    parser.add_argument("--eval-steps", type=int, default=100)
    parser.add_argument("--save-steps", type=int, default=100)
    parser.add_argument("--seed", type=int, default=42)
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    set_seed(args.seed)

    if not torch.cuda.is_available():
        raise RuntimeError("CUDA GPU is required for bf16 LoRA training.")

    print(f"GPU: {torch.cuda.get_device_name(0)}")
    print(f"Base model: {args.base_model}")
    print(f"Train file: {args.train_file}")
    print(f"Eval file:  {args.eval_file}")
    print(f"Output dir: {args.output_dir}")

    tokenizer = AutoTokenizer.from_pretrained(str(args.base_model), local_files_only=True)
    if tokenizer.pad_token is None:
        tokenizer.pad_token = tokenizer.eos_token
    tokenizer.padding_side = "right"

    train_dataset = PromptCompletionDataset(args.train_file, tokenizer, max_length=args.max_length)
    eval_dataset = PromptCompletionDataset(args.eval_file, tokenizer, max_length=args.max_length)
    print(f"Loaded datasets -> train={len(train_dataset)}, eval={len(eval_dataset)}")

    # Pre-flight masking check on sample 0
    s0 = train_dataset[0]
    masked_count = sum(1 for x in s0["labels"] if x == -100)
    target_ids = [x for x in s0["labels"] if x != -100]
    print(
        f"Pre-flight sample[0]: total_len={len(s0['input_ids'])}, "
        f"masked_prompt_tokens={masked_count}, target_tokens={len(target_ids)}"
    )
    print("Pre-flight sample[0] target:", repr(tokenizer.decode(target_ids, skip_special_tokens=False)))

    model = AutoModelForCausalLM.from_pretrained(
        str(args.base_model),
        dtype=torch.bfloat16,
        use_kernels=False,
        local_files_only=True,
    )
    model.config.use_cache = False

    lora_config = LoraConfig(
        r=args.lora_r,
        lora_alpha=args.lora_alpha,
        lora_dropout=args.lora_dropout,
        bias="none",
        task_type="CAUSAL_LM",
        target_modules=[
            "q_proj",
            "k_proj",
            "v_proj",
            "o_proj",
            "gate_proj",
            "up_proj",
            "down_proj",
        ],
    )
    model = get_peft_model(model, lora_config)
    model.enable_input_require_grads()
    model.print_trainable_parameters()

    args.checkpoint_dir.mkdir(parents=True, exist_ok=True)
    args.output_dir.mkdir(parents=True, exist_ok=True)

    training_args = TrainingArguments(
        output_dir=str(args.checkpoint_dir),
        num_train_epochs=args.epochs,
        per_device_train_batch_size=args.batch_size,
        per_device_eval_batch_size=args.batch_size,
        gradient_accumulation_steps=args.grad_accum,
        learning_rate=args.lr,
        lr_scheduler_type="cosine",
        warmup_steps=args.warmup_steps,
        weight_decay=0.01,
        max_grad_norm=1.0,
        bf16=True,
        gradient_checkpointing=True,
        gradient_checkpointing_kwargs={"use_reentrant": False},
        eval_strategy="steps",
        eval_steps=args.eval_steps,
        save_strategy="steps",
        save_steps=args.save_steps,
        save_total_limit=2,
        load_best_model_at_end=True,
        metric_for_best_model="eval_loss",
        greater_is_better=False,
        logging_steps=20,
        report_to="none",
        dataloader_num_workers=0,
        remove_unused_columns=False,
        seed=args.seed,
    )

    collator = CompletionDataCollator(pad_token_id=tokenizer.pad_token_id, pad_to_multiple_of=8)

    trainer = Trainer(
        model=model,
        args=training_args,
        train_dataset=train_dataset,
        eval_dataset=eval_dataset,
        data_collator=collator,
        processing_class=tokenizer,
    )

    train_result = trainer.train()
    eval_metrics = trainer.evaluate()

    print("\n=== TRAIN METRICS ===")
    print(json.dumps(train_result.metrics, indent=2))
    print("\n=== FINAL BEST EVAL METRICS ===")
    print(json.dumps(eval_metrics, indent=2))

    # Save best LoRA adapter + tokenizer
    trainer.model.save_pretrained(str(args.output_dir))
    tokenizer.save_pretrained(str(args.output_dir))

    metrics_payload = {
        "base_model": str(args.base_model),
        "train_file": str(args.train_file),
        "eval_file": str(args.eval_file),
        "hyperparams": {
            "epochs": args.epochs,
            "lr": args.lr,
            "batch_size": args.batch_size,
            "grad_accum": args.grad_accum,
            "effective_batch_size": args.batch_size * args.grad_accum,
            "max_length": args.max_length,
            "lora_r": args.lora_r,
            "lora_alpha": args.lora_alpha,
            "lora_dropout": args.lora_dropout,
            "warmup_steps": args.warmup_steps,
            "seed": args.seed,
            "dtype": "bfloat16",
        },
        "train_metrics": train_result.metrics,
        "eval_metrics": eval_metrics,
        "best_model_checkpoint": trainer.state.best_model_checkpoint,
        "log_history": trainer.state.log_history,
    }
    metrics_path = args.output_dir / "training_metrics.json"
    metrics_path.write_text(json.dumps(metrics_payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\nSaved best LoRA adapter and metrics to: {args.output_dir}")


if __name__ == "__main__":
    main()
