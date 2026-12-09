/* ==========================================================================
   Lightweight Self-Contained Markdown + Frontmatter Parser
   ========================================================================== */

window.MarkdownParser = (function () {
  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function parseFrontmatter(raw) {
    var meta = {};
    var body = raw.replace(/\r\n/g, "\n");

    if (body.startsWith("---\n")) {
      var endIdx = body.indexOf("\n---\n", 4);
      if (endIdx !== -1) {
        var fmBlock = body.slice(4, endIdx);
        body = body.slice(endIdx + 5);
        fmBlock.split("\n").forEach(function (line) {
          var colon = line.indexOf(":");
          if (colon !== -1) {
            var key = line.slice(0, colon).trim();
            var val = line.slice(colon + 1).trim().replace(/^["']|["']$/g, "");
            if (key) meta[key] = val;
          }
        });
      }
    }
    return { meta: meta, body: body.trim() };
  }

  function formatInline(text) {
    var codeTokens = [];
    var escaped = escapeHtml(text);

    // Protect inline code spans first
    escaped = escaped.replace(/`([^`]+)`/g, function (_, code) {
      var idx = codeTokens.length;
      codeTokens.push("<code>" + code + "</code>");
      return "\u0000CODE" + idx + "\u0000";
    });

    // Links: [label](url)
    escaped = escaped.replace(/\[([^\]]+)\]\(([^)]+)\)/g, function (_, label, url) {
      var isExternal = /^https?:\/\//i.test(url);
      var attrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : "";
      return '<a href="' + url + '"' + attrs + ">" + label + "</a>";
    });

    // Bold & Italic
    escaped = escaped.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    escaped = escaped.replace(/\*([^*]+)\*/g, "<em>$1</em>");
    escaped = escaped.replace(/_([^_]+)_/g, "<em>$1</em>");

    // Restore code tokens
    escaped = escaped.replace(/\u0000CODE(\d+)\u0000/g, function (_, idx) {
      return codeTokens[Number(idx)];
    });

    return escaped;
  }

  function renderMarkdown(markdownText) {
    var lines = markdownText.replace(/\r\n/g, "\n").split("\n");
    var html = [];
    var i = 0;

    while (i < lines.length) {
      var line = lines[i];

      // Blank line
      if (!line.trim()) {
        i++;
        continue;
      }

      // Fenced code block
      if (line.trim().startsWith("```")) {
        var codeLines = [];
        i++;
        while (i < lines.length && !lines[i].trim().startsWith("```")) {
          codeLines.push(escapeHtml(lines[i]));
          i++;
        }
        i++; // skip closing ```
        html.push("<pre><code>" + codeLines.join("\n") + "</code></pre>");
        continue;
      }

      // Horizontal rule
      if (/^(---|\*\*\*|___)\s*$/.test(line.trim())) {
        html.push("<hr />");
        i++;
        continue;
      }

      // Headings
      var headingMatch = line.match(/^(#{1,3})\s+(.+)$/);
      if (headingMatch) {
        var level = headingMatch[1].length;
        // Map # inside essay body to h2 so essay title remains main h1
        var tag = "h" + Math.min(level + 1, 3);
        html.push("<" + tag + ">" + formatInline(headingMatch[2].trim()) + "</" + tag + ">");
        i++;
        continue;
      }

      // Blockquote
      if (line.trim().startsWith(">")) {
        var quoteLines = [];
        while (i < lines.length && lines[i].trim().startsWith(">")) {
          quoteLines.push(lines[i].replace(/^\s*>\s?/, ""));
          i++;
        }
        html.push("<blockquote><p>" + formatInline(quoteLines.join(" ")) + "</p></blockquote>");
        continue;
      }

      // Unordered list
      if (/^\s*[-*]\s+/.test(line)) {
        var ulItems = [];
        while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
          ulItems.push("<li>" + formatInline(lines[i].replace(/^\s*[-*]\s+/, "")) + "</li>");
          i++;
        }
        html.push("<ul>" + ulItems.join("") + "</ul>");
        continue;
      }

      // Ordered list
      if (/^\s*\d+\.\s+/.test(line)) {
        var olItems = [];
        while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
          olItems.push("<li>" + formatInline(lines[i].replace(/^\s*\d+\.\s+/, "")) + "</li>");
          i++;
        }
        html.push("<ol>" + olItems.join("") + "</ol>");
        continue;
      }

      // Paragraph
      var paraLines = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !lines[i].trim().startsWith("```") &&
        !lines[i].trim().startsWith(">") &&
        !/^(#{1,3})\s+/.test(lines[i]) &&
        !/^(---|\*\*\*|___)\s*$/.test(lines[i].trim()) &&
        !/^\s*([-*]|\d+\.)\s+/.test(lines[i])
      ) {
        paraLines.push(lines[i].trim());
        i++;
      }
      if (paraLines.length) {
        html.push("<p>" + formatInline(paraLines.join(" ")) + "</p>");
      }
    }

    return html.join("\n");
  }

  return {
    parseFrontmatter: parseFrontmatter,
    renderMarkdown: renderMarkdown
  };
})();
