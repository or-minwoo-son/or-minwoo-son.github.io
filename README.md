# Personal Website — Minwoo Son

A clean, minimal personal website with separate **Home**, **Essays**, **Projects**, and **About** pages, powered by plain HTML, CSS, JavaScript, and Markdown essays — ready for **GitHub Pages** with zero build dependencies.

## Structure

- `index.html` — Short homepage bio, recent essays, and highlighted projects
- `essays.html` — Chronological essay archive grouped by year
- `essay.html` — Clean reader page that renders `essays/<slug>.md`
- `projects.html` — Full projects showcase
- `about.html` — Expanded background, "What I'm Doing Now", and contact links
- `js/content.js` — Single configuration file for your bio, links, essays list, and projects
- `essays/*.md` — Your essays written in plain Markdown

## How to Add a New Essay

### Option A: One command locally
```bash
python3 new_essay.py "My New Essay Title" "A one-line summary of the essay."
```
Then write your essay in `essays/my-new-essay-title.md`, commit, and push!

### Option B: Manually (or directly on GitHub.com)
1. Create a new `.md` file in `essays/` (for example, `essays/on-learning.md`).
2. Add an entry at the top of `essays: [...]` in `js/content.js`.

## Preview Locally

```bash
python3 -m http.server 8000
```
Then open `http://localhost:8000`.
