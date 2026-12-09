#!/usr/bin/env python3
"""Helper script to scaffold a new Markdown essay and register it in js/content.js."""

import datetime
import re
import sys
from pathlib import Path


def slugify(title: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")
    return slug or "new-essay"


def main() -> None:
    if len(sys.argv) < 2:
        print('Usage: python3 new_essay.py "Your Essay Title" ["Optional short summary"]')
        sys.exit(1)

    title = sys.argv[1].strip()
    summary = sys.argv[2].strip() if len(sys.argv) > 2 else "A short note on..."
    today = datetime.date.today().isoformat()
    slug = slugify(title)

    root = Path(__file__).resolve().parent
    md_path = root / "essays" / f"{slug}.md"
    if md_path.exists():
        print(f"Error: {md_path} already exists.")
        sys.exit(1)

    md_path.write_text(
        f"---\ntitle: {title}\ndate: {today}\nsummary: {summary}\n---\n\nWrite your essay here in Markdown...\n",
        encoding="utf-8",
    )

    content_js = root / "js" / "content.js"
    text = content_js.read_text(encoding="utf-8")
    entry = (
        "  essays: [\n"
        "    {\n"
        f'      slug: "{slug}",\n'
        f'      title: "{title}",\n'
        f'      date: "{today}",\n'
        f'      summary: "{summary}"\n'
        "    },"
    )
    if "  essays: [" in text:
        text = text.replace("  essays: [", entry, 1)
        content_js.write_text(text, encoding="utf-8")

    print(f"Created essays/{slug}.md and added it to js/content.js!")


if __name__ == "__main__":
    main()
