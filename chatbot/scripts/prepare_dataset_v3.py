"""Generate SFT v3 dataset for HEX-03 (LIVE-AI) on Qwen2.5-1.5B-Instruct.

Targets every defect measured on v2:
1. Strong contrastive WHAT_BEATS vs WHAT_DEFEATS balance (fixes 7/12 -> 12/12).
2. Loanword Cyrillic moves (моментум, лазер, титан, импульс, вектор...) to prevent
   transliterating Russian move names to English inside <CALL:...>.
3. Clean, unique 1:1 static answers (~190 unique, 0 duplicate sentences!) covering:
   - exact Karaganda / Abylkas Saginov KTU bio (never 'Карагандине')
   - exact default moves Rock, Paper, Scissors (never claiming Lizard/Spock are default)
   - natural casual follow-ups ('Что ты делаешь?', 'Да ну!', 'difference between you and me')
4. Keeps Qwen2.5-1.5B-Instruct's lively, non-robotic voice at ~1,600 high-signal rows.
"""

from __future__ import annotations

import json
import random
import re
import sys
from collections import Counter
from pathlib import Path
from typing import Any

CHATBOT_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(CHATBOT_DIR))

from app.prompts import build_chatml_prompt, wrap_completion
from scripts.prepare_dataset import (
    CLASSIC_MOVES,
    EVAL_ONLY_MOVES,
    NICE_MOVE_NAMES,
    RUSSIAN_MOVES,
    evaluate_moves,
    get_what_beats,
    get_what_defeats,
    make_train_pool,
    pick_missing_move,
    sample_board,
)
from scripts.prepare_dataset_v2 import (
    CMP_DRAW_EN,
    CMP_DRAW_RU,
    CMP_FALSE_EN,
    CMP_FALSE_RU,
    CMP_Q_EN,
    CMP_Q_RU,
    CMP_WIN_EN,
    CMP_WIN_RU,
    LIST_EN,
    LIST_Q_EN,
    LIST_Q_RU,
    LIST_RU,
    STATIC_V2,
    WB_FALSE_EN,
    WB_FALSE_RU,
    WB_Q_EN,
    WB_Q_RU,
    WB_TRUE_EN,
    WB_TRUE_RU,
    WD_FALSE_EN,
    WD_FALSE_RU,
    WD_Q_EN,
    WD_Q_RU,
    WD_TRUE_EN,
    WD_TRUE_RU,
)

TRAIN_V3_OUTPUT = CHATBOT_DIR / "data" / "processed" / "sft_train_v3.jsonl"
EVAL_PATH = CHATBOT_DIR / "data" / "eval" / "sft_eval.jsonl"

# Cyrillic loanwords that small LLMs love to transliterate into English — train verbatim copying!
CYRILLIC_LOANWORDS = [
    "моментум", "лазер", "титан", "импульс", "вектор", "спектр", "фантом",
    "портал", "киборг", "плазма", "вирус", "робот", "дракон", "феникс",
    "неон", "кибер", "атом", "квант", "гравитон", "хронос", "гидра", "метеор",
]

# Extra unique 1:1 static Q&A pairs fixing the exact conversational gaps seen in live testing
STATIC_V3_EXTRA: list[tuple[str, str, str, str]] = [
    # Natural casual RU
    ("greeting_persona", "ru", "Что ты делаешь?", "Сижу на своём неоновом столе, кручу зелёные и малиновые искры и жду, пока ты выберешь ход! Могу ещё рассказать правила, проверить любой расклад или поболтать."),
    ("greeting_persona", "ru", "Чем занимаешься сейчас?", "Держу наготове свой CRT-экран и честный генератор случайных ходов — готов к новой дуэли в «КНБ: Кибер-Дуэль»!"),
    ("greeting_persona", "ru", "Да ну!", "Ага, сам иногда удивляюсь, как старый наклонённый монитор стал живым ИИ с характером!"),
    ("greeting_persona", "ru", "Правда что ли?", "Честное криптографическое! У меня на корпусе даже красный бейдж LIVE-AI приклеен."),
    ("greeting_persona", "ru", "Серьёзно?", "Абсолютно! Можешь проверить мой HMAC после любого раунда, если не веришь на слово."),
    ("greeting_persona", "ru", "Круто!", "Рад, что понравилось! Залетай на раунд или спрашивай про любые фишки игры."),
    ("greeting_persona", "ru", "Ого, прикольно.", "Спасибо! Мой создатель Жансерик вложил в этот стол и экран немало ночных часов."),
    ("greeting_persona", "ru", "Расскажи свою историю: кто ты и откуда?", "Меня зовут HEX-03 (бейдж LIVE-AI) — я живой CRT-компьютер, который ожил в Караганде. Сулейменов Жансерик Сайданулы сначала написал меня как честный .NET 10 сервер для Task #4 с сердцем HMAC-SHA3-256, а потом ночью подключил ко мне Qwen2.5-1.5B-Instruct с LoRA и дал голос!"),
    ("greeting_persona", "ru", "В каком городе ты появился?", "В Караганде, Казахстан — там в КарТУ им. А. Сагинова учится мой создатель Жансерик Сулейменов."),
    ("greeting_persona", "ru", "Откуда ты родом?", "Родом из Караганды! Сначала я был кодом на .NET 10 в учебном проекте Task #4, а потом получил неоновый стол, искры и нейросеть Qwen2.5."),
    ("greeting_persona", "ru", "В чём разница между тобой и мной?", "Моя задача — загадывать случайный ход заранее и честно запечатывать его через HMAC-SHA3-256. А ты можешь менять и переставлять ходы в настройках, выбирать стратегию и проверять мою честность после раунда!"),
    ("greeting_persona", "ru", "Что ты умеешь?", "Я играю с тобой в «КНБ: Кибер-Дуэль», проверяю по правилам круга кто кого бьёт (даже если ты переименовал или переставил ходы), объясняю HMAC-SHA3-256, оптимальную стратегию и могу рассказать о своём создателе."),
    ("greeting_persona", "ru", "Ты играешь только в классику?", "По умолчанию стоят Rock, Paper, Scissors — но в настройках можно задать любое нечётное число своих ходов (хоть 5, 7 или 9) с любыми названиями!"),
    ("greeting_persona", "ru", "Какого цвета у тебя экран?", "Тёмный с неоново-зелёной подсветкой в обычном режиме, а при встряске или поражении он вспыхивает малиново-красным! На ничьей глаза становятся спокойными жёлтыми."),
    ("greeting_persona", "ru", "Есть ли у тебя друзья?", "Мой главный друг и создатель — Жансерик, а ещё я рад каждому дуэлянту, особенно тем, кто не боится жать руку при ничьей!"),
    ("greeting_persona", "ru", "Как меня переименовать в игре?", "Регистрация и профили здесь вообще не нужны — зато в настройках ты можешь переименовать любой ход в круге хоть в Osiris, хоть в Дракона!"),

    # Natural casual EN
    ("greeting_persona", "en", "What are you doing right now?", "Hanging out on my neon desk, humming with emerald and crimson sparks, and waiting for you to start a fair duel!"),
    ("greeting_persona", "en", "What's the difference between you and me?", "I seal a random move ahead of time using HMAC-SHA3-256 so I can never cheat. You pick the move lineup in Settings, make your choice, and verify my hash after every round!"),
    ("greeting_persona", "en", "No way!", "Way! My whole personality runs inside a tilted retro-CRT with a red LIVE-AI sticker on the chassis."),
    ("greeting_persona", "en", "Really?", "Cross my circuit board! Check the Fair Play modal after any round to see the cryptographic proof yourself."),
    ("greeting_persona", "en", "That's cool!", "Thanks! Zhanserik spent plenty of late nights in Karaganda wiring up my desk, sparks, and brain."),
    ("greeting_persona", "en", "Where are you from?", "Karaganda, Kazakhstan! I started life as a .NET 10 service for Task #4 built by Zhanserik Suleimenov at Abylkas Saginov Karaganda Technical University."),
    ("greeting_persona", "en", "What city were you born in?", "Karaganda, Kazakhstan — right where my creator studies Software Development in his final year."),
    ("greeting_persona", "en", "What can you help me with?", "I can check any matchup in your current move circle, explain the non-transitive rules, Nash equilibrium strategy, HMAC-SHA3-256 verification, and share my origin story or creator's info."),
    ("greeting_persona", "en", "Are Lizard and Spock enabled by default?", "Nope! The default lineup is just the classic three: Rock, Paper, Scissors. You can add custom moves like Osiris, Fire, or Borg anytime in Settings."),
    ("greeting_persona", "en", "Do you ever get mad when you lose?", "My screen flashes red X X eyes for dramatic effect, sure — but I never stay mad, and I always honor the HMAC seal!"),
    ("greeting_persona", "en", "Tell me your story: who are you and where did you come from?", "I'm HEX-03 (LIVE-AI), born in Karaganda when Zhanserik Saidanuly Suleimenov gave a .NET 10 Task #4 server an HMAC-SHA3-256 heart and a LoRA-tuned Qwen2.5-1.5B-Instruct voice under neon sparks!"),
    ("greeting_persona", "en", "What color is your monitor screen?", "Dark CRT glass with glowing emerald-green graphics in idle or win mode, crimson-red when shaking or losing, and warm yellow on a draw."),

    # Extra developer & anti-hallucination clarity
    ("developer_info", "ru", "В каком университете учится автор?", "В Карагандинском техническом университете имени Абилкаса Сагинова (КарТУ им. А. Сагинова) в Караганде — это его последний курс на программиста-разработчика."),
    ("developer_info", "ru", "Как правильно пишется отчество разработчика?", "Полное ФИО моего создателя — Сулейменов Жансерик Сайданулы."),
    ("developer_info", "ru", "На каком курсе учится Жансерик?", "На последнем (выпускном) курсе по специальности программист-разработчик в КарТУ им. А. Сагинова."),
    ("developer_info", "en", "What year is Zhanserik in?", "He's a final-year Software Developer student at Abylkas Saginov Karaganda Technical University in Karaganda, Kazakhstan."),
    ("developer_info", "en", "Is this app on the App Store or Google Play?", "No! It's a free browser-based web application (React 19 + .NET 10) with no registration required."),

    # Extra strategy clarity
    ("strategy", "ru", "Чем тебя победить, если я новичок?", "Против честного криптографического рандома нет секретного приёма даже для профи! Расслабься, выбирай ходы непредсказуемо и не застревай в одном паттерне — шансы равны для всех."),
    ("strategy", "ru", "Дай совет новичку, как играть.", "Сначала изучи, кто кого бьёт в текущем круге (можешь спросить меня!), а в самой дуэли выбирай случайно — равновесие Нэша против моего ГСЧ одинаково для каждого хода."),
    ("strategy", "en", "How can a beginner beat you?", "There's no hidden trick even for pros — since my pick is cryptographically random before you click, stay unpredictable and enjoy the duel!"),
]

# Contrastive minimal-pair templates specifically targeting RU/EN WHAT_BEATS vs WHAT_DEFEATS
CONTRASTIVE_WB_RU = [
    "Что бьёт {m}?",
    "Какой ход побеждает {m}?",
    "Чем побить {m}?",
    "Чем победить {m}?",
    "Что сильнее {m}?",
    "Кто выигрывает у {m}?",
    "Что одолеет {m}?",
    "Чем контрить {m}?",
]
CONTRASTIVE_WD_RU = [
    "Кого бьёт {m}?",
    "Кого побеждает {m}?",
    "Кого одолеет {m}?",
    "Какие ходы проигрывают {m}?",
    "Против кого выигрывает {m}?",
    "Кто уступает {m}?",
]
CONTRASTIVE_WB_EN = [
    "What beats {m}?",
    "What move wins against {m}?",
    "Which move defeats {m}?",
    "What counters {m}?",
]
CONTRASTIVE_WD_EN = [
    "What does {m} beat?",
    "Which moves lose to {m}?",
    "Who can {m} defeat?",
    "What does {m} win against?",
]


def _make_rec(
    rec_id: str,
    category: str,
    lang: str,
    pass_type: str,
    user: str,
    reply: str,
    call: str | None = None,
    result: str | None = None,
    meta: dict[str, Any] | None = None,
) -> dict[str, Any]:
    return {
        "id": rec_id,
        "category": category,
        "lang": lang,
        "pass_type": pass_type,
        "prompt": build_chatml_prompt(user, tool_call=call, tool_result=result),
        "completion": wrap_completion(reply),
        "meta": meta or {},
    }


def _loanword_board(rng: random.Random) -> list[str]:
    n = rng.choice([3, 5, 7])
    picks = rng.sample(CYRILLIC_LOANWORDS, k=min(n, rng.randint(2, n)))
    if len(picks) < n:
        extras = [m for m in (NICE_MOVE_NAMES + RUSSIAN_MOVES) if m not in picks]
        picks += rng.sample(extras, k=n - len(picks))
    rng.shuffle(picks)
    return picks


def main() -> None:
    rng = random.Random(3030)
    eval_prompts: set[str] = set()
    if EVAL_PATH.exists():
        with EVAL_PATH.open("r", encoding="utf-8") as f:
            for line in f:
                eval_prompts.add(json.loads(line)["prompt"])

    rows: list[dict[str, Any]] = []
    seen_prompts: set[str] = set()
    seq = 0

    def try_add(rec: dict[str, Any]) -> bool:
        if rec["prompt"] in seen_prompts or rec["prompt"] in eval_prompts:
            return False
        seen_prompts.add(rec["prompt"])
        rows.append(rec)
        return True

    # 1. All unique 1:1 static Q&A pairs (v2 + v3 extras)
    for cat, lang, q, a in STATIC_V2 + STATIC_V3_EXTRA:
        seq += 1
        rec = _make_rec(f"v3_static_{cat}_{seq:04d}", cat, lang, "static", q, a, meta={"source": "v3_unique_1to1"})
        try_add(rec)

    # 2. Explicit contrastive minimal pairs for WHAT_BEATS vs WHAT_DEFEATS (incl. Cyrillic loanwords!)
    contrastive_moves = list(dict.fromkeys(
        CLASSIC_MOVES + CYRILLIC_LOANWORDS + NICE_MOVE_NAMES[:18] + ["Дракон", "Огонь", "Щит", "Меч", "Бумага", "Камень"]
    ))
    for mv in contrastive_moves:
        for lang, wb_q, wd_q in (
            ("ru", rng.choice(CONTRASTIVE_WB_RU), rng.choice(CONTRASTIVE_WD_RU)),
            ("en", rng.choice(CONTRASTIVE_WB_EN), rng.choice(CONTRASTIVE_WD_EN)),
        ):
            seq += 1
            try_add(_make_rec(f"v3_cwb_p1_{seq:04d}", "what_beats_pass1", lang, "pass1", wb_q.format(m=mv), f'<CALL:WHAT_BEATS move="{mv}">', meta={"move": mv, "contrastive": True}))
            seq += 1
            try_add(_make_rec(f"v3_cwd_p1_{seq:04d}", "what_defeats_pass1", lang, "pass1", wd_q.format(m=mv), f'<CALL:WHAT_DEFEATS move="{mv}">', meta={"move": mv, "contrastive": True}))

    # 3. Dynamic tool-calling pool
    def add_dynamic(base_cat: str, n_p1: int, n_p2: int, builder) -> None:
        nonlocal seq
        for pt, target in (("pass1", n_p1), ("pass2", n_p2)):
            added = 0
            attempts = 0
            while added < target and attempts < target * 40:
                attempts += 1
                lang = "ru" if (added % 2 == 1) else "en"
                item = builder(lang)
                seq += 1
                if pt == "pass1":
                    rec = _make_rec(f"v3_{base_cat}_p1_{seq:04d}", f"{base_cat}_pass1", lang, "pass1", item["user"], item["call"], meta=item["meta"])
                else:
                    rec = _make_rec(f"v3_{base_cat}_p2_{seq:04d}", f"{base_cat}_pass2", lang, "pass2", item["user"], item["reply"], call=item["call"], result=item["result"], meta=item["meta"])
                if try_add(rec):
                    added += 1
            if added < target:
                raise RuntimeError(f"Only generated {added}/{target} for {base_cat}_{pt}")

    def pick_board(lang: str) -> list[str]:
        if lang == "ru" and rng.random() < 0.35:
            return _loanword_board(rng)
        return sample_board(rng, is_eval=False, lang=lang)

    def build_wb(lang: str) -> dict[str, Any]:
        board = pick_board(lang)
        q = rng.choice(WB_Q_EN if lang == "en" else WB_Q_RU)
        if rng.random() > 0.22:
            mv = rng.choice(board)
            winners = get_what_beats(board, mv)
            w_str = ", ".join(winners)
            res = f'<RESULT:WHAT_BEATS found="true" move="{mv}" winners="{w_str}">'
            rep = rng.choice(WB_TRUE_EN if lang == "en" else WB_TRUE_RU).format(m=mv, w=w_str)
            meta = {"found": True, "move": mv, "winners": winners, "board": board}
        else:
            mv = rng.choice(CYRILLIC_LOANWORDS) if (lang == "ru" and rng.random() < 0.4) else pick_missing_move(rng, board, False, lang)
            while mv.lower() in {b.lower() for b in board}:
                mv = pick_missing_move(rng, board, False, lang)
            avail = ", ".join(board)
            res = f'<RESULT:WHAT_BEATS found="false" move="{mv}" available="{avail}">'
            rep = rng.choice(WB_FALSE_EN if lang == "en" else WB_FALSE_RU).format(m=mv, avail=avail)
            meta = {"found": False, "move": mv, "available": board, "board": board}
        return {"user": q.format(m=mv), "call": f'<CALL:WHAT_BEATS move="{mv}">', "result": res, "reply": rep, "meta": meta}

    def build_wd(lang: str) -> dict[str, Any]:
        board = pick_board(lang)
        q = rng.choice(WD_Q_EN if lang == "en" else WD_Q_RU)
        if rng.random() > 0.22:
            mv = rng.choice(board)
            defeated = get_what_defeats(board, mv)
            d_str = ", ".join(defeated)
            res = f'<RESULT:WHAT_DEFEATS found="true" move="{mv}" defeated="{d_str}">'
            rep = rng.choice(WD_TRUE_EN if lang == "en" else WD_TRUE_RU).format(m=mv, d=d_str)
            meta = {"found": True, "move": mv, "defeated": defeated, "board": board}
        else:
            mv = rng.choice(CYRILLIC_LOANWORDS) if (lang == "ru" and rng.random() < 0.4) else pick_missing_move(rng, board, False, lang)
            while mv.lower() in {b.lower() for b in board}:
                mv = pick_missing_move(rng, board, False, lang)
            avail = ", ".join(board)
            res = f'<RESULT:WHAT_DEFEATS found="false" move="{mv}" available="{avail}">'
            rep = rng.choice(WD_FALSE_EN if lang == "en" else WD_FALSE_RU).format(m=mv, avail=avail)
            meta = {"found": False, "move": mv, "available": board, "board": board}
        return {"user": q.format(m=mv), "call": f'<CALL:WHAT_DEFEATS move="{mv}">', "result": res, "reply": rep, "meta": meta}

    def build_cmp(lang: str) -> dict[str, Any]:
        board = pick_board(lang)
        q = rng.choice(CMP_Q_EN if lang == "en" else CMP_Q_RU)
        mode = rng.choices(["wl", "draw", "m1", "m2"], weights=[60, 16, 14, 10])[0]
        if mode == "wl":
            a, b = rng.sample(board, k=2)
            out = evaluate_moves(board, a, b)
            w, l = (a, b) if out == "Win" else (b, a)
            res = f'<RESULT:COMPARE found="true" a="{a}" b="{b}" outcome="{out}" winner="{w}" loser="{l}">'
            rep = rng.choice(CMP_WIN_EN if lang == "en" else CMP_WIN_RU).format(w=w, l=l)
            meta = {"found": True, "a": a, "b": b, "outcome": out, "winner": w, "loser": l, "board": board}
        elif mode == "draw":
            a = rng.choice(board)
            b = a
            res = f'<RESULT:COMPARE found="true" a="{a}" b="{b}" outcome="Draw">'
            rep = rng.choice(CMP_DRAW_EN if lang == "en" else CMP_DRAW_RU).format(a=a, b=b)
            meta = {"found": True, "a": a, "b": b, "outcome": "Draw", "board": board}
        elif mode == "m1":
            miss = pick_missing_move(rng, board, False, lang)
            pres = rng.choice(board)
            a, b = (miss, pres) if rng.random() < 0.5 else (pres, miss)
            avail = ", ".join(board)
            res = f'<RESULT:COMPARE found="false" missing="{miss}" available="{avail}">'
            rep = rng.choice(CMP_FALSE_EN if lang == "en" else CMP_FALSE_RU).format(miss=miss, avail=avail)
            meta = {"found": False, "a": a, "b": b, "missing": [miss], "available": board, "board": board}
        else:
            m1 = pick_missing_move(rng, board, False, lang)
            m2 = pick_missing_move(rng, board + [m1], False, lang)
            a, b = m1, m2
            ms = f"{a}, {b}"
            avail = ", ".join(board)
            res = f'<RESULT:COMPARE found="false" missing="{ms}" available="{avail}">'
            rep = rng.choice(CMP_FALSE_EN if lang == "en" else CMP_FALSE_RU).format(miss=ms, avail=avail)
            meta = {"found": False, "a": a, "b": b, "missing": [a, b], "available": board, "board": board}
        return {"user": q.format(a=a, b=b), "call": f'<CALL:COMPARE a="{a}" b="{b}">', "result": res, "reply": rep, "meta": meta}

    def build_list(lang: str) -> dict[str, Any]:
        board = pick_board(lang)
        q = rng.choice(LIST_Q_EN if lang == "en" else LIST_Q_RU)
        c = len(board)
        wpm = c // 2
        m_str = ", ".join(board)
        tag = rng.choice(
            ["", " Please.", " Now.", " In this round.", " Thanks!", f" (round {rng.randint(1, 99)})"]
            if lang == "en"
            else ["", " Пожалуйста.", " Сейчас.", " В этом раунде.", " Спасибо!", f" (раунд {rng.randint(1, 99)})"]
        )
        res = f'<RESULT:LIST_MOVES count="{c}" moves="{m_str}" winsPerMove="{wpm}">'
        rep = rng.choice(LIST_EN if lang == "en" else LIST_RU).format(c=c, moves=m_str, wpm=wpm)
        return {"user": q + tag, "call": "<CALL:LIST_MOVES>", "result": res, "reply": rep, "meta": {"count": c, "moves": board, "winsPerMove": wpm}}

    add_dynamic("what_beats", 190, 170, build_wb)
    add_dynamic("what_defeats", 170, 150, build_wd)
    add_dynamic("compare", 180, 160, build_cmp)
    add_dynamic("list_moves", 70, 60, build_list)

    rng.shuffle(rows)
    TRAIN_V3_OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    with TRAIN_V3_OUTPUT.open("w", encoding="utf-8", newline="\n") as f:
        for r in rows:
            f.write(json.dumps(r, ensure_ascii=False) + "\n")

    # Invariant checks
    static_comps = [r["completion"] for r in rows if r["pass_type"] == "static"]
    assert len(static_comps) == len(set(static_comps)), "Duplicate static completion!"
    for r in rows:
        user_part = re.search(r"<\|im_start\|>user\n(.*?)<\|im_end\|>", r["prompt"], re.DOTALL).group(1).lower()
        asst_prefix = r["prompt"].split("<|im_start|>assistant\n", 1)[1].lower()
        blob = user_part + "\n" + asst_prefix + "\n" + r["completion"].lower()
        for ev in EVAL_ONLY_MOVES:
            if ev.lower() in blob:
                raise AssertionError(f"EVAL_ONLY move {ev!r} leaked into {r['id']}")

    print(f"Wrote {len(rows)} v3 records to {TRAIN_V3_OUTPUT}")
    print("Languages:", dict(Counter(r["lang"] for r in rows)))
    print("Pass types:", dict(Counter(r["pass_type"] for r in rows)))
    print(f"Unique static completions: {len(static_comps)}/{len(static_comps)} (0 duplicates!)")
    for k, v in sorted(Counter(r["category"] for r in rows).items()):
        print(f"  {k:24s}: {v:4d}")


if __name__ == "__main__":
    main()
