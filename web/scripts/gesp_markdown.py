"""Read the objective sections of the indexed GESP Markdown originals."""
import hashlib
import html
import re
from pathlib import Path

FENCE = '```'
SECTIONS = re.compile(r"^#{2,3} [^\n]*?(?:单选题|判断题|编程题)[ \t]*(?:[（(][^\n]*)?$", re.M)
BLOCK = re.compile(
    r"^(?P<indent>[ \t]*)```(?P<lang>cpp|text|mermaid)?[ \t]*\n(?P<fenced>.*?)^[ \t]*```[ \t]*$"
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
}


def plain_html(value):
    value = re.sub(r'<span\b[^>]*text-decoration:\s*underline[^>]*>( +)</span>',
                   lambda m: "_" * len(m[1]), value)
    return html.unescape(STYLE_TAG.sub("", value)).replace("\xa0", " ")


def code_block(match, paper_id):
    if match["fenced"] is not None:
        lang = match["lang"] or "text"
        lines = match["fenced"].splitlines()
        if lang == "mermaid":
            digest = hashlib.sha256("\n".join(lines).strip().encode()).hexdigest()[:12]
            filename = ORIGINAL_DIAGRAMS.get((paper_id, digest), f"flowchart-{digest}.svg")
            asset = f"/gesp-assets/{paper_id}/{filename}"
            if not (Path(__file__).resolve().parents[1] / "public" / asset.lstrip("/")).is_file():
                raise ValueError(f"missing rendered Markdown diagram {asset}")
            return f"![流程图]({asset})"
        # Strip only a complete, consecutive gutter, never the first column of a data matrix.
        indent = match["indent"]
        lines = [row.removeprefix(indent) for row in lines]
        numbered = [re.fullmatch(r"[ \t]*(\d+)(?=[ |]|$)(.*)", row) for row in lines]
        has_bar = all(m and re.match(r" *\|", m[2]) for m in numbered)
        first = int(numbered[0][1]) if numbered and numbered[0] and has_bar else 1
        if (numbered and all(m and int(m[1]) == i for i, m in enumerate(numbered, first))
                and (lang == "cpp" or has_bar)):
            column = numbered[0].end(1) + 2
            lines = []
            for m in numbered:
                tail = m[2]
                bar = re.match(r" *\| ?", tail)
                gap = min(len(tail) - len(tail.lstrip(" ")), max(1, column - m.end(1)))
                lines.append(tail[bar.end():] if bar else tail[gap:])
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
            lines = [" " + s if i >= 10 and (len(s) - len(s.lstrip(" "))) % 4 == 3 else s
                     for i, s in enumerate(lines, 1)]
        lead = match.string[:match.start()].rstrip().splitlines()
        lang = "text" if lead and lead[-1].endswith(("排序前：", "排序后：", "的内容如下：")) else "cpp"
    return f"{FENCE}{lang}\n" + "\n".join(row.rstrip() for row in lines) + f"\n{FENCE}"


def markdown_objectives(path, paper_id):
    _, choice, judgment, _ = SECTIONS.split(path.read_text(encoding="utf-8"))
    result = []
    for source, size in ((choice, 15), (judgment, 10)):
        blocks = []

        def stash(match):
            blocks.append(code_block(match, paper_id))
            return f"@@GESP_BLOCK_{len(blocks) - 1}@@"

        def restore(value):
            value = re.sub(r"^---[ \t]*$", "", value, flags=re.M).strip()
            value = re.sub(r"<br\s*/?>", "\n", value)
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
            stem, *fields = re.split(r"^[ \t]*(?:[-*] \[[xX ]\] )?([A-D])[.．][ \t]*", body, flags=re.M)
            opts = {k: restore(v) for k, v in zip(fields[::2], fields[1::2])}
            if fields[::2] != (list("ABCD") if size == 15 else []) or not all(opts.values()):
                raise ValueError(f"{paper_id} #{number}: invalid options {list(opts)}")
            questions.append({"number": number, "question": restore(stem), "options": opts})
        result.extend((questions, answers))
    return result
