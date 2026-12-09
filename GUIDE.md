# Complete Owner's Guide — Minwoo Son's Personal Website

Welcome to the manual for your personal website (**https://or-minwoo-son.github.io/**).

This site is intentionally built with **plain HTML, CSS, JavaScript, and Markdown files** — zero heavy frameworks, zero fragile build pipelines, and nothing that can break if you leave it untouched for months between essays.

---

## 1. How Everything Fits Together

Think of your website in two layers:

1. **Your Content (the only files you regularly touch):**
   - `js/content.js` — Your single "control panel" containing your short homepage bio, detailed About sections, Projects list, and Essays index (titles, dates, categories, summaries).
   - `essays/*.md` — Your actual essay writings, stored as one plain Markdown (`.md`) file per essay.

2. **The Site Engine (works automatically in the background):**
   - `index.html` — **Home**: Shows your short bio, your 5 latest essays across all categories, and projects marked `featured: true`.
   - `essays.html` — **Essays Archive**: Shows the **Category Filter Menu** and lists your writings from **latest to oldest** (grouped by year).
   - `essay.html` — **Essay Reader**: Loads `essays/<slug>.md`, calculates reading time, formats your Markdown into clean typography, and links the essay's category back to that category's archive.
   - `projects.html` — **Projects**: Shows every project in your projects list (`featured: true` and `featured: false`).
   - `about.html` — **About**: Shows your expanded background, "What I'm Doing Now", and contact links.
   - `css/style.css` — Visual styling, typography, responsive mobile layout, and light/dark color themes.
   - `js/app.js` & `js/markdown.js` — Renders navigation, light/dark mode, automatic categories, sorting, and Markdown parsing.
   - `new_essay.py` — Optional 1-command helper script to create a new essay file and register it in `js/content.js`.

---

## 2. How Categories & Essay Ordering Work

You never need to pre-create or maintain a separate list of categories. The site builds the **Category Menu** on `essays.html` automatically from your essays:

- **All writings mixed together (Latest → Oldest):**
  By default, the Essays page starts on **`All`**, mixing every essay across every category together and sorting them **automatically from latest to oldest** by `date` (`YYYY-MM-DD`). Even if you list an older essay above a newer one in `js/content.js`, the site sorts them cleanly by date.
- **Creating a new category automatically:**
  Simply write a new category name on an essay — for example, `category: "Philosophy"`. A **`Philosophy`** button automatically appears in the Category Menu with its essay count.
- **Grouping into an existing category automatically:**
  If you write `category: "Reflections"` (or even `"reflections"` — matching is case-insensitive and ignores accidental extra spaces), the new writing is automatically placed into the existing **`Reflections`** category without creating duplicates.
- **Assigning multiple categories to one writing (optional):**
  If a writing belongs to two categories at once, replace `category: "..."` with an array:
  ```javascript
  categories: ["Reflections", "Technology"],
  ```
- **Filtering & Direct Category Links:**
  Clicking any category button in the menu filters the Essays page immediately to show only writings in that category (still sorted latest to oldest) and updates the URL (e.g., `essays.html?category=Reflections`) so you can bookmark or share a link to a specific category.
- **Removing an unused category:**
  If no essays use a category anymore, that category button automatically disappears from the menu.

---

## 3. How to Add, Edit, or Remove Writings (Essays)

### A. Add a New Writing — Quick Command (on your Mac)

Open Terminal in `/Users/sonmin-u/.gemini/antigravity/scratch/personal-site` and run:

```bash
python3 new_essay.py "Your Essay Title" "Category Name" "A short one-line summary."
```

**Examples:**
```bash
# Uses existing "Reflections" category automatically:
python3 new_essay.py "What I Learned This Year" "Reflections" "Looking back at key lessons."

# Creates a brand-new "Technology" category automatically:
python3 new_essay.py "Notes on Software Craft" "Technology" "Thoughts on building durable tools."
```

This does two things automatically:
1. Creates `essays/your-essay-title.md` with today's date and category filled in.
2. Adds the entry to `essays: [ ... ]` in `js/content.js`.

Now open `essays/your-essay-title.md` and write your essay below the second `---` line!

---

### B. Add a New Writing — Manually (or directly on GitHub.com)

You can also publish from any computer's web browser at `https://github.com/or-minwoo-son/or-minwoo-son.github.io`:

1. **Create the Markdown file** inside `essays/`, named with lowercase words and hyphens — e.g., `essays/on-deep-work.md`:
   ```markdown
   ---
   title: On Deep Work
   date: 2026-12-15
   category: Reflections
   summary: How uninterrupted blocks of time change the quality of thought.
   ---

   Write your opening paragraph here. Separate paragraphs with a blank line.

   ## A Section Subheading

   Continue writing here...
   ```

2. **Add its entry** inside `essays: [ ... ]` in `js/content.js` (make sure `slug` matches the filename **without** `.md`):
   ```javascript
     essays: [
       {
         slug: "on-deep-work",
         title: "On Deep Work",
         date: "2026-12-15",
         category: "Reflections",
         summary: "How uninterrupted blocks of time change the quality of thought."
       },
   ```

---

### C. Edit an Existing Writing

- **To edit the essay body text:** Open `essays/<slug>.md` and edit the Markdown text directly.
- **To change the title, date, category, or summary:** Update those fields in `js/content.js` (and keep the top `---` header in `essays/<slug>.md` in sync for clarity).
- **To rename a category across several essays:** Simply change `category: "Old Name"` to `category: "New Name"` on those entries in `js/content.js`. The menu updates automatically!

---

### D. Delete a Writing

1. Delete its `.md` file from `essays/` (e.g., `essays/old-draft.md`).
2. Delete its `{ slug: "old-draft", ... },` block from `essays: [ ... ]` in `js/content.js`.

---

### E. Markdown Formatting Cheat Sheet (for `essays/*.md`)

````markdown
## Main Section Heading
### Smaller Subheading

Regular paragraph text with **bold words**, *italic words*, and `inline code`.

Here is a [clickable link](https://example.com).

> This creates an indented blockquote for quotes or key takeaways.

- Bullet list item one
- Bullet list item two

1. Numbered item one
2. Numbered item two

---

```python
# Fenced code block
def hello():
    print("Hello, world!")
```
````

---

## 4. How to Edit Projects & "Selected Projects"

Open `js/content.js` and scroll to `projects: [ ... ]`:

```javascript
  projects: [
    {
      title: "Project Name",
      year: "2026",
      description: "A concise 1-2 sentence description of what this project does.",
      url: "https://github.com/or-minwoo-son/project-repo", // Use "#" if there is no external link
      featured: true
    },
  ]
```

- **`featured: true`** → Appears under **Selected Projects** on your Homepage **AND** on the **Projects** page.
- **`featured: false`** → Appears **only** on the **Projects** page.
- Projects appear in the exact top-to-bottom order you list them in `projects: [ ... ]`.

---

## 5. How to Edit Your Homepage Bio, About Page, & Contact Info

Everything lives at the top of `js/content.js` under `profile`:

- **`homeBio`**: Array of paragraphs shown at the top of your **Homepage** (`index.html`). Keep this short (1–3 paragraphs). You can include HTML links like `<a href="about.html">about me</a>`.
- **`aboutLead`**: The subtitle shown right below "About" on `about.html`.
- **`aboutSections`**: List of sections on your **About** page (`about.html`). You can edit existing headings (*Background*, *What I'm Doing Now*) or add new sections anytime:
  ```javascript
  {
    heading: "Interests",
    paragraphs: [
      "First paragraph about your interests.",
      "Second paragraph."
    ]
  }
  ```
- **`name`, `email`, `github`**: Automatically updates the header, About page contact table, and footer across every page.

---

## 6. How to Preview Locally & Publish Changes Live

### Step 1: Preview on Your Mac (Optional)

Before pushing to GitHub, you can test everything in your browser locally:

```bash
cd /Users/sonmin-u/.gemini/antigravity/scratch/personal-site
python3 -m http.server 8000
```

Open **http://localhost:8000** in your browser. Press `Ctrl + C` in Terminal when you're done previewing.
*(Note: Always preview through `http://localhost:8000` rather than double-clicking `essay.html` directly, because browsers block `file://` pages from fetching `.md` files for security.)*

### Step 2: Publish Live to `https://or-minwoo-son.github.io/`

Run these three Git commands from your project folder:

```bash
cd /Users/sonmin-u/.gemini/antigravity/scratch/personal-site
git add .
git commit -m "Add new essay"
git push
```

Within ~30–60 seconds, GitHub Pages automatically deploys your update to **https://or-minwoo-son.github.io/**!

> **Tip if you ever edit directly on GitHub.com:**
> Before editing files on your Mac next time, run `git pull` inside `/Users/sonmin-u/.gemini/antigravity/scratch/personal-site` so your Mac downloads the changes you made in the browser.
