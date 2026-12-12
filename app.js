(function () {
  'use strict';

  const GUMROAD_PRODUCT_ID = '1NPyniBuVDHn1OVOxzx6pg==';
  const FREE_ROW_CAP = 50;
  const PACE_PRESETS = {
    safe: { min: 1800, max: 3200, label: 'Safe 2–3s jitter' },
    fast: { min: 900, max: 1500, label: 'Fast 1–1.5s jitter' },
    gentle: { min: 3800, max: 5800, label: 'Gentle 4–6s jitter' }
  };

  const state = {
    mode: 'auto', // 'auto' | 'byok'
    isPro: false,
    pace: 'safe',
    domain: 'sandbox.shipflowlab.com',
    recipe: null,
    candidates: [],
    candidateIdx: 0,
    columns: [],
    disabledCols: new Set(),
    rows: [],
    sandboxPageIdx: 0,
    running: false,
    recipes: [],
    byok: { provider: 'openai', model: '', apiKey: '' }
  };

  const $ = (id) => document.getElementById(id);

  function showToast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => { t.hidden = true; }, 2400);
  }

  async function storageGet(keys) {
    if (window.chrome && chrome.storage && chrome.storage.local) {
      return chrome.storage.local.get(keys);
    }
    const out = {};
    keys.forEach((k) => {
      try {
        const raw = localStorage.getItem('sc_' + k);
        if (raw) out[k] = JSON.parse(raw);
      } catch (_) {}
    });
    return out;
  }

  async function storageSet(obj) {
    if (window.chrome && chrome.storage && chrome.storage.local) {
      return chrome.storage.local.set(obj);
    }
    Object.entries(obj).forEach(([k, v]) => {
      try { localStorage.setItem('sc_' + k, JSON.stringify(v)); } catch (_) {}
    });
  }

  function isChromeExtension() {
    return Boolean(window.chrome && chrome.tabs && chrome.scripting);
  }

  async function getActiveTab() {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    return tabs && tabs[0];
  }

  function updatePlanUI() {
    const badge = $('planBadge');
    if (state.isPro) {
      badge.textContent = 'Pro ✓ Unlimited';
      badge.classList.add('is-pro');
    } else {
      badge.textContent = 'Free • 50 rows';
      badge.classList.remove('is-pro');
    }
    document.querySelectorAll('.pro-mini').forEach((el) => {
      el.style.display = state.isPro ? 'none' : 'inline-block';
    });
  }

  function renderColumns() {
    const box = $('colChips');
    box.innerHTML = '';
    state.columns.forEach((col, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'col-chip' + (state.disabledCols.has(col) ? ' off' : '');
      btn.title = 'Click to toggle • Double-click to rename';
      btn.textContent = (state.disabledCols.has(col) ? '✕ ' : '✓ ') + col;
      btn.addEventListener('click', () => {
        if (state.disabledCols.has(col)) state.disabledCols.delete(col);
        else if (activeColumns().length > 1) state.disabledCols.add(col);
        renderColumns();
        renderTable();
      });
      btn.addEventListener('dblclick', (e) => {
        e.preventDefault();
        const next = window.prompt('Rename column:', col);
        if (!next || !next.trim() || next.trim() === col) return;
        const newName = next.trim();
        state.columns[idx] = newName;
        if (state.disabledCols.has(col)) {
          state.disabledCols.delete(col);
          state.disabledCols.add(newName);
        }
        state.rows = state.rows.map((r) => {
          const copy = { ...r };
          copy[newName] = copy[col];
          delete copy[col];
          return copy;
        });
        if (state.recipe?.fields) {
          state.recipe.fields.forEach((f) => { if (f.name === col) f.name = newName; });
        }
        renderColumns();
        renderTable();
        showToast('Renamed column to ' + newName);
      });
      box.appendChild(btn);
    });
  }

  function activeColumns() {
    return state.columns.filter((c) => !state.disabledCols.has(c));
  }

  function renderTable() {
    const wrap = $('tableWrap');
    const cols = activeColumns();
    $('rowCountPill').textContent = state.rows.length + ' rows matched';

    if (!state.rows.length || !cols.length) {
      wrap.innerHTML = '<div class="empty-state">Click <strong>Detect</strong> to scan repeating cards or tables on this page.</div>';
      return;
    }

    const previewCols = cols;
    const previewRows = state.rows.slice(0, 25);
    let html = '<table><thead><tr>' + previewCols.map((c) => `<th>${escapeHtml(c)}</th>`).join('') + '</tr></thead><tbody>';
    previewRows.forEach((row, idx) => {
      const delay = Math.min(idx * 25, 220);
      html += `<tr class="row-anim" style="animation-delay:${delay}ms">` +
        previewCols.map((c) => `<td title="${escapeHtml(row[c] || '')}">${escapeHtml(row[c] || '')}</td>`).join('') +
        '</tr>';
    });
    html += '</tbody></table>';
    wrap.innerHTML = html;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function setMode(mode) {
    state.mode = mode;
    const seg = document.querySelector('.seg');
    seg.classList.toggle('is-byok', mode === 'byok');
    $('modeAutoBtn').classList.toggle('active', mode === 'auto');
    $('modeByokBtn').classList.toggle('active', mode === 'byok');
    $('detectBtn').querySelector('.btn-label').textContent = mode === 'byok' ? 'AI Detect' : 'Detect';
    $('byokStatusText').innerHTML = mode === 'byok'
      ? 'BYOK AI runs <strong>once on Page 1</strong> ($0 on Pages 2–500)'
      : 'API Key: <strong>Not required</strong> for Auto-Detect';
    if (mode === 'byok' && $('byokDrawer').hidden) {
      $('byokDrawer').hidden = false;
      $('byokArrow').textContent = '▴';
    }
  }

  async function ensureHostPermission(url) {
    if (!url || !/^https?:\/\//i.test(url)) {
      throw new Error('Open a standard http:// or https:// webpage first.');
    }
    if (!chrome.permissions || !chrome.permissions.contains) return true;
    const originPattern = new URL(url).origin + '/*';
    const has = await chrome.permissions.contains({ origins: [originPattern] });
    if (has) return true;
    const granted = await chrome.permissions.request({ origins: [originPattern] });
    if (!granted) {
      throw new Error('Permission needed to read this website.');
    }
    return true;
  }

  async function handleDetect() {
    const card = $('extractCard');
    card.classList.add('is-scanning');

    try {
      let result;
      if (isChromeExtension()) {
        const tab = await getActiveTab();
        if (!tab || !tab.id) throw new Error('Open a normal webpage tab first.');
        await ensureHostPermission(tab.url);
        if (state.mode === 'byok') {
          const skRes = await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: window.ScrapeCraftExtractor.pageSkeletonScript
          });
          const sk = skRes?.[0]?.result;
          const recipe = await window.ScrapeCraftAI.generateRecipe({
            provider: state.byok.provider,
            apiKey: state.byok.apiKey,
            model: state.byok.model,
            userPrompt: $('promptInput').value.trim() || 'Extract all repeating items',
            skeleton: sk.skeleton
          });
          const runRes = await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: window.ScrapeCraftExtractor.pageRunRecipeScript,
            args: [recipe]
          });
          result = {
            domain: sk.domain,
            recipe,
            rows: runRes?.[0]?.result?.rows || []
          };
        } else {
          const execRes = await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: window.ScrapeCraftExtractor.pageAutoDetectScript
          });
          result = execRes?.[0]?.result;
        }
      } else {
        // Interactive Sandbox fallback for Web Preview
        await new Promise((r) => setTimeout(r, 450));
        const pageRows = window.ScrapeCraftExtractor.SANDBOX_PAGES[0];
        state.sandboxPageIdx = 0;
        result = {
          domain: 'sandbox.shipflowlab.com',
          recipe: {
            containerSelector: '.product-card',
            fields: Object.keys(pageRows[0]).map((k) => ({ name: k, selector: '.' + k.toLowerCase(), attr: 'text' })),
            nextSelector: 'a.next-page'
          },
          rows: pageRows
        };
      }

      if (!result || !result.rows || !result.rows.length) {
        showToast('No repeating table or list found on this page.');
        return;
      }

      state.domain = result.domain || state.domain;
      $('domainPill').textContent = state.domain;
      state.candidates = Array.isArray(result.candidates) && result.candidates.length
        ? result.candidates
        : [{ label: result.rows.length + ' rows', recipe: result.recipe, rows: result.rows }];
      state.candidateIdx = 0;
      applyCandidate(state.candidates[0]);
      const sw = $('switchListBtn');
      if (state.candidates.length > 1) {
        sw.hidden = false;
        sw.textContent = `⇄ List 1/${state.candidates.length}`;
      } else {
        sw.hidden = true;
      }
      showToast('Detected ' + state.rows.length + ' rows!');
    } catch (err) {
      showToast(err.message || 'Detection failed');
    } finally {
      card.classList.remove('is-scanning');
    }
  }

  function applyCandidate(cand) {
    if (!cand || !cand.rows || !cand.rows.length) return;
    state.recipe = cand.recipe;
    state.rows = state.isPro ? cand.rows : cand.rows.slice(0, FREE_ROW_CAP);
    const priority = ['Title', 'Name', 'Phone', 'Email', 'Address', 'Website', 'Price', 'Rating', 'Location', 'Category', 'Summary', 'Metric', 'Upvotes', 'URL', 'Image'];
    const recipeCols = (cand.recipe?.fields || []).map((f) => f.name);
    const rawCols = Object.keys(state.rows[0]);
    state.columns = rawCols.sort((a, b) => {
      const ra = recipeCols.indexOf(a);
      const rb = recipeCols.indexOf(b);
      const pa = priority.indexOf(a);
      const pb = priority.indexOf(b);
      if (pa !== -1 && pb !== -1) return pa - pb;
      if (pa !== -1) return -1;
      if (pb !== -1) return 1;
      if (ra !== -1 && rb !== -1) return ra - rb;
      return 0;
    });
    state.disabledCols.clear();
    renderColumns();
    renderTable();
  }

  async function handleExtractContacts() {
    const card = $('extractCard');
    card.classList.add('is-scanning');
    try {
      let rows = [];
      if (isChromeExtension()) {
        const tab = await getActiveTab();
        if (!tab || !tab.id) throw new Error('Open a webpage tab first.');
        await ensureHostPermission(tab.url);
        const res = await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: window.ScrapeCraftExtractor.pageExtractContactsScript
        });
        rows = res?.[0]?.result?.rows || [];
      } else {
        rows = [
          { Type: 'Email', Value: 'hello@shipflowlab.com', Source: 'mailto link' },
          { Type: 'X', Value: 'https://x.com/shipflowlab', Source: 'social link' },
          { Type: 'Github', Value: 'https://github.com/shipflowlab', Source: 'social link' }
        ];
      }
      if (!rows.length) {
        showToast('No emails, phones, or social links found on this page.');
        return;
      }
      state.recipe = null;
      state.candidates = [];
      $('switchListBtn').hidden = true;
      state.rows = state.isPro ? rows : rows.slice(0, FREE_ROW_CAP);
      state.columns = ['Type', 'Value', 'Source'];
      state.disabledCols.clear();
      renderColumns();
      renderTable();
      showToast('Extracted ' + state.rows.length + ' contacts!');
    } catch (err) {
      showToast(err.message || 'Contact scan failed');
    } finally {
      card.classList.remove('is-scanning');
    }
  }

  function handleCleanData() {
    if (!state.rows.length) return showToast('Run Detect first.');
    const before = state.rows.length;
    const seen = new Set();
    const cleaned = [];
    for (const row of state.rows) {
      const nextRow = {};
      for (const col of state.columns) {
        let val = row[col] == null ? '' : String(row[col]).replace(/\s+/g, ' ').trim();
        if (/^(price)$/i.test(col) && /[$£€¥]/.test(val)) {
          const m = val.match(/[\d,.]+/);
          if (m) val = m[0];
        }
        nextRow[col] = val;
      }
      const key = JSON.stringify(nextRow);
      if (!seen.has(key) && Object.values(nextRow).some(Boolean)) {
        seen.add(key);
        cleaned.push(nextRow);
      }
    }
    state.rows = cleaned;
    renderTable();
    const removed = before - cleaned.length;
    showToast(removed > 0 ? `Cleaned! Removed ${removed} duplicate/blank row(s).` : 'Cleaned whitespace & normalized prices!');
  }

  async function handleEnrichDetails() {
    if (!state.rows.length) {
      await handleDetect();
      if (!state.rows.length) return;
    }
    if (!state.isPro) {
      $('proModal').hidden = false;
      return;
    }
    const urlCol = state.columns.find((c) => /^url|link$/i.test(c)) || state.columns.find((c) => String(state.rows[0]?.[c] || '').startsWith('http'));
    if (!urlCol) return showToast('No URL column found to enrich.');

    state.running = true;
    $('stopRunBtn').hidden = false;
    $('enrichBtn').disabled = true;
    $('progressWrap').hidden = false;

    const maxToEnrich = Math.min(state.rows.length, 30);
    try {
      if (isChromeExtension()) {
        const tab = await getActiveTab();
        await ensureHostPermission(tab.url);
        for (let i = 0; i < maxToEnrich && state.running; i++) {
          const detailUrl = state.rows[i][urlCol];
          if (detailUrl && /^https?:\/\//i.test(detailUrl)) {
            const res = await chrome.scripting.executeScript({
              target: { tabId: tab.id },
              func: window.ScrapeCraftExtractor.pageFetchDetailScript,
              args: [detailUrl]
            });
            const info = res?.[0]?.result;
            if (info && info.ok) {
              if (info.Email) state.rows[i].Email = info.Email;
              if (info.Phone) state.rows[i].Phone = info.Phone;
              if (info.Social) state.rows[i].Social = info.Social;
              if (info.DetailDesc && !state.rows[i].Summary) state.rows[i].Summary = info.DetailDesc;
            }
            await new Promise((r) => setTimeout(r, 450));
          }
          updateProgress(i + 1, maxToEnrich, state.rows.length);
        }
      } else {
        for (let i = 0; i < Math.min(state.rows.length, 8) && state.running; i++) {
          await new Promise((r) => setTimeout(r, 150));
          state.rows[i].Email = 'team@' + ((state.rows[i].URL || 'example.com').replace(/^https?:\/\//, '').split('/')[0]);
          updateProgress(i + 1, Math.min(state.rows.length, 8), state.rows.length);
        }
      }
      ['Email', 'Phone', 'Social'].forEach((col) => {
        if (state.rows.some((r) => r[col]) && !state.columns.includes(col)) {
          state.columns.push(col);
        }
      });
      renderColumns();
      renderTable();
      showToast('Enriched ' + maxToEnrich + ' detail pages!');
    } finally {
      state.running = false;
      $('stopRunBtn').hidden = true;
      $('enrichBtn').disabled = false;
    }
  }

  async function handlePickElement() {
    if (!isChromeExtension()) {
      if (!state.rows.length) await handleDetect();
      const customCol = 'Domain';
      if (!state.columns.includes(customCol)) {
        state.rows = state.rows.map((r) => ({ ...r, [customCol]: (r.URL || '').replace(/^https?:\/\//, '').split('/')[0] || 'shipflowlab.com' }));
        state.columns = Object.keys(state.rows[0]);
        renderColumns();
        renderTable();
      }
      showToast('Added column: Domain (Sandbox)');
      return;
    }

    if (!state.recipe) {
      await handleDetect();
    }
    const tab = await getActiveTab();
    if (!tab || !tab.id) return showToast('Open a webpage tab first.');
    try {
      await ensureHostPermission(tab.url);
    } catch (err) {
      return showToast(err.message || 'Permission required.');
    }

    $('pickElBtn').classList.add('is-picking');
    showToast('Hover & click any element on the page (ESC to cancel)');
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: window.ScrapeCraftExtractor.pageStartPickerScript,
      args: [state.recipe?.containerSelector || '']
    });
  }

  async function applyPickedField(field) {
    if (!state.recipe) {
      state.recipe = { containerSelector: 'body', fields: [], nextSelector: '' };
    }
    let colName = field.name || 'Custom';
    let n = 2;
    while (state.recipe.fields.some((f) => f.name === colName)) {
      colName = (field.name || 'Custom') + ' ' + n++;
    }
    state.recipe.fields.push({ name: colName, selector: field.selector, attr: field.attr || 'text' });

    if (isChromeExtension()) {
      const tab = await getActiveTab();
      if (tab && tab.id) {
        const res = await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: window.ScrapeCraftExtractor.pageRunRecipeScript,
          args: [state.recipe]
        });
        const rows = res?.[0]?.result?.rows || [];
        if (rows.length) {
          state.rows = state.isPro ? rows : rows.slice(0, FREE_ROW_CAP);
        }
      }
    }
    if (state.rows.length) {
      state.columns = Object.keys(state.rows[0]);
      renderColumns();
      renderTable();
    }
    showToast('Added column: ' + colName);
  }

  async function waitForTabReady(tabId, prevUrl, timeoutMs = 10000) {
    const start = Date.now();
    let sawTransition = false;
    while (Date.now() - start < timeoutMs) {
      await new Promise((r) => setTimeout(r, 350));
      try {
        const tab = await chrome.tabs.get(tabId);
        if (!tab) return false;
        if (tab.status === 'loading' || (prevUrl && tab.url && tab.url !== prevUrl)) {
          sawTransition = true;
        }
        if (tab.status === 'complete' && (sawTransition || Date.now() - start >= 1200)) {
          return true;
        }
      } catch (_) {
        return false;
      }
    }
    return false;
  }

  function getJitterMs() {
    const p = PACE_PRESETS[state.pace] || PACE_PRESETS.safe;
    return Math.floor(p.min + Math.random() * (p.max - p.min));
  }

  function updatePaceUI() {
    const p = PACE_PRESETS[state.pace] || PACE_PRESETS.safe;
    if ($('paceSelect')) $('paceSelect').value = state.pace in PACE_PRESETS ? state.pace : 'safe';
    if ($('runnerSub')) $('runnerSub').textContent = `${p.label} • Local CSS recipe`;
  }

  async function handleRunAllPages() {
    if (!state.rows.length) {
      await handleDetect();
      if (!state.rows.length) return;
    }
    if (!state.isPro) {
      $('proModal').hidden = false;
      return;
    }

    state.running = true;
    $('stopRunBtn').hidden = false;
    $('runAllBtn').disabled = true;
    $('progressWrap').hidden = false;

    const seen = new Set(state.rows.map((r) => JSON.stringify(r)));
    let pauseNotice = '';

    try {
      if (isChromeExtension()) {
        let tab = await getActiveTab();
        for (let p = 2; p <= 25 && state.running; p++) {
          const prevUrl = tab?.url || '';
          const nextRes = await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: window.ScrapeCraftExtractor.pageClickNextScript,
            args: [state.recipe?.nextSelector || '', state.recipe?.containerSelector || '']
          });
          if (!nextRes?.[0]?.result?.ok) break;
          await waitForTabReady(tab.id, prevUrl, 10000);
          await new Promise((r) => setTimeout(r, getJitterMs()));
          if (!state.running) break;

          const extractNewRows = async () => {
            const runRes = await chrome.scripting.executeScript({
              target: { tabId: tab.id },
              func: window.ScrapeCraftExtractor.pageRunRecipeScript,
              args: [state.recipe]
            });
            const payload = runRes?.[0]?.result || {};
            const rawRows = payload.rows || [];
            const freshRows = rawRows.filter((r) => {
              const key = JSON.stringify(r);
              if (seen.has(key)) return false;
              seen.add(key);
              return true;
            });
            return { freshRows, errorType: payload.errorType || '', url: payload.url || '' };
          };

          let attempt = await extractNewRows();
          if (attempt.errorType === 'captcha') {
            pauseNotice = `Paused on Page ${p} (verification check) — ${state.rows.length} rows saved. Complete check in tab & click Run All.`;
            break;
          }

          if (!attempt.freshRows.length && !attempt.errorType) {
            await new Promise((r) => setTimeout(r, 1500));
            if (!state.running) break;
            attempt = await extractNewRows();
          }

          if (!attempt.freshRows.length && attempt.errorType !== 'captcha' && (attempt.errorType === 'server' || (attempt.url && attempt.url !== prevUrl))) {
            showToast(`Server hiccup on Page ${p} — reloading once in 4s...`);
            await new Promise((r) => setTimeout(r, 4000));
            if (!state.running) break;
            await chrome.tabs.reload(tab.id);
            await waitForTabReady(tab.id, '', 12000);
            await new Promise((r) => setTimeout(r, 1200));
            if (!state.running) break;
            attempt = await extractNewRows();
          }

          if (attempt.errorType === 'captcha') {
            pauseNotice = `Paused on Page ${p} (verification check) — ${state.rows.length} rows saved. Complete check in tab & click Run All.`;
            break;
          }
          if (!attempt.freshRows.length) {
            if (attempt.errorType === 'server') {
              pauseNotice = `Paused on Page ${p} (server hiccup) — ${state.rows.length} rows saved. Export now or reload & click Run All to continue.`;
            }
            break;
          }

          tab = await getActiveTab();
          state.rows = state.rows.concat(attempt.freshRows);
          updateProgress(p, 25, state.rows.length);
          renderTable();
        }
      } else {
        const pages = window.ScrapeCraftExtractor.SANDBOX_PAGES;
        for (let i = 1; i < pages.length && state.running; i++) {
          await new Promise((r) => setTimeout(r, 450));
          const freshRows = pages[i].filter((r) => {
            const key = JSON.stringify(r);
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
          });
          state.rows = state.rows.concat(freshRows);
          updateProgress(i + 1, pages.length, state.rows.length);
          renderTable();
        }
      }
      showToast(pauseNotice || ('Finished! ' + state.rows.length + ' unique rows ($0 tokens).'));
    } finally {
      state.running = false;
      $('stopRunBtn').hidden = true;
      $('runAllBtn').disabled = false;
    }
  }

  function updateProgress(page, totalPages, rowCount) {
    const pct = Math.min(100, Math.round((page / totalPages) * 100));
    $('progressText').textContent = `Page ${page}/${totalPages} • ${rowCount} rows`;
    $('progressPct').textContent = pct + '%';
    $('progressFill').style.width = pct + '%';
  }

  function findMatchingTemplate(domain) {
    const tpls = window.ScrapeCraftExtractor?.BUILTIN_TEMPLATES || [];
    const host = (domain || '').toLowerCase();
    return tpls.find((t) => host.includes(t.match)) || null;
  }

  function updateInstantTemplateUI() {
    const btn = $('instantTplBtn');
    if (!btn) return;
    const tpl = findMatchingTemplate(state.domain);
    btn.hidden = !tpl;
    if (tpl) {
      btn.textContent = '⚡ ' + tpl.name.split(' ')[0];
      btn.title = 'Run 1-click built-in template: ' + tpl.name;
    }
  }

  async function handleInstantTemplate() {
    const tpl = findMatchingTemplate(state.domain);
    if (!tpl) return handleDetect();
    if (!isChromeExtension()) return handleDetect();
    try {
      const tab = await getActiveTab();
      if (!tab?.url || !/^https?:\/\//i.test(tab.url)) return showToast('Open an http(s) webpage first.');
      const permitted = await ensureHostPermission(tab.url);
      if (!permitted) return showToast('Site permission needed to run template.');
      const res = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: window.ScrapeCraftExtractor.pageRunRecipeScript,
        args: [tpl]
      });
      const rows = res?.[0]?.result?.rows || [];
      if (!rows.length) {
        showToast('Template found 0 rows — running Smart Auto-Detect...');
        return handleDetect();
      }
      state.recipe = { containerSelector: tpl.containerSelector, fields: tpl.fields.slice(), nextSelector: tpl.nextSelector || '' };
      state.candidates = [];
      $('switchListBtn').hidden = true;
      state.disabledCols.clear();
      state.rows = state.isPro ? rows : rows.slice(0, FREE_ROW_CAP);
      state.columns = sortColumns(Object.keys(state.rows[0] || {}));
      renderColumns();
      renderTable();
      showToast(`⚡ ${tpl.name}: ${state.rows.length} rows!`);
    } catch (_) {
      handleDetect();
    }
  }

  async function handleEnrichSubpages() {
    if (!state.rows.length) return showToast('Run Detect first.');
    if (!isChromeExtension()) {
      showToast('Sandbox demo: enriching subpages...');
      await new Promise((r) => setTimeout(r, 500));
      state.rows = state.rows.map((r, i) => ({
        ...r,
        Email: r.Email || `hello@${(r.Name || 'team' + i).toLowerCase().replace(/[^a-z0-9]/g, '')}.io`,
        Phone: r.Phone || `(415) 555-01${String(10 + i).slice(-2)}`,
        Social: r.Social || `https://linkedin.com/company/${(r.Name || 'startup').toLowerCase().replace(/[^a-z0-9]/g, '')}`
      }));
      ['Email', 'Phone', 'Social'].forEach((col) => {
        if (!state.columns.includes(col)) state.columns.push(col);
      });
      renderColumns();
      renderTable();
      return showToast('Sandbox: enriched ' + state.rows.length + ' subpages!');
    }
    if (!state.isPro) { $('proModal').hidden = false; return; }
    const tab = await getActiveTab();
    if (!tab?.url || !/^https?:\/\//i.test(tab.url)) return showToast('Open an http(s) webpage first.');
    const permitted = await ensureHostPermission(tab.url);
    if (!permitted) return showToast('Site permission needed.');

    const targets = state.rows
      .map((r, idx) => ({ idx, url: r.URL || r.Website || '' }))
      .filter((t) => /^https?:\/\//i.test(t.url))
      .slice(0, 15);
    if (!targets.length) return showToast('No URL or Website column found to enrich.');

    showToast(`Enriching ${targets.length} subpages...`);
    let enriched = 0;
    for (const t of targets) {
      try {
        const res = await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: window.ScrapeCraftExtractor.pageFetchDetailScript,
          args: [t.url]
        });
        const d = res?.[0]?.result;
        if (d && d.ok) {
          if (d.Email) state.rows[t.idx].Email = state.rows[t.idx].Email || d.Email;
          if (d.Phone) state.rows[t.idx].Phone = state.rows[t.idx].Phone || d.Phone;
          if (d.Social) state.rows[t.idx].Social = d.Social;
          if (d.DetailDesc) state.rows[t.idx].DetailDesc = d.DetailDesc;
          enriched++;
        }
      } catch (_) {}
      await new Promise((r) => setTimeout(r, Math.min(1200, getJitterMs())));
    }
    ['Email', 'Phone', 'Social', 'DetailDesc'].forEach((col) => {
      if (state.rows.some((r) => r[col]) && !state.columns.includes(col)) state.columns.push(col);
    });
    renderColumns();
    renderTable();
    showToast(`Enriched ${enriched}/${targets.length} subpages!`);
  }

  async function handleQuickExtractor(kind) {
    if (!isChromeExtension()) {
      if (kind === 'image') {
        state.rows = [
          { Alt: 'Product Hero Thumbnail', Image: 'https://scrapecraft.shipflowlab.com/icons/icon128.png', Width: '128', Height: '128' },
          { Alt: 'ScrapeCraft Brand Mark', Image: 'https://scrapecraft.shipflowlab.com/icons/logo.png', Width: '512', Height: '512' },
          { Alt: 'Catalog Preview Card', Image: 'https://scrapecraft.shipflowlab.com/icons/icon48.png', Width: '48', Height: '48' }
        ];
        state.columns = ['Alt', 'Image', 'Width', 'Height'];
      } else if (kind === 'email') {
        state.rows = [
          { Type: 'Email', Value: 'founders@shipflowlab.com', Source: 'mailto link' },
          { Type: 'Email', Value: 'sales@thunderbit-demo.io', Source: 'page text' },
          { Type: 'Email', Value: 'support@acme-saas.com', Source: 'page text' }
        ];
        state.columns = ['Type', 'Value', 'Source'];
      } else {
        state.rows = [
          { Type: 'Phone', Value: '(415) 555-0192', Source: 'tel link' },
          { Type: 'Phone', Value: '(212) 555-0148', Source: 'page text' },
          { Type: 'Phone', Value: '(310) 555-0177', Source: 'page text' }
        ];
        state.columns = ['Type', 'Value', 'Source'];
      }
      state.disabledCols.clear();
      renderColumns();
      renderTable();
      return showToast(`Sandbox: extracted ${state.rows.length} ${kind}s!`);
    }
    const tab = await getActiveTab();
    if (!tab?.url || !/^https?:\/\//i.test(tab.url)) return showToast('Open an http(s) webpage first.');
    const permitted = await ensureHostPermission(tab.url);
    if (!permitted) return showToast('Site permission needed.');

    if (kind === 'image') {
      const res = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: window.ScrapeCraftExtractor.pageExtractImagesScript
      });
      const rows = res?.[0]?.result?.rows || [];
      if (!rows.length) return showToast('No images found on this page.');
      state.rows = state.isPro ? rows : rows.slice(0, FREE_ROW_CAP);
      state.columns = ['Alt', 'Image', 'Width', 'Height'];
    } else {
      const res = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: window.ScrapeCraftExtractor.pageExtractContactsScript
      });
      const all = res?.[0]?.result?.rows || [];
      const targetType = kind === 'email' ? 'Email' : 'Phone';
      const rows = all.filter((r) => r.Type === targetType);
      if (!rows.length) return showToast(`No ${targetType.toLowerCase()}s found on this page.`);
      state.rows = state.isPro ? rows : rows.slice(0, FREE_ROW_CAP);
      state.columns = ['Type', 'Value', 'Source'];
    }
    state.disabledCols.clear();
    renderColumns();
    renderTable();
    showToast(`Extracted ${state.rows.length} ${kind}s!`);
  }

  async function handleBulkScrape() {
    let raw = ($('bulkUrlsInput').value || '').split(/\r?\n/).map((s) => s.trim()).filter((s) => /^https?:\/\//i.test(s));
    if (!isChromeExtension()) {
      if (!raw.length) {
        raw = ['https://shipflowlab.com', 'https://news.ycombinator.com', 'https://github.com/trending'];
        $('bulkUrlsInput').value = raw.join('\n');
      }
      $('bulkStatus').textContent = `Sandbox: scraped ${raw.length} URLs`;
      $('bulkModal').hidden = true;
      state.rows = raw.slice(0, 5).map((u, idx) => ({
        Title: 'Demo Page ' + (idx + 1) + ' (' + u.replace(/^https?:\/\//, '').split('/')[0] + ')',
        Email: `contact@${u.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]}`,
        Phone: `(415) 555-010${idx + 1}`,
        Social: 'https://x.com/shipflowlab',
        DetailDesc: 'Sandbox preview — live Chrome extension fetches real page metadata.',
        URL: u
      }));
      state.columns = ['Title', 'Email', 'Phone', 'Social', 'DetailDesc', 'URL'];
      state.disabledCols.clear();
      renderColumns();
      renderTable();
      return showToast(`Sandbox: bulk scraped ${state.rows.length} URLs!`);
    }
    if (!raw.length) return showToast('Paste at least one valid https:// URL.');
    const cap = state.isPro ? 20 : 3;
    const urls = raw.slice(0, cap);
    if (raw.length > cap && !state.isPro) {
      showToast(`Free tier scrapes 3 URLs at once (Pro: 20).`);
    }
    const tab = await getActiveTab();
    if (!tab?.url || !/^https?:\/\//i.test(tab.url)) return showToast('Open an http(s) tab first.');
    const permitted = await ensureHostPermission(tab.url);
    if (!permitted) return showToast('Site permission needed.');

    $('runBulkBtn').disabled = true;
    const out = [];
    for (let i = 0; i < urls.length; i++) {
      $('bulkStatus').textContent = `Scraping ${i + 1}/${urls.length}...`;
      try {
        const res = await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: window.ScrapeCraftExtractor.pageFetchDetailScript,
          args: [urls[i]]
        });
        const d = res?.[0]?.result;
        out.push({
          Title: d?.Title || '',
          Email: d?.Email || '',
          Phone: d?.Phone || '',
          Social: d?.Social || '',
          DetailDesc: d?.DetailDesc || '',
          URL: urls[i]
        });
      } catch (_) {
        out.push({ Title: '', Email: '', Phone: '', Social: '', DetailDesc: '', URL: urls[i] });
      }
      if (i < urls.length - 1) await new Promise((r) => setTimeout(r, 900));
    }
    $('runBulkBtn').disabled = false;
    $('bulkStatus').textContent = `Done (${out.length} URLs)`;
    $('bulkModal').hidden = true;
    state.rows = out;
    state.columns = ['Title', 'Email', 'Phone', 'Social', 'DetailDesc', 'URL'];
    state.disabledCols.clear();
    renderColumns();
    renderTable();
    showToast(`Bulk scraped ${out.length} URLs!`);
  }

  function renderRecipes() {
    $('recipeCount').textContent = state.recipes.length;
    const tplBox = $('builtinTemplatesList');
    if (tplBox) {
      const tpls = window.ScrapeCraftExtractor?.BUILTIN_TEMPLATES || [];
      tplBox.innerHTML = tpls.map((t) => `<span class="tpl-pill">${escapeHtml(t.name)}</span>`).join('');
    }
    const list = $('recipesList');
    if (!state.recipes.length) {
      list.innerHTML = '<div class="empty-state">No saved recipes yet.</div>';
      return;
    }
    list.innerHTML = '';
    state.recipes.forEach((rec, idx) => {
      const div = document.createElement('div');
      div.className = 'recipe-item';
      div.innerHTML = `<div><strong>${escapeHtml(rec.domain)}</strong><div style="color:#64748B;">${rec.fields.length} cols</div></div>`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-primary';
      btn.textContent = 'Load';
      btn.addEventListener('click', () => {
        state.recipe = rec;
        $('recipesModal').hidden = true;
        showToast('Loaded recipe for ' + rec.domain);
      });
      div.appendChild(btn);
      list.appendChild(div);
    });
  }

  async function activateLicense() {
    const key = $('licenseInput').value.trim();
    const msg = $('licenseMsg');
    if (!key) return;

    try {
      msg.style.color = '#64748B';
      msg.textContent = 'Verifying with Gumroad...';
      const body = new URLSearchParams({ product_id: GUMROAD_PRODUCT_ID, license_key: key });
      const res = await fetch('https://api.gumroad.com/v2/licenses/verify', { method: 'POST', body });
      const data = await res.json();
      if (data && data.success) {
        state.isPro = true;
        await storageSet({ isPro: true, licenseKey: key });
        updatePlanUI();
        msg.style.color = '#059669';
        msg.textContent = 'Gumroad license verified! Pro unlocked.';
        setTimeout(() => { $('proModal').hidden = true; }, 800);
      } else {
        msg.style.color = '#DC2626';
        msg.textContent = data?.message || 'Invalid license key.';
      }
    } catch (_) {
      msg.style.color = '#DC2626';
      msg.textContent = 'Verification failed. Check connection and try again.';
    }
  }

  async function init() {
    const saved = await storageGet(['isPro', 'byok', 'recipes', 'pace']);
    if (saved.isPro) state.isPro = true;
    if (saved.byok) state.byok = saved.byok;
    if (Array.isArray(saved.recipes)) state.recipes = saved.recipes;
    if (saved.pace && PACE_PRESETS[saved.pace]) state.pace = saved.pace;

    $('aiProvider').value = state.byok.provider || 'openai';
    $('aiModel').value = state.byok.model || '';
    $('aiKey').value = state.byok.apiKey || '';

    updatePlanUI();
    updatePaceUI();
    updateInstantTemplateUI();
    renderRecipes();

    if (isChromeExtension()) {
      const refreshActiveDomain = async () => {
        try {
          const tab = await getActiveTab();
          if (tab?.url && /^https?:\/\//i.test(tab.url)) {
            state.domain = new URL(tab.url).hostname;
            $('domainPill').textContent = state.domain;
            updateInstantTemplateUI();
          }
        } catch (_) {}
      };
      await refreshActiveDomain();
      if (chrome.tabs.onActivated) {
        chrome.tabs.onActivated.addListener(refreshActiveDomain);
      }
      if (chrome.tabs.onUpdated) {
        chrome.tabs.onUpdated.addListener((_, info, tab) => {
          if (tab && tab.active && (info.url || info.status === 'complete')) {
            refreshActiveDomain();
          }
        });
      }
    }

    $('modeAutoBtn').addEventListener('click', () => setMode('auto'));
    $('modeByokBtn').addEventListener('click', () => setMode('byok'));
    $('toggleByokBtn').addEventListener('click', () => {
      const dr = $('byokDrawer');
      dr.hidden = !dr.hidden;
      $('byokArrow').textContent = dr.hidden ? '▾' : '▴';
    });

    ['aiProvider', 'aiModel', 'aiKey'].forEach((id) => {
      $(id).addEventListener('change', () => {
        state.byok = {
          provider: $('aiProvider').value,
          model: $('aiModel').value.trim(),
          apiKey: $('aiKey').value.trim()
        };
        storageSet({ byok: state.byok });
      });
    });

    $('detectBtn').addEventListener('click', handleDetect);
    $('instantTplBtn').addEventListener('click', handleInstantTemplate);
    $('switchListBtn').addEventListener('click', () => {
      if (!state.candidates.length) return;
      state.candidateIdx = (state.candidateIdx + 1) % state.candidates.length;
      applyCandidate(state.candidates[state.candidateIdx]);
      $('switchListBtn').textContent = `⇄ List ${state.candidateIdx + 1}/${state.candidates.length}`;
      showToast('Switched to ' + state.candidates[state.candidateIdx].label);
    });
    $('cleanDataBtn').addEventListener('click', handleCleanData);
    $('toolsMenuBtn').addEventListener('click', (e) => {
      e.stopPropagation();
      $('toolsMenu').hidden = !$('toolsMenu').hidden;
    });
    document.addEventListener('click', (e) => {
      const menu = $('toolsMenu');
      if (menu && !menu.hidden && !e.target.closest('.tools-wrap')) {
        menu.hidden = true;
      }
    });
    $('toolSubpagesBtn').addEventListener('click', () => { $('toolsMenu').hidden = true; handleEnrichSubpages(); });
    $('toolBulkBtn').addEventListener('click', () => { $('toolsMenu').hidden = true; $('bulkModal').hidden = false; });
    $('closeBulkBtn').addEventListener('click', () => { $('bulkModal').hidden = true; });
    $('runBulkBtn').addEventListener('click', handleBulkScrape);
    $('toolEmailsBtn').addEventListener('click', () => { $('toolsMenu').hidden = true; handleQuickExtractor('email'); });
    $('toolPhonesBtn').addEventListener('click', () => { $('toolsMenu').hidden = true; handleQuickExtractor('phone'); });
    $('toolImagesBtn').addEventListener('click', () => { $('toolsMenu').hidden = true; handleQuickExtractor('image'); });
    $('toolJsonBtn').addEventListener('click', () => {
      $('toolsMenu').hidden = true;
      if (!state.rows.length) return showToast('Run Detect first.');
      const json = window.ScrapeCraftExporter.toJSON(state.rows, activeColumns());
      window.ScrapeCraftExporter.downloadFile(json, `${state.domain}-scrapecraft.json`, 'application/json');
      showToast('JSON downloaded!');
    });
    $('toolMdBtn').addEventListener('click', async () => {
      $('toolsMenu').hidden = true;
      if (!state.rows.length) return showToast('Run Detect first.');
      const md = window.ScrapeCraftExporter.toMarkdown(state.rows, activeColumns());
      try {
        await navigator.clipboard.writeText(md);
        showToast('Copied Markdown table for Notion!');
      } catch (_) {
        window.ScrapeCraftExporter.downloadFile(md, `${state.domain}-scrapecraft.md`, 'text/markdown');
        showToast('Markdown downloaded!');
      }
    });
    $('pickElBtn').addEventListener('click', handlePickElement);
    $('paceSelect').addEventListener('change', () => {
      state.pace = $('paceSelect').value;
      updatePaceUI();
      storageSet({ pace: state.pace });
    });
    $('runAllBtn').addEventListener('click', handleRunAllPages);
    $('stopRunBtn').addEventListener('click', () => { state.running = false; });

    if (window.chrome && chrome.runtime && chrome.runtime.onMessage) {
      chrome.runtime.onMessage.addListener((msg) => {
        if (!msg) return;
        if (msg.type === 'SC_PICKER_CANCELLED') {
          $('pickElBtn').classList.remove('is-picking');
          showToast('Picker cancelled.');
        } else if (msg.type === 'SC_PICKED_ELEMENT' && msg.field) {
          $('pickElBtn').classList.remove('is-picking');
          applyPickedField(msg.field);
        }
      });
    }

    $('exportCsvBtn').addEventListener('click', () => {
      if (!state.rows.length) return showToast('Run Detect first.');
      const csv = window.ScrapeCraftExporter.toCSV(state.rows, activeColumns());
      window.ScrapeCraftExporter.downloadFile(csv, `${state.domain}-scrapecraft.csv`, 'text/csv;charset=utf-8');
      showToast('CSV downloaded!');
    });

    $('exportExcelBtn').addEventListener('click', () => {
      if (!state.rows.length) return showToast('Run Detect first.');
      if (!state.isPro) { $('proModal').hidden = false; return; }
      const xls = window.ScrapeCraftExporter.toExcelXML(state.rows, activeColumns());
      window.ScrapeCraftExporter.downloadFile(xls, `${state.domain}-scrapecraft.xls`, 'application/vnd.ms-excel');
      showToast('Excel workbook downloaded!');
    });

    $('copyTsvBtn').addEventListener('click', async () => {
      if (!state.rows.length) return showToast('Run Detect first.');
      const tsv = window.ScrapeCraftExporter.toTSV(state.rows, activeColumns());
      try {
        await navigator.clipboard.writeText(tsv);
        showToast('Copied table for Excel / Google Sheets!');
      } catch (_) {
        const json = window.ScrapeCraftExporter.toJSON(state.rows, activeColumns());
        window.ScrapeCraftExporter.downloadFile(json, `${state.domain}-scrapecraft.json`, 'application/json');
        showToast('JSON downloaded!');
      }
    });

    $('planBadge').addEventListener('click', () => { $('proModal').hidden = false; });
    $('closeProBtn').addEventListener('click', () => { $('proModal').hidden = true; });
    $('activateBtn').addEventListener('click', activateLicense);

    $('recipesBtn').addEventListener('click', () => { $('recipesModal').hidden = false; });
    $('closeRecipesBtn').addEventListener('click', () => { $('recipesModal').hidden = true; });
    $('saveRecipeBtn').addEventListener('click', async () => {
      if (!state.isPro) { $('recipesModal').hidden = true; $('proModal').hidden = false; return; }
      if (!state.recipe) return showToast('Run Detect first.');
      const item = { domain: state.domain, ...state.recipe };
      state.recipes.unshift(item);
      await storageSet({ recipes: state.recipes });
      renderRecipes();
      showToast('Recipe saved!');
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
