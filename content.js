// ============================================================
// content.js — Phase 0
// Extracts visible headline candidates (h1–h3 and prominent
// anchor links) and logs them to the console. No AI, no DOM
// mutations, no API calls.
// ============================================================

(function () {
  'use strict';

  // ── Helpers ──────────────────────────────────────────────

  /**
   * Returns true if the element is visible to the user.
   * Checks computed styles and bounding box.
   */
  function isVisible(el) {
    const style = window.getComputedStyle(el);
    if (style.display === 'none') return false;
    if (style.visibility !== 'visible') return false;
    if (parseFloat(style.opacity) < 0.1) return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  /**
   * Returns trimmed, whitespace-collapsed inner text of an element.
   */
  function getText(el) {
    return (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
  }

  /**
   * Returns true if the element is inside a nav, footer, or aside.
   * Used to filter out site-chrome links that aren't article headlines.
   */
  function isInNavArea(el) {
    let node = el.parentElement;
    while (node) {
      const tag = node.tagName?.toLowerCase();
      if (tag === 'nav' || tag === 'footer' || tag === 'aside') return true;
      node = node.parentElement;
    }
    return false;
  }

  // ── Extraction ───────────────────────────────────────────

  function extractCandidates() {
    const candidates = [];
    const seenTexts  = new Set();   // deduplicate across both passes

    // Pass 1 — headings h1–h3
    // These are the strongest signal for on-page headlines.
    document.querySelectorAll('h1, h2, h3').forEach(el => {
      if (!isVisible(el)) return;
      const text = getText(el);
      if (!text || seenTexts.has(text)) return;
      seenTexts.add(text);
      candidates.push({ tag: el.tagName.toLowerCase(), text });
    });

    // Pass 2 — prominent standalone anchor links
    // Many news sites render article teasers as plain <a> elements
    // (not wrapped in a heading). We apply heuristics to filter noise:
    //   • at least 40 chars     — short links are nav/tag labels
    //   • at least 5 words      — rules out "Read more", "Subscribe", etc.
    //   • not in nav/footer/aside
    //   • not already seen via a heading above
    document.querySelectorAll('a[href]').forEach(el => {
      if (!isVisible(el)) return;
      if (isInNavArea(el)) return;

      const text = getText(el);
      if (text.length < 40) return;
      if (text.split(/\s+/).length < 5) return;
      if (seenTexts.has(text)) return;

      seenTexts.add(text);
      candidates.push({ tag: 'a', text });
    });

    return candidates;
  }

  // ── Output ───────────────────────────────────────────────

  const host       = window.location.hostname;
  const candidates = extractCandidates();

  console.group(
    `%c[ClickbaitKiller] ${host} — ${candidates.length} candidate(s) found`,
    'color:#e67e22; font-weight:bold;'
  );

  candidates.forEach(({ tag, text }) => {
    console.log(
      `%c<${tag}>%c ${text}`,
      'color:#3498db; font-weight:bold; min-width:32px; display:inline-block;',
      'color:inherit;'
    );
  });

  console.groupEnd();
})();
