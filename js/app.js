/* ==========================================================================
   Site Application Logic — Navigation, Theme Toggle, Categories & Rendering
   ========================================================================== */

(function () {
  var content = window.SITE_CONTENT;
  var page = document.body.getAttribute("data-page");

  var SUN_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path></svg>';
  var MOON_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatDateShort(isoDate) {
    if (!isoDate) return "";
    var parts = isoDate.split("-");
    if (parts.length !== 3) return isoDate;
    var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    var monthIdx = parseInt(parts[1], 10) - 1;
    return (months[monthIdx] || parts[1]) + " " + parts[2];
  }

  function formatDateFull(isoDate) {
    if (!isoDate) return "";
    var parts = isoDate.split("-");
    if (parts.length !== 3) return isoDate;
    var months = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];
    var monthIdx = parseInt(parts[1], 10) - 1;
    return (months[monthIdx] || parts[1]) + " " + parseInt(parts[2], 10) + ", " + parts[0];
  }

  // Always sort essays strictly from latest to oldest by YYYY-MM-DD date
  function getSortedEssays() {
    return (content.essays || []).slice().sort(function (a, b) {
      return String(b.date || "").localeCompare(String(a.date || ""));
    });
  }

  // Extract raw category strings from an essay object (supports category or categories[])
  function getRawEssayCategories(essay) {
    var list = [];
    if (Array.isArray(essay.categories)) {
      list = essay.categories;
    } else if (typeof essay.category === "string" && essay.category.trim()) {
      list = [essay.category];
    }
    return list
      .map(function (c) {
        return String(c || "").trim();
      })
      .filter(Boolean);
  }

  function normalizeCategoryKey(name) {
    return String(name || "").trim().toLowerCase();
  }

  // Build dynamic category index across all essays.
  // Reusing an existing category name (even with different capitalization) groups into it;
  // setting a new category name creates it automatically.
  function buildCategoryIndex(essays) {
    var map = {};
    var order = [];

    essays.forEach(function (essay) {
      var seenOnEssay = {};
      getRawEssayCategories(essay).forEach(function (rawName) {
        var key = normalizeCategoryKey(rawName);
        if (!key || seenOnEssay[key]) return;
        seenOnEssay[key] = true;

        if (!map[key]) {
          map[key] = {
            key: key,
            label: rawName,
            count: 0
          };
          order.push(key);
        }
        map[key].count += 1;
      });
    });

    return {
      map: map,
      list: order.map(function (k) {
        return map[k];
      })
    };
  }

  function getCanonicalEssayCategories(essay, categoryMap) {
    var result = [];
    var seen = {};
    getRawEssayCategories(essay).forEach(function (rawName) {
      var key = normalizeCategoryKey(rawName);
      if (!key || seen[key]) return;
      seen[key] = true;
      result.push(categoryMap && categoryMap[key] ? categoryMap[key].label : rawName);
    });
    return result;
  }

  function renderHeader() {
    var header = document.getElementById("site-header");
    if (!header) return;

    var navItems = [
      { id: "home", label: "Home", href: "index.html" },
      { id: "essays", label: "Essays", href: "essays.html" },
      { id: "projects", label: "Projects", href: "projects.html" },
      { id: "about", label: "About", href: "about.html" }
    ];

    var activeId = page === "essay" ? "essays" : page;
    var navLinks = navItems
      .map(function (item) {
        var cls = item.id === activeId ? ' class="active"' : "";
        return '<a href="' + item.href + '"' + cls + ">" + item.label + "</a>";
      })
      .join("");

    var isDark = document.documentElement.getAttribute("data-theme") === "dark";

    header.innerHTML =
      '<a class="site-title" href="index.html">' +
      escapeHtml(content.profile.name) +
      "</a>" +
      '<nav class="site-nav" aria-label="Main navigation">' +
      navLinks +
      '<button class="theme-toggle" id="theme-toggle" type="button" aria-label="Toggle color theme" title="Toggle light/dark mode">' +
      (isDark ? SUN_ICON : MOON_ICON) +
      "</button>" +
      "</nav>";

    var btn = document.getElementById("theme-toggle");
    btn.addEventListener("click", function () {
      var currentlyDark = document.documentElement.getAttribute("data-theme") === "dark";
      if (currentlyDark) {
        document.documentElement.removeAttribute("data-theme");
        localStorage.setItem("theme", "light");
        btn.innerHTML = MOON_ICON;
      } else {
        document.documentElement.setAttribute("data-theme", "dark");
        localStorage.setItem("theme", "dark");
        btn.innerHTML = SUN_ICON;
      }
    });
  }

  function renderFooter() {
    var footer = document.getElementById("site-footer");
    if (!footer) return;
    var year = new Date().getFullYear();
    footer.innerHTML =
      "<span>&copy; " +
      year +
      " " +
      escapeHtml(content.profile.name) +
      "</span>" +
      '<span><a href="mailto:' +
      escapeHtml(content.profile.email) +
      '">Email</a> &middot; <a href="' +
      escapeHtml(content.profile.github) +
      '" target="_blank" rel="noopener noreferrer">GitHub</a></span>';
  }

  function createProjectHtml(proj) {
    var hasLink = proj.url && proj.url !== "#";
    var titleInner = hasLink
      ? '<a href="' + escapeHtml(proj.url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(proj.title) + " &nearr;</a>"
      : escapeHtml(proj.title);

    return (
      '<div class="project-item">' +
      '<div class="project-top">' +
      '<h3 class="project-title">' +
      titleInner +
      "</h3>" +
      '<span class="project-meta">' +
      escapeHtml(proj.year || "") +
      "</span>" +
      "</div>" +
      '<p class="project-desc">' +
      escapeHtml(proj.description) +
      "</p>" +
      "</div>"
    );
  }

  function renderHome() {
    var intro = document.getElementById("home-intro");
    if (intro) {
      var paragraphs = content.profile.homeBio
        .map(function (p) {
          return "<p>" + p + "</p>";
        })
        .join("");
      var links =
        '<div class="intro-links">' +
        '<a href="about.html">More about me</a>' +
        '<a href="mailto:' +
        escapeHtml(content.profile.email) +
        '">' +
        escapeHtml(content.profile.email) +
        "</a>" +
        '<a href="' +
        escapeHtml(content.profile.github) +
        '" target="_blank" rel="noopener noreferrer">GitHub</a>' +
        "</div>";
      intro.innerHTML = paragraphs + links;
    }

    var sortedEssays = getSortedEssays();
    var catIndex = buildCategoryIndex(sortedEssays);

    var recentEl = document.getElementById("recent-essays");
    if (recentEl) {
      recentEl.innerHTML = sortedEssays
        .slice(0, 5)
        .map(function (essay) {
          var cats = getCanonicalEssayCategories(essay, catIndex.map);
          var badgesHtml = cats
            .map(function (c) {
              return '<span class="category-tag">' + escapeHtml(c) + "</span>";
            })
            .join("");

          return (
            '<li class="essay-row">' +
            '<a class="essay-link" href="essay.html?slug=' +
            encodeURIComponent(essay.slug) +
            '">' +
            '<span class="essay-title-line">' +
            '<span class="essay-link-title">' +
            escapeHtml(essay.title) +
            "</span>" +
            badgesHtml +
            "</span>" +
            "</a>" +
            '<span class="essay-date">' +
            escapeHtml(essay.date) +
            "</span>" +
            "</li>"
          );
        })
        .join("");
    }

    var featuredEl = document.getElementById("featured-projects");
    if (featuredEl) {
      var featured = content.projects.filter(function (p) {
        return p.featured;
      });
      featuredEl.innerHTML = featured.map(createProjectHtml).join("");
    }
  }

  function renderEssaysArchive() {
    var container = document.getElementById("essays-archive");
    var menuEl = document.getElementById("category-menu");
    if (!container) return;

    var sortedEssays = getSortedEssays();
    var catIndex = buildCategoryIndex(sortedEssays);

    // Check if URL opened with ?category=...
    var params = new URLSearchParams(window.location.search);
    var initialParam = normalizeCategoryKey(params.get("category") || "");
    var activeKey = initialParam && catIndex.map[initialParam] ? initialParam : "all";

    function updateView(selectedKey, updateUrl) {
      activeKey = selectedKey;

      if (updateUrl && window.history && window.history.replaceState) {
        var nextUrl =
          activeKey === "all"
            ? window.location.pathname
            : window.location.pathname + "?category=" + encodeURIComponent(catIndex.map[activeKey].label);
        window.history.replaceState(null, "", nextUrl);
      }

      // Render category navigation menu
      if (menuEl) {
        if (catIndex.list.length > 0) {
          var allBtn =
            '<button type="button" class="category-btn' +
            (activeKey === "all" ? " active" : "") +
            '" data-category="all">' +
            '<span>All</span><span class="category-count">' +
            sortedEssays.length +
            "</span></button>";

          var catBtns = catIndex.list
            .map(function (cat) {
              var isAct = activeKey === cat.key ? " active" : "";
              return (
                '<button type="button" class="category-btn' +
                isAct +
                '" data-category="' +
                escapeHtml(cat.key) +
                '">' +
                "<span>" +
                escapeHtml(cat.label) +
                '</span><span class="category-count">' +
                cat.count +
                "</span></button>"
              );
            })
            .join("");

          menuEl.innerHTML = allBtn + catBtns;

          Array.prototype.forEach.call(menuEl.querySelectorAll(".category-btn"), function (btn) {
            btn.addEventListener("click", function () {
              var chosen = btn.getAttribute("data-category") || "all";
              updateView(chosen, true);
            });
          });
        } else {
          menuEl.innerHTML = "";
        }
      }

      // Filter essays by selected category (keep latest-to-oldest order)
      var visibleEssays =
        activeKey === "all"
          ? sortedEssays
          : sortedEssays.filter(function (essay) {
              return getRawEssayCategories(essay).some(function (rawName) {
                return normalizeCategoryKey(rawName) === activeKey;
              });
            });

      if (visibleEssays.length === 0) {
        container.innerHTML = '<p class="page-subtitle">No writings in this category yet.</p>';
        return;
      }

      var byYear = {};
      var yearsOrder = [];

      visibleEssays.forEach(function (essay) {
        var yr = (essay.date || "").slice(0, 4) || "Archive";
        if (!byYear[yr]) {
          byYear[yr] = [];
          yearsOrder.push(yr);
        }
        byYear[yr].push(essay);
      });

      container.innerHTML = yearsOrder
        .map(function (yr) {
          var rows = byYear[yr]
            .map(function (essay) {
              var summaryHtml = essay.summary
                ? '<span class="essay-summary">' + escapeHtml(essay.summary) + "</span>"
                : "";
              var cats = getCanonicalEssayCategories(essay, catIndex.map);
              var badgesHtml = cats
                .map(function (c) {
                  return '<span class="category-tag">' + escapeHtml(c) + "</span>";
                })
                .join("");

              return (
                '<li class="essay-row">' +
                '<a class="essay-link" href="essay.html?slug=' +
                encodeURIComponent(essay.slug) +
                '">' +
                '<span class="essay-title-line">' +
                '<span class="essay-link-title">' +
                escapeHtml(essay.title) +
                "</span>" +
                badgesHtml +
                "</span>" +
                summaryHtml +
                "</a>" +
                '<span class="essay-date">' +
                escapeHtml(formatDateShort(essay.date)) +
                "</span>" +
                "</li>"
              );
            })
            .join("");

          return (
            '<section class="year-group">' +
            '<h2 class="year-heading">' +
            escapeHtml(yr) +
            "</h2>" +
            '<ul class="essay-list">' +
            rows +
            "</ul>" +
            "</section>"
          );
        })
        .join("");
    }

    updateView(activeKey, false);
  }

  function renderEssayReader() {
    var params = new URLSearchParams(window.location.search);
    var slug = params.get("slug");
    var titleEl = document.getElementById("essay-title");
    var metaEl = document.getElementById("essay-meta");
    var bodyEl = document.getElementById("essay-content");

    if (!slug || !/^[a-zA-Z0-9_-]+$/.test(slug)) {
      titleEl.textContent = "Essay not found";
      bodyEl.innerHTML = '<p>Return to <a href="essays.html">all essays</a>.</p>';
      return;
    }

    var sortedEssays = getSortedEssays();
    var catIndex = buildCategoryIndex(sortedEssays);
    var listed = sortedEssays.find(function (e) {
      return e.slug === slug;
    });

    fetch("essays/" + slug + ".md")
      .then(function (res) {
        if (!res.ok) throw new Error("Not found");
        return res.text();
      })
      .then(function (raw) {
        var parsed = window.MarkdownParser.parseFrontmatter(raw);
        var title = parsed.meta.title || (listed && listed.title) || slug;
        var date = parsed.meta.date || (listed && listed.date) || "";
        var wordCount = parsed.body.split(/\s+/).filter(Boolean).length;
        var readMins = Math.max(1, Math.round(wordCount / 220));

        // Resolve categories from content.js entry or Markdown frontmatter
        var categories = listed ? getCanonicalEssayCategories(listed, catIndex.map) : [];
        if (categories.length === 0 && parsed.meta.category) {
          var fmKey = normalizeCategoryKey(parsed.meta.category);
          categories = [catIndex.map[fmKey] ? catIndex.map[fmKey].label : parsed.meta.category.trim()];
        }

        var categoryLinksHtml = categories
          .map(function (cat) {
            return (
              '<a class="category-tag" href="essays.html?category=' +
              encodeURIComponent(cat) +
              '">' +
              escapeHtml(cat) +
              "</a>"
            );
          })
          .join(" ");

        document.title = title + " — " + content.profile.name;
        titleEl.textContent = title;
        metaEl.innerHTML =
          (date ? "<span>" + escapeHtml(formatDateFull(date)) + "</span><span>&middot;</span>" : "") +
          "<span>" +
          readMins +
          " min read</span>" +
          (categoryLinksHtml ? "<span>&middot;</span>" + categoryLinksHtml : "");

        bodyEl.innerHTML = window.MarkdownParser.renderMarkdown(parsed.body);
      })
      .catch(function () {
        titleEl.textContent = "Could not load essay";
        bodyEl.innerHTML =
          '<p>Make sure <code>essays/' +
          escapeHtml(slug) +
          '.md</code> exists, and that you are viewing the site via a local web server or GitHub Pages.</p>' +
          '<p><a href="essays.html">&larr; Back to all essays</a></p>';
      });
  }

  function renderProjects() {
    var el = document.getElementById("all-projects");
    if (!el) return;
    el.innerHTML = content.projects.map(createProjectHtml).join("");
  }

  function renderAbout() {
    var leadEl = document.getElementById("about-lead");
    if (leadEl) leadEl.textContent = content.profile.aboutLead;

    var sectionsEl = document.getElementById("about-sections");
    if (!sectionsEl) return;

    var html = content.profile.aboutSections
      .map(function (sec) {
        var paras = sec.paragraphs
          .map(function (p) {
            return "<p>" + p + "</p>";
          })
          .join("");
        return '<section class="about-section"><h2>' + escapeHtml(sec.heading) + "</h2>" + paras + "</section>";
      })
      .join("");

    html +=
      '<section class="about-section">' +
      "<h2>Contact &amp; Links</h2>" +
      '<ul class="contact-list">' +
      '<li><span class="contact-label">Email</span><a href="mailto:' +
      escapeHtml(content.profile.email) +
      '">' +
      escapeHtml(content.profile.email) +
      "</a></li>" +
      '<li><span class="contact-label">GitHub</span><a href="' +
      escapeHtml(content.profile.github) +
      '" target="_blank" rel="noopener noreferrer">' +
      escapeHtml(content.profile.github.replace(/^https?:\/\//, "")) +
      "</a></li>" +
      "</ul>" +
      "</section>";

    sectionsEl.innerHTML = html;
  }

  renderHeader();
  renderFooter();

  if (page === "home") renderHome();
  else if (page === "essays") renderEssaysArchive();
  else if (page === "essay") renderEssayReader();
  else if (page === "projects") renderProjects();
  else if (page === "about") renderAbout();
})();
