"""Read the objective sections of the indexed GESP Markdown originals."""
import hashlib
import html
import re
import unicodedata
from pathlib import Path

FENCE = '```'
SECTIONS = re.compile(r"^#{2,3} [^\n]*?(?:单选题|判断题|编程题)[ \t]*(?:[（(][^\n]*)?$", re.M)
BLOCK = re.compile(
    r"^(?P<indent>[ \t]*)```(?P<lang>cpp|text|plain|mermaid)?[ \t]*\n(?P<fenced>.*?)^[ \t]*```[ \t]*$"
    r"|<(?P<tag>pre|div|table)\b[^>]*>(?P<styled>.*?)</(?P=tag)>", re.M | re.S
)
GUTTER = re.compile(r'^[ \t]*<span\b[^>]*> *(\d+) *</span>', re.I)
STYLE_TAG = re.compile(r"</?(?:span|font|b|code)\b[^>]*>", re.I)
ORIGINAL_DIAGRAMS = {
    ("gesp-cpp2-2023-03", "be1604c4492a"): "choice-2/verified.png",
    ("gesp-cpp2-2023-06", "bfbce91be0fb"): "choice-2/flowchart.png",
    ("gesp-cpp2-2023-09", "8fb2975a2cbe"): "choice-2/verified.png",
    ("gesp-cpp2-2024-03", "155e2be5b12c"): "choice-1/verified.png",
    ("gesp-cpp2-2024-06", "faa7398f37bc"): "choice-2/verified.png",
    ("gesp-cpp3-2023-09", "5720292e784b"): "choice-2/verified.png",
    ("gesp-cpp3-2024-06", "dd5d3fe086d5"): "choice-2/verified.png",
    ("gesp-cpp3-2024-06", "278a73ffcc78"): "choice-6/verified.png",
    ("gesp-cpp3-2025-12", "42fa45ef16cf"): "choice-12/verified.png",
    ("gesp-cpp3-2026-03", "d2b07b1fb64a"): "judgment-4/verified.png",
    ("gesp-cpp3-2026-03", "89316532b2f0"): "judgment-5/verified.png",
    ("gesp-cpp3-2026-09", "8cd783e10cf1"): "judgment-10/verified.png",
    ("gesp-cpp6-2023-09", "e74a4e2d6640"): "choice-9.png",
    ("gesp-cpp6-2023-09", "29f90e20d65f"): "choice-11.png",
    ("gesp-cpp6-2024-03", "311061a65faa"): "choice-8.png",
    ("gesp-cpp6-2024-06", "ce01a8f45770"): "choice-13.png",
    ("gesp-cpp6-2024-12", "6650b8de13b1"): "choice-7-A.png",
    ("gesp-cpp6-2024-12", "9fe18cd0880d"): "choice-7-B.png",
    ("gesp-cpp6-2024-12", "e9cf8064c372"): "choice-7-C.png",
    ("gesp-cpp6-2024-12", "965a0cd3805d"): "choice-7-D.png",
    ("gesp-cpp6-2024-12", "0ec34c946364"): "choice-10.png",
    ("gesp-cpp6-2024-12", "01b39edeb07b"): "choice-13.png",
    ("gesp-cpp6-2026-03", "b23cb19649d0"): "judgment-3.png",
}


def plain_html(value):
    value = re.sub(r'<span\b[^>]*text-decoration:\s*underline[^>]*>( +)</span>',
                   lambda m: "_" * len(m[1]), value)
    return html.unescape(STYLE_TAG.sub("", value)).replace("\xa0", " ")


def code_block(match, paper_id):
    if match["fenced"] is not None:
        lang = "text" if match["lang"] in (None, "plain") else match["lang"]
        lines = match["fenced"].splitlines()
        digest = hashlib.sha256("\n".join(lines).strip().encode()).hexdigest()[:12]
        filename = ORIGINAL_DIAGRAMS.get((paper_id, digest))
        if filename or lang == "mermaid":
            filename = filename or f"flowchart-{digest}.svg"
            asset = f"/gesp-assets/{paper_id}/{filename}"
            if not (Path(__file__).resolve().parents[1] / "public" / asset.lstrip("/")).is_file():
                raise ValueError(f"missing rendered Markdown diagram {asset}")
            label = "流程图" if lang == "mermaid" else "原卷树图"
            return f"![{label}]({asset})"
        # Strip only a complete, consecutive gutter, never the first column of a data matrix.
        indent = match["indent"]
        lines = [row.removeprefix(indent) for row in lines]
        numbered = [re.fullmatch(r"[ \t]*(\d+)(?=[ |]|$)(.*)", row) for row in lines]
        has_bar = all(m and re.match(r" *\|", m[2]) for m in numbered)
        indexed_cpp = lang == "cpp" and paper_id.startswith(("gesp-cpp6-", "gesp-cpp7-"))
        first = int(numbered[0][1]) if numbered and numbered[0] and (has_bar or indexed_cpp) else 1
        if (numbered and all(m and int(m[1]) == i for i, m in enumerate(numbered, first))
                and (lang == "cpp" or has_bar)):
            column = numbered[0].end(1) + 2
            if indexed_cpp and not has_bar:
                column = min(m.end(1) + len(m[2]) - len(m[2].lstrip(" "))
                             for m in numbered if m[2].strip())
                # This paper uses one separator space, even in indented excerpts.
                if paper_id in ("gesp-cpp6-2023-12", "gesp-cpp7-2023-12"):
                    column = numbered[0].end(1) + 1
            lines = []
            for m in numbered:
                tail = m[2]
                bar = re.match(r" *\| ?", tail)
                gap = min(len(tail) - len(tail.lstrip(" ")), max(1, column - m.end(1)))
                lines.append(tail[bar.end():] if bar else tail[gap:])
            if indexed_cpp and first != 1:
                lang += f" start={first}"
    else:
        contents = match["styled"]
        if match["tag"] == "table":
            rows = re.findall(r"<tr\b[^>]*>(.*?)</tr>", contents, re.S)
            cells = [re.findall(r"<td\b[^>]*>(.*?)</td>", row, re.S) for row in rows]
            if not cells or any(len(pair) != 2 or int(pair[0]) != i for i, pair in enumerate(cells, 1)):
                raise ValueError("invalid Markdown code table")
            lines = [plain_html(pair[1]) for pair in cells]
        else:
            contents = re.sub(r"</?code\b[^>]*>|<br\s*/?>[ \t]*(?=\n)", "", contents)
            rows = contents.strip("\n").splitlines()
            lines = []
            for i, row in enumerate(rows, 1):
                gutter = GUTTER.match(row)
                if not gutter or int(gutter[1]) != i:
                    raise ValueError(f"unexpected code gutter {paper_id} line {i}: {row[:65]}")
                lines.append(plain_html(row[gutter.end():]))
            if lines and all(not row.strip() or row.startswith(" ") for row in lines):
                lines = [row[1:] for row in lines]
            # Some transcriptions count the second gutter digit as one of the indent columns.
            if not paper_id.startswith("gesp-cpp7-"):
                lines = [" " + s if i >= 10 and (len(s) - len(s.lstrip(" "))) % 4 == 3 else s
                         for i, s in enumerate(lines, 1)]
        lead = match.string[:match.start()].rstrip().splitlines()
        lang = "text" if lead and lead[-1].endswith(("排序前：", "排序后：", "的内容如下：")) else "cpp"
    return f"{FENCE}{lang}\n" + "\n".join(row.rstrip() for row in lines) + f"\n{FENCE}"


def markdown_objectives(path, paper_id):
    preamble, choice, judgment, _ = SECTIONS.split(path.read_text(encoding="utf-8"))
    if re.search(r"^\|[^\n]*答案", preamble, re.M):
        choice = preamble + choice
    result = []
    prepared_source = paper_id.startswith(("gesp-cpp7-", "gesp-cpp8-"))
    for source, size in ((choice, 15), (judgment, 10)):
        blocks = []

        def stash(match):
            blocks.append(code_block(match, paper_id))
            return f"@@GESP_BLOCK_{len(blocks) - 1}@@"

        def restore(value):
            value = re.sub(r"[\u2F00-\u2FD5]", lambda m: unicodedata.normalize("NFKC", m[0]), value)
            value = re.sub(r"^第\s*\d+\s*页\s*/\s*共\s*\d+\s*页[ \t]*$", "", value, flags=re.M)
            value = re.sub(r"^---[ \t]*$", "", value, flags=re.M).strip()
            value = re.sub(r"<br\s*/?>", "\n", value)
            if prepared_source:
                value = re.sub(r"(?m)^<!-- 第 \d+ / \d+ 页[^\n]*? -->[ \t]*\n?", "", value).strip()
                value = re.sub(r"\]\(\.\./\.\./\.\./\.\./web/public(/gesp-assets/[^)\n]+)\)",
                               lambda m: f"]({m[1]})", value)
                value = re.sub(r"\\bmod\b", "mod", value).replace(r"^\circ", "°")
                value = value.replace(r"\lceil", "⌈").replace(r"\rceil", "⌉")
            value = re.sub(r"\$[^$\n]+\$", lambda m: m[0].replace(r"\ge ", "≥ ")
                           .replace(r"\le ", "≤ ").replace(r"\mu", "μ")
                           .replace(r"\left(", "(").replace(r"\right)", ")")
                           .replace(r"\div", "÷").replace(r"\leftarrow", "←")
                           .replace(r"\cdots", "⋯").replace(r"\ ", " ")
                           .replace("*", r"\*"), value)
            return re.sub(r"@@GESP_BLOCK_(\d+)@@", lambda m: blocks[int(m[1])], value)

        source = BLOCK.sub(stash, source)
        heading = r"^(?:#{1,6} )?(?:(?:\*\*)?第[ \t]*(\d+)[ \t]*题(?:\*\*)?[ \t]*|(\d+)\.[ \t]+)"
        markers = list(re.finditer(heading, source, flags=re.M))
        table = source[:markers[0].start()] if markers else source
        row, = [s for s in table.splitlines() if s.startswith("|") and "答案" in s]
        symbols = [plain_html(cell).strip(" *$") for cell in row.strip("|").split("|")[1:]]
        key = {s: s for s in "ABCD"} if size == 15 else {
            "√": "A", "✓": "A", r"\checkmark": "A", r"\surd": "A", "×": "B", "✗": "B", r"\times": "B",
        }
        answers = [key[s] for s in symbols]
        numbers = [m[1] or m[2] for m in markers]
        if len(answers) != size or numbers != [str(n) for n in range(1, size + 1)]:
            raise ValueError(f"{paper_id}: incomplete answer key or questions ({numbers})")
        questions = []
        for number, marker in enumerate(markers, 1):
            end = markers[number].start() if number < size else len(source)
            body = source[marker.end():end]
            checked = re.findall(r"^[ \t]*[-*] \[[xX]\] ([A-D])\.", body, re.M)
            if checked and checked != [answers[number - 1]]:
                raise ValueError(f"{paper_id} #{number}: checkbox differs from answer key")
            if size == 10:
                def hide_mark(match):
                    if key[match[1]] != answers[number - 1]:
                        raise ValueError(f"{paper_id} judgment {number}: conflicting answer marks")
                    return "（ ）" if match[0].startswith(("（", "(")) else ""

                body = re.sub(r"(?m)^- \*\*答案\*\*：(?:正确|错误)（([×√✓✗])）[ \t]*$", hide_mark, body)
                body = re.sub(r"(?m)^[*\- \t]*答案[：:* \t]+([×√✓✗])\**[ \t]*$", hide_mark, body)
                body = re.sub(r"[（(][ \t]*\**([×√✓✗])\**[ \t]*[）)]", hide_mark, body)
                checked_judgment = re.findall(r"(?m)^[ \t]*[-*] \[[xX]\] (正确|错误)[ \t]*$", body)
                if checked_judgment and checked_judgment != [
                    "正确" if answers[number - 1] == "A" else "错误"
                ]:
                    raise ValueError(f"{paper_id} judgment {number}: checkbox differs from answer key")
                body = re.sub(r"(?m)^[ \t]*[-*] \[[xX ]\] (?:正确|错误)[ \t]*$", "", body)
            stem, *fields = re.split(r"^[ \t]*(?:[-*] (?:\[[xX ]\] |☐ )?)?(?:\*\*)?([A-D])[.．](?:\*\*)?[ \t]*",
                                     body, flags=re.M)
            opts = {k: restore(v) for k, v in zip(fields[::2], fields[1::2])}
            if fields[::2] != (list("ABCD") if size == 15 else []) or not all(opts.values()):
                raise ValueError(f"{paper_id} #{number}: invalid options {list(opts)}")
            questions.append({"number": number, "question": restore(stem), "options": opts})
        result.extend((questions, answers))
    if paper_id.startswith("gesp-cpp6-"):
        attach_level_six_material(result, paper_id)
    previous_code = {
        "gesp-cpp7-2024-09": (13,),
        "gesp-cpp7-2024-12": (13,),
        "gesp-cpp8-2024-09": (8,),
        "gesp-cpp8-2024-12": (13, 15),
    }
    choices = result[0]
    for number in previous_code.get(paper_id, ()):
        code, = re.findall(r"```cpp[^\n]*\n.*?```", choices[number - 2]["question"], re.S)
        choices[number - 1]["question"] += f"\n\n原卷第 {number - 1} 题的代码：\n\n{code}"
    return result


def attach_level_six_material(result, paper_id):
    choices, _, judgments, _ = result
    # The transcription supplied a conflicting description of the tree on page 7.
    if paper_id == "gesp-cpp6-2026-03":
        q = judgments[2]
        q["question"], count = re.subn(r"\*\*【题图结构说明】\*\*.*?(?=!\[原卷树图\])",
                                        "", q["question"], flags=re.S)
        if count != 1:
            raise ValueError(f"{paper_id}: recheck the transcribed figure description")
    relations = {
        "2023-12": [(5, 4, "代码")],
        "2024-06": [(14, 13, "题图"), (15, 13, "题图"), (15, 14, "代码")],
        "2024-12": [(8, 7, "频率表"), (13, 12, "代码")],
        "2025-06": [(3, 2, "代码")],
    }
    patterns = {"代码": r"```cpp[^\n]*\n.*?```", "题图": r"!\[原卷树图\]\([^)]+\)",
                "频率表": r"(?:^\|[^\n]*\|\n?)+"}
    original = [q["question"] for q in choices]
    for target, source, part in relations.get(paper_id.removeprefix("gesp-cpp6-"), []):
        matches = re.findall(patterns[part], original[source - 1], re.M | re.S)
        if len(matches) != 1:
            raise ValueError(f"{paper_id} #{target}: missing or ambiguous material from #{source}")
        choices[target - 1]["question"] += f"\n\n原卷第 {source} 题的{part}：\n\n{matches[0].strip()}"
