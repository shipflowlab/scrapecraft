(function (global) {
  'use strict';

  /**
   * Built-in multi-page sample dataset for interactive Web Preview / Sandbox testing
   * when opened outside Chrome Extension context.
   */
  const SANDBOX_PAGES = [
    [
      { Name: 'Thunderbit', Tagline: 'Agentic AI Web Scraper', Category: 'Productivity', Upvotes: '931', URL: 'https://thunderbit.com' },
      { Name: 'Granola 2.0', Tagline: 'AI Notepad for Back-to-Back Meetings', Category: 'AI Notes', Upvotes: '814', URL: 'https://granola.ai' },
      { Name: 'Raycast Notes', Tagline: 'Fast Floating Scratchpad for Mac', Category: 'Productivity', Upvotes: '642', URL: 'https://raycast.com' },
      { Name: 'Screen Studio', Tagline: 'Beautiful Screen Recordings in Minutes', Category: 'Video', Upvotes: '1240', URL: 'https://screen.studio' },
      { Name: 'Supademo', Tagline: 'Interactive AI Product Demos', Category: 'Marketing', Upvotes: '709', URL: 'https://supademo.com' },
      { Name: 'Xnapper', Tagline: 'Take Beautiful Screenshots Instantly', Category: 'Design', Upvotes: '1518', URL: 'https://xnapper.com' },
      { Name: 'SideInvoice', Tagline: 'Chrome Side-Panel PDF Invoice Studio', Category: 'Finance', Upvotes: '412', URL: 'https://sideinvoice.shipflowlab.com' },
      { Name: 'LedgerMint', Tagline: 'Private Bank Statement PDF to Excel', Category: 'Finance', Upvotes: '389', URL: 'https://ledgermint.shipflowlab.com' }
    ],
    [
      { Name: 'E-Invoice Mint', Tagline: 'Bulk XRechnung & ZUGFeRD to Excel', Category: 'Finance', Upvotes: '318', URL: 'https://einvoicemint.shipflowlab.com' },
      { Name: 'Linear', Tagline: 'Purpose-Built Tool for Product Teams', Category: 'Developer Tools', Upvotes: '1890', URL: 'https://linear.app' },
      { Name: 'Mintlify', Tagline: 'Modern Documentation for Developers', Category: 'Developer Tools', Upvotes: '544', URL: 'https://mintlify.com' },
      { Name: 'TypingMind', Tagline: 'Better UI for ChatGPT & Claude (BYOK)', Category: 'AI', Upvotes: '782', URL: 'https://typingmind.com' },
      { Name: 'Toby', Tagline: 'Visual Tab Manager for Chrome', Category: 'Chrome Extension', Upvotes: '910', URL: 'https://gettoby.com' },
      { Name: 'Documenso', Tagline: 'Open Source DocuSign Alternative', Category: 'Business', Upvotes: '1042', URL: 'https://documenso.com' },
      { Name: 'Senja', Tagline: 'Collect & Share Customer Testimonials', Category: 'Marketing', Upvotes: '495', URL: 'https://senja.io' },
      { Name: 'DataFast', Tagline: 'Revenue-First Web Analytics', Category: 'Analytics', Upvotes: '620', URL: 'https://datafa.st' }
    ],
    [
      { Name: 'Qwilr', Tagline: 'Interactive Web Proposals for Sales', Category: 'Sales', Upvotes: '478', URL: 'https://qwilr.com' },
      { Name: 'CodeRabbit', Tagline: 'AI Code Reviews in GitHub PRs', Category: 'Developer Tools', Upvotes: '1210', URL: 'https://coderabbit.ai' },
      { Name: 'Wispr Flow', Tagline: 'Effortless Voice Dictation Everywhere', Category: 'Productivity', Upvotes: '884', URL: 'https://wisprflow.ai' },
      { Name: 'Voicenotes', Tagline: 'Intelligent Note-Taker for Spoken Thoughts', Category: 'Productivity', Upvotes: '965', URL: 'https://voicenotes.com' },
      { Name: 'Folk CRM', Tagline: 'All-in-One Relationship Workspace', Category: 'CRM', Upvotes: '734', URL: 'https://folk.app' },
      { Name: 'Sunsama', Tagline: 'Calm Daily Planner for Busy Founders', Category: 'Productivity', Upvotes: '512', URL: 'https://sunsama.com' },
      { Name: 'Mobbin', Tagline: 'World’s Largest UI & UX Design Library', Category: 'Design', Upvotes: '1420', URL: 'https://mobbin.com' },
      { Name: 'DevUtils', Tagline: 'All-in-One Developer Toolbox', Category: 'Developer Tools', Upvotes: '410', URL: 'https://devutils.com' }
    ]
  ];

  /**
   * Runs inside active Chrome tab via chrome.scripting.executeScript.
   * Zero eval, zero external calls. Detects repeating cards/tables and builds a JSON recipe.
   */
  function pageAutoDetectScript() {
    const cleanText = (el) => (el ? (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim() : '');
    const isVisible = (el) => {
      if (!el) return false;
      if (el.offsetParent !== null) return true;
      const st = window.getComputedStyle ? window.getComputedStyle(el) : null;
      return st ? (st.display !== 'none' && st.visibility !== 'hidden') : true;
    };

    const safeClasses = (el) => Array.from(el.classList || [])
      .filter((c) => c && !/^(active|selected|hover|focus|is-|js-|reveal|visible|z-\d+|s-featured|AdHolder|puis-)/i.test(c) && /^[a-zA-Z_-][a-zA-Z0-9_-]{1,32}$/.test(c))
      .slice(0, 2);

    const buildCssPath = (el, root) => {
      if (!el || el === root) return '';
      const parts = [];
      let cur = el;
      while (cur && cur !== root && cur.nodeType === 1) {
        if (cur.id && /^[a-zA-Z][a-zA-Z0-9_-]{1,32}$/.test(cur.id) && cur !== el) {
          parts.unshift('#' + cur.id);
          break;
        }
        let seg = cur.tagName.toLowerCase();
        const cls = safeClasses(cur);
        if (cls.length) {
          seg += '.' + cls.join('.');
        }
        if (cur.parentElement) {
          const sameTag = Array.from(cur.parentElement.children).filter((s) => s.tagName === cur.tagName);
          if (!cls.length) {
            if (sameTag.length > 1) {
              seg += ':nth-of-type(' + (sameTag.indexOf(cur) + 1) + ')';
            }
          } else {
            const clsKey = cls.join('.');
            const sameSeg = sameTag.filter((s) => safeClasses(s).join('.') === clsKey);
            if (sameSeg.length > 1) {
              seg += ':nth-of-type(' + (sameTag.indexOf(cur) + 1) + ')';
            }
          }
        }
        parts.unshift(seg);
        cur = cur.parentElement;
      }
      return parts.join(' > ');
    };

    const detectNextSelector = (containerSel) => {
      const isValidNext = (el) => {
        if (!el || !isVisible(el) || el.disabled || el.getAttribute('aria-disabled') === 'true') return false;
        if (containerSel && el.closest(containerSel)) return false;
        return true;
      };
      const exactSelectors = [
        'a[rel="next"]',
        'li.next a',
        'a.morelink',
        'button[aria-label*="next" i]:not([disabled])',
        'a[aria-label*="next" i]',
        'nav a[aria-label*="next" i], [class*="pagination" i] a[aria-label*="next" i]',
        '[class*="pagination" i] [class*="next" i] a:not([disabled])',
        '[class*="next" i] a:not([disabled])',
        'a[class*="next" i]:not([disabled])',
        'button[class*="next" i]:not([disabled])'
      ];
      for (const sel of exactSelectors) {
        try {
          const all = Array.from(document.querySelectorAll(sel)).filter(isValidNext);
          if (all.length > 0) return sel;
        } catch (_) {}
      }
      const clickable = Array.from(document.querySelectorAll('a, button'));
      for (let i = clickable.length - 1; i >= 0; i--) {
        const el = clickable[i];
        if (!isValidNext(el)) continue;
        const txt = cleanText(el).toLowerCase();
        if (/^((next(\s+page)?)|more|›|»|→|(load|show)\s+more|(view|see|show)\s+all(\s+\w+){0,3})$/.test(txt)) {
          return 'text:' + txt;
        }
      }
      return '';
    };

    // 1. Evaluate clean HTML data <table> (competes against card groups by score)
    let bestTable = null;
    let bestTableScore = 0;

    const dataTables = Array.from(document.querySelectorAll('table')).filter((t) => {
      if (t.querySelector('table')) return false;
      const trs = Array.from(t.querySelectorAll('tbody tr, tr'));
      if (trs.length < 3) return false;
      const multiCellRows = trs.filter((tr) => tr.querySelectorAll('td, th').length >= 2);
      if (multiCellRows.length < 3) return false;
      const hasHeaders = t.querySelectorAll('thead th, tr:first-child th').length >= 2;
      const counts = multiCellRows.map((tr) => tr.querySelectorAll('td, th').length);
      const consistent = counts.every((c) => c === counts[0]);
      return hasHeaders || consistent;
    });

    if (dataTables.length > 0) {
      dataTables.sort((a, b) => b.querySelectorAll('tr').length - a.querySelectorAll('tr').length);
      const tbl = dataTables[0];
      const tblPath = buildCssPath(tbl, document.body) || 'table';
      const headerCells = Array.from(tbl.querySelectorAll('thead th, tr:first-child th'));
      const headers = headerCells.map((th, i) => cleanText(th) || ('Column ' + (i + 1)));
      const trs = Array.from(tbl.querySelectorAll('tbody tr'));
      const bodyRows = (trs.length >= 2 ? trs : Array.from(tbl.querySelectorAll('tr')).slice(1))
        .filter((tr) => tr.querySelectorAll('td').length >= 2)
        .slice(0, 100);

      const rows = bodyRows.map((tr) => {
        const cells = Array.from(tr.querySelectorAll('td'));
        const obj = {};
        cells.forEach((td, i) => {
          const key = headers[i] || ('Column ' + (i + 1));
          obj[key] = cleanText(td);
        });
        return obj;
      }).filter((r) => Object.values(r).some(Boolean));

      if (rows.length >= 2) {
        const colCount = Object.keys(rows[0]).length;
        bestTableScore = rows.length * Math.min(colCount, 6) * 45;
        const fields = Object.keys(rows[0]).map((k, idx) => ({
          name: k,
          selector: 'td:nth-child(' + (idx + 1) + ')',
          attr: 'text'
        }));
        bestTable = {
          tbl,
          result: {
            domain: location.hostname,
            url: location.href,
            totalMatched: rows.length,
            recipe: {
              containerSelector: tblPath + ' tbody tr',
              fields,
              nextSelector: detectNextSelector()
            },
            rows
          }
        };
      }
    }

    // 2. Repeating card / list / row group detector (collect top 3 distinct candidates)
    const scoredGroups = [];

    const medianLen = (els) => {
      const lens = els.slice(0, 9).map((el) => cleanText(el).length).sort((a, b) => a - b);
      return lens.length ? lens[Math.floor(lens.length / 2)] : 0;
    };

    const parents = Array.from(document.querySelectorAll('main, section, ul, ol, div, tbody')).slice(0, 1500);
    for (const parent of parents) {
      if (parent.closest('aside, nav, header, footer, [class*="footer" i], [id*="footer" i]')) continue;
      const children = Array.from(parent.children).filter(
        (c) => isVisible(c) && !/^(SCRIPT|STYLE|NAV|HEADER|FOOTER|ASIDE|NOSCRIPT)$/.test(c.tagName) && !/\b(hidden|tw-hidden)\b/.test(c.className || '')
      );
      if (children.length < 3 || children.length > 500) continue;

      const sigMap = new Map();
      for (const ch of children) {
        const sig = ch.tagName + '.' + safeClasses(ch).join('.');
        if (!sigMap.has(sig)) sigMap.set(sig, []);
        sigMap.get(sig).push(ch);
      }

      for (const [sig, items] of sigMap.entries()) {
        if (items.length < 3) continue;
        const medText = medianLen(items);
        if (medText < 10 || medText > 1600) continue;
        const hasLinks = items.slice(0, 5).some((el) => el.querySelector('a[href]'));
        const hasHeading = items.slice(0, 5).some((el) => el.querySelector('h1, h2, h3, h4, .titleline'));
        const score = items.length * Math.min(medText, 180) * (hasLinks ? 1.35 : 1) * (hasHeading ? 1.25 : 1);
        scoredGroups.push({ parent, items, sig, score });
      }
    }

    scoredGroups.sort((a, b) => b.score - a.score);
    const distinctGroups = [];
    for (const g of scoredGroups) {
      if (!distinctGroups.some((d) => d.parent === g.parent || d.parent.contains(g.parent) || g.parent.contains(d.parent))) {
        distinctGroups.push(g);
      }
      if (distinctGroups.length >= 3) break;
    }

    const extractGroupCandidate = (grp, highlight) => {
      const isJunkSibling = (el) => {
        if (el.matches('[class*="pagination" i], [class*="carousel" i], [role="navigation"], [class*="s-widget" i]:not([data-component-type="s-search-result"])')) return true;
        if (el.querySelector('[class*="pagination" i], [aria-label*="pagination" i]') && !el.querySelector('[data-component-type="s-search-result"]')) return true;
        const t = cleanText(el);
        return /^(previous page|next page|related searches|brands related to your search|more results|need help\?)/i.test(t);
      };

      const rawItems = grp.items.slice();
      const cleanItems = rawItems.filter((el) => !isJunkSibling(el));
      const bestGroup = { ...grp, items: cleanItems.length >= 3 ? cleanItems : rawItems };

    // 2b. Drill down if bestGroup consists of category/section wrappers containing repeating cards
    let drilledCardSeg = '';
    if (bestGroup.items.length >= 3 && bestGroup.items.length <= 25) {
      const subSigCounts = new Map();
      for (const sec of bestGroup.items) {
        const subChildren = Array.from(sec.children).filter(
          (c) => isVisible(c) && !/^(SCRIPT|STYLE|NAV|HEADER|FOOTER|ASIDE|NOSCRIPT)$/.test(c.tagName)
        );
        const localMap = new Map();
        for (const sc of subChildren) {
          const s = sc.tagName.toLowerCase() + (safeClasses(sc).length ? '.' + safeClasses(sc).join('.') : '');
          if (!localMap.has(s)) localMap.set(s, []);
          localMap.get(s).push(sc);
        }
        for (const [s, arr] of localMap.entries()) {
          if (arr.length >= 3) {
            if (!subSigCounts.has(s)) subSigCounts.set(s, { sections: 0, items: [] });
            const entry = subSigCounts.get(s);
            entry.sections += 1;
            entry.items.push(...arr);
          }
        }
      }
      let bestSub = null;
      for (const [s, entry] of subSigCounts.entries()) {
        if (entry.sections >= Math.ceil(bestGroup.items.length * 0.5) && entry.items.length >= bestGroup.items.length * 2) {
          const med = medianLen(entry.items);
          const hasLinks = entry.items.slice(0, 5).some((el) => el.querySelector('a[href]'));
          if (med >= 20 && med <= 600 && hasLinks) {
            if (!bestSub || entry.items.length > bestSub.items.length) {
              bestSub = { seg: s, items: entry.items };
            }
          }
        }
      }
      if (bestSub) {
        bestGroup.sectionItems = bestGroup.items;
        bestGroup.items = bestSub.items;
        drilledCardSeg = bestSub.seg;
      }
    }

    // Tighten with shared semantic discriminator attribute (e.g., data-component-type="s-search-result")
    let attrFilter = '';
    for (const attrName of ['data-component-type', 'data-testid']) {
      const valCounts = new Map();
      for (const el of bestGroup.items) {
        const val = el.getAttribute(attrName);
        if (val && /^[a-zA-Z0-9_-]{2,48}$/.test(val)) {
          valCounts.set(val, (valCounts.get(val) || 0) + 1);
        }
      }
      let topVal = '';
      let topCount = 0;
      for (const [val, cnt] of valCounts.entries()) {
        if (cnt > topCount) {
          topVal = val;
          topCount = cnt;
        }
      }
      if (topCount >= 3 && topCount >= Math.ceil(bestGroup.items.length * 0.6)) {
        attrFilter = `[${attrName}="${topVal}"]`;
        bestGroup.items = bestGroup.items.filter((el) => el.getAttribute(attrName) === topVal);
        break;
      }
    }

    // Pick a representative sample item (score cards so widgets/ads don't become the template)
    const isLikelyAd = (el) => /\b(AdHolder|s-featured-result-item)\b/i.test(el.className || '') || /^\s*Sponsored\b/i.test(cleanText(el));
    const scoreSample = (el) => {
      let s = 0;
      const h = el.querySelector('h1, h2, h3, h4');
      if (h && cleanText(h).length >= 6) s += 4;
      if (el.querySelector('a[href]')) s += 3;
      if (el.querySelector('.a-price .a-offscreen') || /[$£€¥]\s?\d[\d.,]*/.test(cleanText(el))) s += 3;
      if (el.querySelector('img[src]')) s += 2;
      if (el.querySelector('.a-icon-alt, [aria-label*="out of 5" i], [aria-label*="star" i]')) s += 2;
      if (isLikelyAd(el)) s -= 2;
      return s;
    };
    const nonJunkPool = bestGroup.items.filter((el) => !isJunkSibling(el));
    const samplePool = nonJunkPool.length ? nonJunkPool : bestGroup.items;
    const sample = samplePool.slice().sort((a, b) => scoreSample(b) - scoreSample(a))[0] || bestGroup.items[0];
    const fields = [];
    const usedEls = new Set();

    const pickSelector = (el, fallbacks) => {
      const primary = buildCssPath(el, sample);
      const probe = bestGroup.items.slice(0, 8);
      const candidates = [primary, ...(fallbacks || [])].filter(Boolean);
      let bestSel = candidates[0] || '';
      let bestHits = -1;
      for (const sel of candidates) {
        let hits = 0;
        for (const it of probe) {
          try { if (it.querySelector(sel)) hits++; } catch (_) {}
        }
        if (hits > bestHits) {
          bestHits = hits;
          bestSel = sel;
        }
        if (hits >= Math.ceil(probe.length * 0.75)) break;
      }
      return bestSel;
    };

    // Title (prefer explicit headline links or non-numeric bold/link text)
    const isTitleCandidate = (el, maxLen = 120) => {
      const t = cleanText(el);
      return t.length >= 2 && t.length <= maxLen && !/^\d+([.,]\d+)?$/.test(t) && !/^sponsored/i.test(t);
    };
    const headingCandidates = [
      sample.querySelector('.titleline > a'),
      sample.querySelector('h1 a[title], h2 a[title], h3 a[title], h4 a[title]'),
      ...Array.from(sample.querySelectorAll('h1, h2, h3, h4'))
    ];
    const secondaryTitleCandidates = [
      ...Array.from(sample.querySelectorAll('[class*="title" i] a, [class*="title" i], [class*="heading" i], [class*="name" i], strong, [class*="font-semibold"], [class*="font-bold"]')),
      ...Array.from(sample.querySelectorAll('a[href]'))
    ];
    const titleEl =
      headingCandidates.find((el) => el && isTitleCandidate(el, 260)) ||
      secondaryTitleCandidates.find((el) => el && isTitleCandidate(el, 120)) ||
      null;
    const titleText = titleEl ? cleanText(titleEl) : '';
    if (titleEl && titleText) {
      usedEls.add(titleEl);
      const titleAttr = titleEl.getAttribute('title');
      const useTitleAttr = Boolean(titleAttr && (titleText.endsWith('...') || titleAttr.length > titleText.length));
      const titleTag = titleEl.tagName.toLowerCase();
      const titleFallbacks = /^h[1-4]$/.test(titleTag) ? [titleTag, 'h2, h3, h4'] : ['h3, h2, strong, a'];
      fields.push({
        name: 'Title',
        selector: pickSelector(titleEl, titleFallbacks) || 'h3, h2, strong, a',
        attr: useTitleAttr ? 'title' : 'text'
      });
    }

    // Price (prefer leaf price nodes like p.price_color, span.price, data, or .a-price .a-offscreen)
    const priceEl =
      sample.querySelector('.a-price .a-offscreen') ||
      Array.from(sample.querySelectorAll('p, span, strong, b, div, data'))
        .find((el) => !usedEls.has(el) && el.children.length === 0 && /^[$£€¥]\s?\d[\d.,]*|\d[\d.,]*\s?(USD|EUR|GBP|CAD)$/i.test(cleanText(el)));
    if (priceEl) {
      usedEls.add(priceEl);
      const priceFallbacks = priceEl.matches('.a-offscreen') ? ['.a-price .a-offscreen'] : ['p, span, data'];
      fields.push({ name: 'Price', selector: pickSelector(priceEl, priceFallbacks) || 'p, span', attr: 'text' });
    }

    // Rating (e.g., 4.8 ★, 4.9 out of 5, aria-label="4.7 stars", .a-icon-alt, (120))
    const ratingEl =
      sample.querySelector('[aria-label*="out of 5" i], .a-icon-alt') ||
      Array.from(sample.querySelectorAll('span, div, small, [aria-label*="star" i], [aria-label*="rating" i]'))
      .find((el) => {
        if (usedEls.has(el) || !isVisible(el) || el.closest('[class*="popover" i], [aria-hidden="true"]')) return false;
        const txt = cleanText(el);
        const aria = el.getAttribute('aria-label') || '';
        return (
          (el.matches('[class*="rating" i], [class*="star" i]') && (txt.length > 0 || aria.length > 0)) ||
          /^(\d\.\d(\s?★|\s?out of 5)?|\(\d[\d,]*\))$/.test(txt) ||
          /^\d\.\d\s?(stars?|out of 5)/i.test(aria)
        );
      });
    if (ratingEl) {
      usedEls.add(ratingEl);
      const rTxt = cleanText(ratingEl);
      const rAria = ratingEl.getAttribute('aria-label') || '';
      fields.push({
        name: 'Rating',
        selector: pickSelector(ratingEl, ['[aria-label*="out of 5" i]', '.a-icon-alt', '[aria-label*="star" i]', 'span']) || 'span',
        attr: (!rTxt && rAria) ? 'aria-label' : 'text'
      });
    }

    // Location / Work Mode / Salary badge (before Summary so it isn't swallowed as Summary)
    const locEl = Array.from(sample.querySelectorAll('span, div, small'))
      .find((el) => {
        if (usedEls.has(el) || !isVisible(el) || el.closest('[class*="popover" i], [aria-hidden="true"]')) return false;
        if (titleEl && (titleEl.contains(el) || el.contains(titleEl))) return false;
        const txt = cleanText(el);
        if (!txt || txt === titleText || txt.length > 160) return false;
        return (
          el.matches('[class*="location" i], [class*="salary" i], [class*="remote" i]') ||
          /^(in office|remote|hybrid|onsite|\$\d+k)/i.test(txt)
        );
      });
    if (locEl) {
      usedEls.add(locEl);
      fields.push({ name: 'Location', selector: pickSelector(locEl, ['span']) || 'span', attr: 'text' });
    }

    // Phone (inside card)
    const phoneEl = Array.from(sample.querySelectorAll('a[href^="tel:"], [class*="phone" i], [class*="tel" i], span, div'))
      .find((el) => {
        if (usedEls.has(el) || !isVisible(el) || el.closest('[class*="popover" i], [aria-hidden="true"]')) return false;
        const txt = cleanText(el);
        return (el.matches('a[href^="tel:"], [class*="phone" i], [class*="tel" i]') && /\d{3}/.test(txt)) ||
          (el.children.length === 0 && /^(?:\+?\d{1,3}[\s.-]?)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}$/.test(txt));
      });
    if (phoneEl && cleanText(phoneEl)) {
      usedEls.add(phoneEl);
      fields.push({ name: 'Phone', selector: pickSelector(phoneEl, ['a[href^="tel:"]', '[class*="phone" i]']) || 'a[href^="tel:"]', attr: 'text' });
    }

    // Email (inside card)
    const emailEl = Array.from(sample.querySelectorAll('a[href^="mailto:"], span, div, a'))
      .find((el) => {
        if (usedEls.has(el) || !isVisible(el)) return false;
        const txt = cleanText(el);
        return el.matches('a[href^="mailto:"]') || (el.children.length === 0 && /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(txt));
      });
    if (emailEl) {
      usedEls.add(emailEl);
      fields.push({ name: 'Email', selector: pickSelector(emailEl, ['a[href^="mailto:"]']) || 'a[href^="mailto:"]', attr: 'text' });
    }

    // Street Address (inside card)
    const addrEl = Array.from(sample.querySelectorAll('[class*="adr" i], [class*="address" i], [class*="street" i], span, div, p'))
      .find((el) => {
        if (usedEls.has(el) || !isVisible(el) || el.closest('[class*="popover" i], [aria-hidden="true"]')) return false;
        if (titleEl && (titleEl.contains(el) || el.contains(titleEl))) return false;
        const txt = cleanText(el);
        if (!txt || txt === titleText || txt.length > 140) return false;
        return el.matches('[class*="adr" i], [class*="address" i], [class*="street" i]') ||
          (el.children.length === 0 && /^\d{1,6}\s+[A-Za-z0-9.\s]+(?:St|Street|Ave|Blvd|Rd|Dr|Ln|Way|Pkwy)\b/i.test(txt));
      });
    if (addrEl) {
      usedEls.add(addrEl);
      fields.push({ name: 'Address', selector: pickSelector(addrEl, ['[class*="adr" i]', '[class*="address" i]']) || 'div', attr: 'text' });
    }

    // Explicit External Website Link (distinct from listing URL)
    const siteEl = Array.from(sample.querySelectorAll('a[href]'))
      .find((a) => {
        const txt = cleanText(a).toLowerCase();
        return a.matches('[class*="website" i], [class*="track-visit-website" i]') || /^(website|visit website|visit site|official site)$/.test(txt);
      });
    if (siteEl) {
      fields.push({ name: 'Website', selector: pickSelector(siteEl, ['a[class*="website" i]']) || 'a[href]', attr: 'href' });
    }

    // Summary / Quote / Description (avoid duplicating Title, Price, Rating, Location, Phone, Email, or Address)
    const descEl = Array.from(sample.querySelectorAll('p, [class*="desc" i], [class*="sub" i], [class*="company" i], [class*="text" i], span, div'))
      .find((el) => {
        if (usedEls.has(el)) return false;
        if (titleEl && (titleEl.contains(el) || el.contains(titleEl))) return false;
        if (priceEl && (priceEl.contains(el) || el.contains(priceEl))) return false;
        if (ratingEl && (ratingEl.contains(el) || el.contains(ratingEl))) return false;
        if (locEl && (locEl.contains(el) || el.contains(locEl))) return false;
        if (phoneEl && (phoneEl.contains(el) || el.contains(phoneEl))) return false;
        if (addrEl && (addrEl.contains(el) || el.contains(addrEl))) return false;
        if (el.closest('button, [class*="popover" i], [class*="tooltip" i], [aria-hidden="true"]')) return false;
        if (!isVisible(el)) return false;
        if (el.tagName === 'DIV' && el.children.length > 0 && !el.matches('[class*="desc" i], [class*="sub" i], [class*="company" i]')) return false;
        const txt = cleanText(el);
        const minLen = el.matches('[class*="company" i]') ? 3 : 10;
        return txt.length >= minLen && txt.length <= 280 && txt !== titleText && !/^(sponsor|sponsored|star|follow|upvote)$/i.test(txt) && !/^[$£€¥]\s?\d[\d.,]*$/.test(txt);
      });
    if (descEl) {
      usedEls.add(descEl);
      fields.push({ name: 'Summary', selector: pickSelector(descEl, ['p']) || 'p', attr: 'text' });
    }

    // Author / Metric / Tag
    const metaEl = Array.from(sample.querySelectorAll('small, span, div, a'))
      .find((el) => !usedEls.has(el) && isVisible(el) && !el.closest('[class*="popover" i], [aria-hidden="true"]') && (
        el.matches('[class*="author" i], [class*="vote" i], [class*="score" i], [class*="badge" i]') ||
        /^[$€£¥]?\s?\d[\d.,]*(\s?(votes|pts|points|reviews|\/mo|k|★))?$/i.test(cleanText(el))
      ));
    if (metaEl && cleanText(metaEl)) {
      usedEls.add(metaEl);
      fields.push({ name: 'Metric', selector: pickSelector(metaEl, ['span']) || 'span', attr: 'text' });
    }

    // Primary URL (prefer headline/card links over vote/utility links)
    const linkEl =
      sample.querySelector('.titleline > a[href]') ||
      sample.querySelector('h1 a[href], h2 a[href], h3 a[href], h4 a[href]') ||
      (titleEl && titleEl.closest('a[href]')) ||
      sample.querySelector('a[href]:not([href^="#"]):not([href^="javascript:"]):not([href*="vote?"])');
    if (linkEl) {
      fields.push({ name: 'URL', selector: pickSelector(linkEl, ['h2 a[href]', 'h3 a[href]', 'a[href]']) || 'a[href]', attr: 'href' });
    }

    // Product Image
    const imgEl = sample.querySelector('img[src]');
    if (imgEl) {
      fields.push({ name: 'Image', selector: pickSelector(imgEl, ['img[src]']) || 'img[src]', attr: 'src' });
    }

    if (fields.length === 0) {
      fields.push({ name: 'Text', selector: ':scope', attr: 'text' });
    }

    const readField = (item, f) => {
      const target = !f.selector || f.selector === ':scope' ? item : item.querySelector(f.selector);
      if (!target) return '';
      if (f.attr === 'href') return target.href || target.getAttribute('href') || '';
      if (f.attr === 'src') return target.src || target.getAttribute('src') || '';
      if (f.attr === 'title') return (target.getAttribute('title') || cleanText(target)).trim();
      if (f.attr === 'aria-label') return (target.getAttribute('aria-label') || cleanText(target)).trim();
      return cleanText(target);
    };

    const hasNonImageField = fields.some((f) => f.name !== 'Image');
    const rows = bestGroup.items.map((item) => {
      if (highlight) {
        item.style.outline = '2px solid rgba(79, 70, 229, 0.75)';
        setTimeout(() => { item.style.outline = ''; }, 1800);
      }
      const row = {};
      for (const f of fields) row[f.name] = readField(item, f);
      return row;
    }).filter((r) => hasNonImageField ? Object.entries(r).some(([k, v]) => k !== 'Image' && Boolean(v)) : Object.values(r).some(Boolean));

    const parentPath = buildCssPath(bestGroup.parent, document.body) || 'body';
    const firstDirect = (bestGroup.sectionItems || bestGroup.items)[0];
    const childTag = firstDirect.tagName.toLowerCase();
    const childCls = safeClasses(firstDirect);
    const directSelector = parentPath + ' > ' + childTag + (childCls.length ? '.' + childCls.join('.') : '') + (drilledCardSeg ? '' : attrFilter);
    const containerSelector = drilledCardSeg ? directSelector + ' > ' + drilledCardSeg + attrFilter : directSelector;

    return {
      label: rows.length + ' cards (' + childTag + ')',
      score: grp.score,
      recipe: {
        containerSelector,
        fields,
        nextSelector: detectNextSelector(containerSelector)
      },
      rows
    };
    };

    const allCandidates = [];
    if (bestTable) {
      allCandidates.push({
        label: bestTable.result.rows.length + ' table rows',
        score: bestTableScore,
        recipe: bestTable.result.recipe,
        rows: bestTable.result.rows
      });
    }
    distinctGroups.forEach((g, idx) => {
      const cand = extractGroupCandidate(g, idx === 0 && (!bestTable || bestTableScore < g.score));
      if (cand && cand.rows.length) allCandidates.push(cand);
    });
    allCandidates.sort((a, b) => b.score - a.score);
    const finalCandidates = allCandidates.slice(0, 3);

    if (!finalCandidates.length) {
      return { domain: location.hostname, url: location.href, totalMatched: 0, recipe: null, rows: [], candidates: [] };
    }
    if (bestTable && finalCandidates[0].score === bestTableScore) {
      bestTable.tbl.style.outline = '2px solid #4F46E5';
      bestTable.tbl.style.outlineOffset = '3px';
      setTimeout(() => { bestTable.tbl.style.outline = ''; }, 1800);
    }

    const top = finalCandidates[0];
    return {
      domain: location.hostname,
      url: location.href,
      totalMatched: top.rows.length,
      recipe: top.recipe,
      rows: top.rows,
      candidates: finalCandidates.map((c) => ({ label: c.label, recipe: c.recipe, rows: c.rows }))
    };
  }

  /**
   * Executes a strict JSON CSS-selector recipe inside the active tab (zero eval).
   */
  function pageRunRecipeScript(recipe) {
    const cleanText = (el) => (el ? (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim() : '');
    const hasNonImageField = (recipe.fields || []).some((f) => f.name !== 'Image');
    const items = Array.from(document.querySelectorAll(recipe.containerSelector || 'tr'));
    const rows = items.map((item) => {
      const row = {};
      for (const f of recipe.fields || []) {
        const target = !f.selector || f.selector === ':scope' ? item : item.querySelector(f.selector);
        if (!target) {
          row[f.name] = '';
        } else if (f.attr === 'href') {
          row[f.name] = target.href || target.getAttribute('href') || '';
        } else if (f.attr === 'src') {
          row[f.name] = target.src || target.getAttribute('src') || '';
        } else if (f.attr === 'title') {
          row[f.name] = (target.getAttribute('title') || cleanText(target)).trim();
        } else if (f.attr === 'aria-label') {
          row[f.name] = (target.getAttribute('aria-label') || cleanText(target)).trim();
        } else {
          row[f.name] = cleanText(target);
        }
      }
      return row;
    }).filter((r) => hasNonImageField ? Object.entries(r).some(([k, v]) => k !== 'Image' && Boolean(v)) : Object.values(r).some(Boolean));

    let errorType = '';
    if (!rows.length) {
      const headText = (
        document.title +
        ' ' +
        Array.from(document.querySelectorAll('h1, h2')).slice(0, 3).map(cleanText).join(' ')
      ).trim();
      const sample = (headText + ' ' + cleanText(document.body).slice(0, 500)).trim();
      if (/(verify you are human|are you a robot|robot or human|captcha|unusual traffic|security check|attention required)/i.test(sample)) {
        errorType = 'captcha';
      } else if (/\b(500|502|503|504|429)\b|internal server error|bad gateway|service unavailable|too many requests|experiencing technical difficulties/i.test(sample)) {
        errorType = 'server';
      }
    }

    return { rows, url: location.href, errorType };
  }

  function pageClickNextScript(nextSelector, containerSelector) {
    const cleanText = (el) => (el ? (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim() : '');
    const isAllowed = (el) => {
      if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true') return false;
      if (el.offsetParent === null) return false;
      if (containerSelector && el.closest(containerSelector)) return false;
      return true;
    };
    if (!nextSelector) {
      const before = document.body.scrollHeight;
      window.scrollTo({ top: before, behavior: 'smooth' });
      return { action: 'scrolled', ok: true };
    }
    let btn = null;
    if (nextSelector.startsWith('text:')) {
      const targetTxt = nextSelector.slice(5).toLowerCase();
      const matches = Array.from(document.querySelectorAll('a, button')).filter(
        (el) => isAllowed(el) && cleanText(el).toLowerCase() === targetTxt
      );
      btn = matches[matches.length - 1] || null;
    } else {
      const matches = Array.from(document.querySelectorAll(nextSelector)).filter(isAllowed);
      btn = matches.find((el) => el.closest('nav, [role="navigation"], [class*="pagination" i], [class*="pager" i]')) || matches[matches.length - 1] || null;
    }
    if (!btn) return { action: 'none', ok: false };
    btn.click();
    return { action: 'clicked', ok: true };
  }

  function pageSkeletonScript() {
    const clone = document.body.cloneNode(true);
    clone.querySelectorAll('script, style, svg, noscript, iframe').forEach((n) => n.remove());
    const lines = [];
    const walk = (el, depth) => {
      if (depth > 5 || lines.length > 90) return;
      if (el.nodeType !== 1) return;
      const tag = el.tagName.toLowerCase();
      const cls = Array.from(el.classList || []).slice(0, 2).join('.');
      const txt = (el.childElementCount === 0 ? (el.textContent || '').trim().slice(0, 60) : '');
      lines.push('  '.repeat(depth) + '<' + tag + (cls ? '.' + cls : '') + '>' + (txt ? ' ' + txt : ''));
      Array.from(el.children).slice(0, 12).forEach((ch) => walk(ch, depth + 1));
    };
    walk(clone, 0);
    return {
      domain: location.hostname,
      url: location.href,
      title: document.title,
      skeleton: lines.join('\n').slice(0, 4500)
    };
  }

  function pageStartPickerScript(containerSelector) {
    if (typeof window.__scPickerCleanup === 'function') {
      window.__scPickerCleanup();
    }

    const cleanText = (el) => (el ? (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim() : '');
    const buildRelPath = (el, root) => {
      if (!el || el === root) return ':scope';
      const parts = [];
      let cur = el;
      while (cur && cur !== root && cur.nodeType === 1) {
        let seg = cur.tagName.toLowerCase();
        const cls = Array.from(cur.classList || [])
          .filter((c) => c && !/^(active|selected|hover|focus|is-|js-|tw-)/.test(c) && /^[a-zA-Z_-][a-zA-Z0-9_-]{1,28}$/.test(c))
          .slice(0, 2);
        if (cls.length) {
          seg += '.' + cls.join('.');
        } else if (cur.parentElement) {
          const same = Array.from(cur.parentElement.children).filter((s) => s.tagName === cur.tagName);
          if (same.length > 1) seg += ':nth-of-type(' + (same.indexOf(cur) + 1) + ')';
        }
        parts.unshift(seg);
        cur = cur.parentElement;
      }
      return parts.join(' > ') || ':scope';
    };

    const banner = document.createElement('div');
    banner.id = '__sc-picker-banner';
    banner.textContent = '🎯 ScrapeCraft Picker — Click any element on the page to add as a column (ESC to cancel)';
    Object.assign(banner.style, {
      position: 'fixed', top: '12px', left: '50%', transform: 'translateX(-50%)',
      zIndex: '2147483647', background: '#0F172A', color: '#F8FAFC',
      padding: '8px 16px', borderRadius: '999px', fontSize: '12px', fontWeight: '600',
      fontFamily: '-apple-system, BlinkMacSystemFont, Inter, sans-serif',
      boxShadow: '0 10px 28px rgba(15,23,42,0.35)', border: '1px solid #4F46E5', pointerEvents: 'none'
    });

    const box = document.createElement('div');
    box.id = '__sc-picker-box';
    Object.assign(box.style, {
      position: 'fixed', zIndex: '2147483646', pointerEvents: 'none',
      border: '2px solid #4F46E5', background: 'rgba(79, 70, 229, 0.12)',
      borderRadius: '4px', transition: 'all 60ms ease-out', display: 'none'
    });

    document.documentElement.appendChild(banner);
    document.documentElement.appendChild(box);

    const onMove = (e) => {
      const el = document.elementFromPoint(e.clientX, e.clientY);
      if (!el || el === banner || el === box || el === document.documentElement || el === document.body) {
        box.style.display = 'none';
        return;
      }
      const r = el.getBoundingClientRect();
      box.style.display = 'block';
      box.style.left = r.left + 'px';
      box.style.top = r.top + 'px';
      box.style.width = r.width + 'px';
      box.style.height = r.height + 'px';
    };

    const cleanup = () => {
      document.removeEventListener('mousemove', onMove, true);
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('keydown', onKey, true);
      banner.remove();
      box.remove();
      window.__scPickerCleanup = null;
    };

    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        cleanup();
        chrome.runtime.sendMessage({ type: 'SC_PICKER_CANCELLED' }).catch(() => {});
      }
    };

    const onClick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const target = document.elementFromPoint(e.clientX, e.clientY);
      cleanup();
      if (!target) return;

      const rootCard = containerSelector ? target.closest(containerSelector) : null;
      const selector = buildRelPath(target, rootCard || document.body);
      const txt = cleanText(target);
      let attr = 'text';
      let name = 'Custom';

      if (target.tagName === 'IMG') {
        attr = 'src';
        name = 'Image';
      } else if (target.tagName === 'A' && target.hasAttribute('href')) {
        if (/^mailto:/i.test(target.getAttribute('href'))) {
          attr = 'text';
          name = 'Email';
        } else if (txt.length < 3) {
          attr = 'href';
          name = 'Link';
        } else {
          name = 'Label';
        }
      } else if (/^[$£€¥]\s?\d/.test(txt)) {
        name = 'Price';
      } else if (/@/.test(txt)) {
        name = 'Email';
      }

      chrome.runtime.sendMessage({
        type: 'SC_PICKED_ELEMENT',
        hasContainer: Boolean(rootCard),
        field: { name, selector, attr, sampleText: txt.slice(0, 60) }
      }).catch(() => {});
    };

    window.__scPickerCleanup = cleanup;
    document.addEventListener('mousemove', onMove, true);
    document.addEventListener('click', onClick, true);
    document.addEventListener('keydown', onKey, true);
    return { active: true };
  }

  function pageExtractContactsScript() {
    const seen = new Set();
    const rows = [];
    const addRow = (type, value, source) => {
      const val = String(value || '').trim();
      const key = type + '::' + val.toLowerCase();
      if (!val || seen.has(key)) return;
      seen.add(key);
      rows.push({ Type: type, Value: val, Source: source });
    };

    document.querySelectorAll('a[href^="mailto:"]').forEach((a) => {
      addRow('Email', a.getAttribute('href').replace(/^mailto:/i, '').split('?')[0], 'mailto link');
    });
    document.querySelectorAll('a[href^="tel:"]').forEach((a) => {
      addRow('Phone', a.getAttribute('href').replace(/^tel:/i, ''), 'tel link');
    });
    document.querySelectorAll('a[href]').forEach((a) => {
      const href = a.href || '';
      if (/^https?:\/\/(www\.)?(linkedin\.com|x\.com|twitter\.com|github\.com|instagram\.com)\//i.test(href)) {
        const net = href.match(/(linkedin|x|twitter|github|instagram)/i)?.[1] || 'Social';
        addRow(net.charAt(0).toUpperCase() + net.slice(1), href, 'social link');
      }
    });

    const bodyText = (document.body.innerText || '').slice(0, 120000);
    const emails = bodyText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || [];
    emails.slice(0, 50).forEach((em) => addRow('Email', em, 'page text'));
    const phones = bodyText.match(/(?:\+?\d{1,3}[\s.-]?)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}/g) || [];
    phones.slice(0, 30).forEach((ph) => addRow('Phone', ph, 'page text'));

    return { domain: location.hostname, url: location.href, rows };
  }

  async function pageFetchDetailScript(detailUrl) {
    try {
      const res = await fetch(detailUrl, { credentials: 'include' });
      if (!res.ok) return { ok: false };
      const html = await res.text();
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const mail = doc.querySelector('a[href^="mailto:"]');
      const tel = doc.querySelector('a[href^="tel:"]');
      const social = Array.from(doc.querySelectorAll('a[href]')).find((a) =>
        /linkedin\.com|x\.com|twitter\.com|github\.com/i.test(a.href || '')
      );
      const text = (doc.body ? doc.body.textContent : '') || '';
      const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
      const phoneMatch = text.match(/(?:\+?\d{1,3}[\s.-]?)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}/);
      const metaDesc = doc.querySelector('meta[name="description"]')?.getAttribute('content') || '';
      const pageTitle = (doc.querySelector('h1')?.textContent || doc.title || '').replace(/\s+/g, ' ').trim().slice(0, 120);
      return {
        ok: true,
        Title: pageTitle,
        Email: mail ? mail.getAttribute('href').replace(/^mailto:/i, '').split('?')[0] : (emailMatch ? emailMatch[0] : ''),
        Phone: tel ? tel.getAttribute('href').replace(/^tel:/i, '') : (phoneMatch ? phoneMatch[0] : ''),
        Social: social ? social.href : '',
        DetailDesc: metaDesc.trim().slice(0, 180)
      };
    } catch (_) {
      return { ok: false };
    }
  }

  function pageExtractImagesScript() {
    const seen = new Set();
    const rows = [];
    document.querySelectorAll('img[src]').forEach((img) => {
      const src = img.currentSrc || img.src || img.getAttribute('src') || '';
      if (!src || /^data:image\/svg/i.test(src) || seen.has(src)) return;
      const w = img.naturalWidth || img.width || 0;
      const h = img.naturalHeight || img.height || 0;
      if (w > 0 && w < 24 && h > 0 && h < 24) return;
      seen.add(src);
      rows.push({
        Alt: (img.getAttribute('alt') || '').replace(/\s+/g, ' ').trim() || 'Image',
        Image: src,
        Width: w ? String(w) : '',
        Height: h ? String(h) : ''
      });
    });
    return { domain: location.hostname, url: location.href, rows: rows.slice(0, 200) };
  }

  const BUILTIN_TEMPLATES = [
    {
      name: 'Amazon Search',
      match: 'amazon.',
      containerSelector: 'div.s-result-item[data-component-type="s-search-result"]',
      fields: [
        { name: 'Title', selector: 'h2 a span, h2 span', attr: 'text' },
        { name: 'Price', selector: '.a-price .a-offscreen', attr: 'text' },
        { name: 'Rating', selector: '.a-icon-alt, [aria-label*="out of 5" i]', attr: 'text' },
        { name: 'URL', selector: 'h2 a[href]', attr: 'href' },
        { name: 'Image', selector: 'img.s-image', attr: 'src' }
      ],
      nextSelector: 'a.s-pagination-next'
    },
    {
      name: 'Yellow Pages Leads',
      match: 'yellowpages.com',
      containerSelector: '.result, .srp-listing',
      fields: [
        { name: 'Title', selector: 'a.business-name', attr: 'text' },
        { name: 'Phone', selector: '.phones', attr: 'text' },
        { name: 'Address', selector: '.street-address', attr: 'text' },
        { name: 'Website', selector: 'a.track-visit-website', attr: 'href' },
        { name: 'Summary', selector: '.categories', attr: 'text' },
        { name: 'URL', selector: 'a.business-name', attr: 'href' }
      ],
      nextSelector: 'a.next'
    },
    {
      name: 'Hacker News',
      match: 'news.ycombinator.com',
      containerSelector: 'tr.athing',
      fields: [
        { name: 'Title', selector: '.titleline > a', attr: 'text' },
        { name: 'URL', selector: '.titleline > a', attr: 'href' },
        { name: 'Metric', selector: '.sitestr', attr: 'text' }
      ],
      nextSelector: 'a.morelink'
    },
    {
      name: 'GitHub Repos / Search',
      match: 'github.com',
      containerSelector: 'article.Box-row, div[data-testid="results-list"] > div',
      fields: [
        { name: 'Title', selector: 'h2 a, h3 a, a[href]', attr: 'text' },
        { name: 'Summary', selector: 'p', attr: 'text' },
        { name: 'URL', selector: 'h2 a, h3 a, a[href]', attr: 'href' }
      ],
      nextSelector: 'a[rel="next"], a.next_page'
    },
    {
      name: 'eBay Listings',
      match: 'ebay.',
      containerSelector: 'li.s-item',
      fields: [
        { name: 'Title', selector: '.s-item__title', attr: 'text' },
        { name: 'Price', selector: '.s-item__price', attr: 'text' },
        { name: 'URL', selector: 'a.s-item__link', attr: 'href' },
        { name: 'Image', selector: 'img', attr: 'src' }
      ],
      nextSelector: 'a.pagination__next'
    },
    {
      name: 'Books to Scrape',
      match: 'books.toscrape.com',
      containerSelector: 'article.product_pod',
      fields: [
        { name: 'Title', selector: 'h3 a', attr: 'title' },
        { name: 'Price', selector: 'p.price_color', attr: 'text' },
        { name: 'URL', selector: 'h3 a', attr: 'href' },
        { name: 'Image', selector: 'img', attr: 'src' }
      ],
      nextSelector: 'li.next a'
    },
    {
      name: 'Quotes to Scrape',
      match: 'quotes.toscrape.com',
      containerSelector: 'div.quote',
      fields: [
        { name: 'Summary', selector: 'span.text', attr: 'text' },
        { name: 'Metric', selector: 'small.author', attr: 'text' },
        { name: 'URL', selector: 'a[href]', attr: 'href' }
      ],
      nextSelector: 'li.next a'
    },
    {
      name: 'RemoteOK Jobs',
      match: 'remoteok.com',
      containerSelector: 'tr.job',
      fields: [
        { name: 'Title', selector: 'h2', attr: 'text' },
        { name: 'Summary', selector: 'h3', attr: 'text' },
        { name: 'Location', selector: '.location', attr: 'text' },
        { name: 'URL', selector: 'a.preventLink', attr: 'href' }
      ],
      nextSelector: ''
    },
    {
      name: 'Walmart Products',
      match: 'walmart.com',
      containerSelector: '[data-item-id], [data-testid="list-view"] > div',
      fields: [
        { name: 'Title', selector: '[data-automation-id="product-title"], span.lh-title', attr: 'text' },
        { name: 'Price', selector: '[data-automation-id="product-price"] .f2, [itemprop="price"], [class*="price" i]', attr: 'text' },
        { name: 'Rating', selector: '[data-testid="product-reviews"], .w_iUH7', attr: 'text' },
        { name: 'URL', selector: 'a[href*="/ip/"], a[href]', attr: 'href' },
        { name: 'Image', selector: 'img[src]', attr: 'src' }
      ],
      nextSelector: 'a[data-testid="NextPage"]'
    },
    {
      name: 'Costco Products',
      match: 'costco.',
      containerSelector: '.product, [automation-id^="productTile"]',
      fields: [
        { name: 'Title', selector: '.description a, [automation-id^="productTitle"], h2, h3', attr: 'text' },
        { name: 'Price', selector: '.price, [automation-id^="itemPrice"]', attr: 'text' },
        { name: 'Rating', selector: '[aria-label*="out of 5" i], .rating', attr: 'text' },
        { name: 'URL', selector: '.description a, a[href]', attr: 'href' },
        { name: 'Image', selector: 'img[src]', attr: 'src' }
      ],
      nextSelector: 'a[aria-label*="Next" i]'
    },
    {
      name: 'Best Buy Products',
      match: 'bestbuy.',
      containerSelector: 'li.sku-item',
      fields: [
        { name: 'Title', selector: 'h4.sku-title a, .sku-title a', attr: 'text' },
        { name: 'Price', selector: '.priceView-customer-price span, [data-testid="customer-price"] span', attr: 'text' },
        { name: 'Rating', selector: '.c-ratings-reviews .visually-hidden, [aria-label*="out of 5" i]', attr: 'text' },
        { name: 'URL', selector: 'h4.sku-title a, .sku-title a', attr: 'href' },
        { name: 'Image', selector: 'img.product-image, img[src]', attr: 'src' }
      ],
      nextSelector: 'a.sku-list-page-next'
    },
    {
      name: 'Target Products',
      match: 'target.com',
      containerSelector: '[data-test="@web/site-top-of-funnel/ProductCardWrapper"], [data-test="product-grid"] > div',
      fields: [
        { name: 'Title', selector: '[data-test="product-title"], a[href*="/p/"]', attr: 'text' },
        { name: 'Price', selector: '[data-test="current-price"]', attr: 'text' },
        { name: 'Rating', selector: '[data-test="ratings"] span, [aria-label*="out of 5" i]', attr: 'text' },
        { name: 'URL', selector: '[data-test="product-title"], a[href*="/p/"]', attr: 'href' },
        { name: 'Image', selector: 'img[src]', attr: 'src' }
      ],
      nextSelector: 'button[data-test="next"]'
    },
    {
      name: 'Etsy Listings',
      match: 'etsy.com',
      containerSelector: 'li.wt-list-unstyled, [data-search-results] li',
      fields: [
        { name: 'Title', selector: 'h3, .v2-listing-card__title', attr: 'text' },
        { name: 'Price', selector: '.currency-value, .lc-price', attr: 'text' },
        { name: 'Rating', selector: '[aria-label*="out of 5" i], .wt-text-title-01', attr: 'text' },
        { name: 'URL', selector: 'a.listing-link, a[href*="/listing/"]', attr: 'href' },
        { name: 'Image', selector: 'img[src]', attr: 'src' }
      ],
      nextSelector: 'a[href*="page="]:last-of-type'
    },
    {
      name: 'AliExpress Products',
      match: 'aliexpress.',
      containerSelector: '[class*="search-item-card-wrapper"], a[href*="/item/"]',
      fields: [
        { name: 'Title', selector: 'h3, [class*="title" i]', attr: 'text' },
        { name: 'Price', selector: '[class*="price-sale" i], [class*="price" i]', attr: 'text' },
        { name: 'URL', selector: 'a[href*="/item/"], :scope', attr: 'href' },
        { name: 'Image', selector: 'img[src]', attr: 'src' }
      ],
      nextSelector: 'button[aria-label*="next" i]'
    },
    {
      name: 'Zillow Listings',
      match: 'zillow.com',
      containerSelector: 'article[data-test="property-card"]',
      fields: [
        { name: 'Price', selector: '[data-test="property-card-price"]', attr: 'text' },
        { name: 'Address', selector: 'address', attr: 'text' },
        { name: 'Summary', selector: 'ul', attr: 'text' },
        { name: 'URL', selector: 'a[data-test="property-card-link"]', attr: 'href' },
        { name: 'Image', selector: 'img[src]', attr: 'src' }
      ],
      nextSelector: 'a[title="Next page"]'
    },
    {
      name: 'Yelp Businesses',
      match: 'yelp.',
      containerSelector: '[data-testid="serp-ia-card"]',
      fields: [
        { name: 'Title', selector: 'h3 a, a[href*="/biz/"]', attr: 'text' },
        { name: 'Rating', selector: '[aria-label*="star rating" i]', attr: 'aria-label' },
        { name: 'Summary', selector: 'p', attr: 'text' },
        { name: 'URL', selector: 'h3 a, a[href*="/biz/"]', attr: 'href' },
        { name: 'Image', selector: 'img[src]', attr: 'src' }
      ],
      nextSelector: 'a.next-link'
    },
    {
      name: 'Product Hunt Launches',
      match: 'producthunt.com',
      containerSelector: '[data-test^="post-item"], section[data-test="homepage-section-0"] > div',
      fields: [
        { name: 'Title', selector: 'a[href*="/posts/"], strong', attr: 'text' },
        { name: 'Summary', selector: 'p, [class*="tagline" i]', attr: 'text' },
        { name: 'Metric', selector: 'button[data-test="vote-button"]', attr: 'text' },
        { name: 'URL', selector: 'a[href*="/posts/"]', attr: 'href' }
      ],
      nextSelector: ''
    },
    {
      name: 'Wellfound Jobs',
      match: 'wellfound.com',
      containerSelector: '[data-test="StartupResult"], [class*="jobListing"]',
      fields: [
        { name: 'Title', selector: 'h2, h3, a[href*="/jobs/"]', attr: 'text' },
        { name: 'Location', selector: '[class*="location" i], span', attr: 'text' },
        { name: 'Summary', selector: 'p, [class*="compensation" i]', attr: 'text' },
        { name: 'URL', selector: 'a[href*="/jobs/"], a[href]', attr: 'href' }
      ],
      nextSelector: ''
    },
    {
      name: 'LinkedIn Jobs',
      match: 'linkedin.com',
      containerSelector: 'li.jobs-search-results__list-item, .base-card',
      fields: [
        { name: 'Title', selector: '.base-search-card__title, h3, a[href*="/jobs/view/"]', attr: 'text' },
        { name: 'Summary', selector: '.base-search-card__subtitle, h4', attr: 'text' },
        { name: 'Location', selector: '.job-search-card__location', attr: 'text' },
        { name: 'URL', selector: 'a.base-card__full-link, a[href*="/jobs/view/"]', attr: 'href' }
      ],
      nextSelector: ''
    },
    {
      name: 'Shopify Themes',
      match: 'themes.shopify.com',
      containerSelector: 'div[data-theme-id], a[href^="/themes/"]',
      fields: [
        { name: 'Title', selector: 'h3, h4, p', attr: 'text' },
        { name: 'Price', selector: '[class*="price" i], span', attr: 'text' },
        { name: 'URL', selector: 'a[href^="/themes/"], :scope', attr: 'href' },
        { name: 'Image', selector: 'img[src]', attr: 'src' }
      ],
      nextSelector: 'a[rel="next"]'
    }
  ];

  global.ScrapeCraftExtractor = {
    SANDBOX_PAGES,
    BUILTIN_TEMPLATES,
    pageAutoDetectScript,
    pageRunRecipeScript,
    pageClickNextScript,
    pageSkeletonScript,
    pageStartPickerScript,
    pageExtractContactsScript,
    pageExtractImagesScript,
    pageFetchDetailScript
  };
})(window);
