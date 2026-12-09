#!/usr/bin/env python3
"""Helper script to scaffold a new Markdown essay with a category and register it in js/content.js."""

import argparse
import datetime
import json
import re
import sys
from pathlib import Path


def slugify(title: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")
    return slug or "new-essay"


def find_existing_categories(content_js_text: str) -> dict[str, str]:
    """Return {lowercase_key: canonical_label} for all categories currently in js/content.js."""
    found: dict[str, str] = {}
    for match in re.finditer(r'category\s*:\s*["\']([^"\']+)["\']', content_js_text):
        label = match.group(1).strip()
        key = label.lower()
        if key and key not in found:
            found[key] = label
    return found


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Create a new Markdown essay with automatic category support."
    )
    parser.add_argument("title", help='Title of the essay, e.g. "On Learning Quickly"')
    parser.add_argument(
        "category",
        nargs="?",
        default="General",
        help='Category name, e.g. "Reflections" (reuses existing category or creates a new one)',
    )
    parser.add_argument(
        "summary",
        nargs="?",
        default="A short note on...",
        help="Optional one-line summary shown in the Essays archive",
    )
    parser.add_argument("-c", "--cat", dest="cat_flag", help="Category name (alternative flag)")
    parser.add_argument("-s", "--sum", dest="sum_flag", help="Summary text (alternative flag)")

    args = parser.parse_args()

    title = args.title.strip()
    raw_category = (args.cat_flag if args.cat_flag is not None else args.category).strip() or "General"
    summary = (args.sum_flag if args.sum_flag is not None else args.summary).strip()
    today = datetime.date.today().isoformat()
    slug = slugify(title)

    root = Path(__file__).resolve().parent
    md_path = root / "essays" / f"{slug}.md"
    if md_path.exists():
        print(f"Error: {md_path} already exists.")
        sys.exit(1)

    content_js = root / "js" / "content.js"
    text = content_js.read_text(encoding="utf-8")

    existing_categories = find_existing_categories(text)
    cat_key = raw_category.lower()
    if cat_key in existing_categories:
        category = existing_categories[cat_key]
        cat_status = f'Grouped into existing category: "{category}"'
    else:
        category = raw_category
        cat_status = f'Created new category: "{category}"'

    md_path.write_text(
        f"---\n"
        f"title: {title}\n"
        f"date: {today}\n"
        f"category: {category}\n"
        f"summary: {summary}\n"
        f"---\n\n"
        f"Write your essay here in Markdown...\n",
        encoding="utf-8",
    )

    entry = (
        "  essays: [\n"
        "    {\n"
        f"      slug: {json.dumps(slug)},\n"
        f"      title: {json.dumps(title)},\n"
        f"      date: {json.dumps(today)},\n"
        f"      category: {json.dumps(category)},\n"
        f"      summary: {json.dumps(summary)}\n"
        "    },"
    )
    if "  essays: [" not in text:
        print("Error: Could not find 'essays: [' in js/content.js.")
        sys.exit(1)

    text = text.replace("  essays: [", entry, 1)
    content_js.write_text(text, encoding="utf-8")

    print(f"Created essays/{slug}.md and registered it in js/content.js!")
    print(cat_status)


if __name__ == "__main__":
    main()
