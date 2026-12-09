# Personal Website — Minwoo Son

Live at **https://or-minwoo-son.github.io/**

A clean, minimal personal website with separate **Home**, **Essays** (with automatic category filtering), **Projects**, and **About** pages — powered by plain HTML, CSS, JavaScript, and Markdown essays on **GitHub Pages** with zero build dependencies.

## Documentation

Read **[GUIDE.md](GUIDE.md)** for the full owner's manual covering:
- How automatic **Categories** and the category filter menu work
- How to add, edit, format, and remove **Essays**
- How to manage **Projects** and choose **Selected Projects** (`featured: true`)
- How to customize your **Homepage bio** and **About** page
- How to preview locally and publish updates live

## Quick Start: Add a New Essay

```bash
python3 new_essay.py "My New Essay Title" "Category Name" "A one-line summary."
```
Then write your essay in `essays/my-new-essay-title.md` and push:
```bash
git add .
git commit -m "Add new essay"
git push
```
