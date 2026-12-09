/* ==========================================================================
   Site Content Configuration — Edit your bio, essays, projects, and links here
   ========================================================================== */

window.SITE_CONTENT = {
  profile: {
    name: "Minwoo Son",
    email: "minwoo.son@yahoo.com",
    // GitHub profile URL
    github: "https://github.com/or-minwoo-son",

    // Short bio shown on the Homepage (supports simple HTML links)
    homeBio: [
      "Hi, I'm Minwoo. Welcome to my corner of the internet — a quiet place where I share occasional essays, notes on things I'm learning, and projects I'm working on.",
      "You can read more <a href=\"about.html\">about me</a>, browse my <a href=\"essays.html\">essays</a>, or reach out anytime via email."
    ],

    // Detailed About page content
    aboutLead: "A bit more detail on my background, what I'm focused on right now, and how to get in touch.",
    aboutSections: [
      {
        heading: "Background",
        paragraphs: [
          "I created this site to have a simple, durable home on the web — free from feeds and algorithms — to collect my writing and document things I build over time.",
          "Edit this section in js/content.js to share your specific background, career path, studies, and personal interests."
        ]
      },
      {
        heading: "What I'm Doing Now",
        paragraphs: [
          "Writing occasional essays and documenting ideas worth revisiting.",
          "Exploring new projects and sharpening my craft. (Inspired by Derek Sivers' /now page tradition — update this whenever your focus shifts.)"
        ]
      }
    ]
  },

  // Essays list. Sorted automatically from latest to oldest.
  // Categories are created automatically when you type a new category name,
  // and grouped automatically when you reuse an existing category name.
  essays: [
    {
      slug: "hello-world",
      title: "Why I Started Writing Here",
      date: "2026-12-08",
      category: "Reflections",
      summary: "Having a quiet, permanent place on the web to think out loud and share occasional essays."
    },
    {
      slug: "notes-on-simplicity",
      title: "Notes on Keeping Things Simple",
      date: "2026-11-20",
      category: "Craft",
      summary: "Why clear navigation, plain text, and fewer moving parts age better than complex systems."
    }
  ],

  // Projects list. Set featured: true to also show on the Homepage.
  projects: [
    {
      title: "Personal Website & Essay Archive",
      year: "2026",
      description: "A lightweight, zero-dependency personal site built with clean HTML, CSS, and Markdown essays hosted on GitHub Pages.",
      url: "https://github.com/or-minwoo-son/or-minwoo-son.github.io",
      featured: true
    },
    {
      title: "Sample Project Two",
      year: "2026",
      description: "Replace this entry in js/content.js with something you've built, researched, or shared — link to a GitHub repo, demo, or write-up.",
      url: "#",
      featured: true
    }
  ]
};
