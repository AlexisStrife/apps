{
  const { user, hide, apps } = window.HUB, main = document.getElementById('apps'), KEY = 'hub-found';
  const SPARE = ['#c8274a', '#1f6f6b', '#544c80', '#b8501e', '#2f5fa8']; // for apps with no icon colour
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  const keep = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* private mode */ } };
  const bright = c => { const n = parseInt(c.slice(1), 16); return ((n >> 16) * 299 + (n >> 8 & 255) * 587 + (n & 255) * 114) / 1000 > 140; };
  const el = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; if (text) e.textContent = text; return e; };
  const paint = (a, c) => { a.style.background = c; a.classList.toggle('pale', bright(c)); };

  // A tile takes the colour of its icon's corner, so the icon blends into it.
  function corner(img) {
    try {
      const c = document.createElement('canvas'); c.width = c.height = 32;
      const x = c.getContext('2d'); x.drawImage(img, 0, 0, 32, 32);
      const [r, g, b, a] = x.getImageData(1, 1, 1, 1).data;
      return a > 250 ? '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('') : null;
    } catch { return null; }
  }
  function tile(app) {
    const a = el('a', ''), text = el('span', '');
    a.href = app.url || `../${encodeURIComponent(app.repo)}/`;
    paint(a, /^#[0-9a-f]{6}$/i.test(app.color) ? app.color : SPARE[[...app.name].reduce((n, c) => n + c.charCodeAt(0), 0) % SPARE.length]);
    const letter = () => el('span', 'pic letter', app.name.slice(0, 1).toUpperCase());
    let pic = letter();
    if (app.icon) {
      pic = el('img', 'pic'); pic.alt = ''; pic.src = app.icon;
      pic.onload = () => { const c = !app.color && corner(pic); if (c) paint(a, c); };
      pic.onerror = () => pic.replaceWith(letter());
    }
    text.append(el('span', 'name', app.name)); if (app.about) text.append(el('span', 'about', app.about));
    a.append(pic, text); return a;
  }
  function show(found) {
    const known = new Set([...hide, ...apps.map(a => a.repo)]);
    const all = [...apps, ...found.filter(a => !known.has(a.repo))];
    main.classList.toggle('many', all.length > 4);
    main.replaceChildren(...all.map(tile));
  }
  // Reads a new app's own page for its name, description and icon.
  async function read(repo) {
    const base = new URL(`../${encodeURIComponent(repo.name)}/`, location.href);
    const app = { repo: repo.name, name: repo.name.replace(/[-_]+/g, ' ').replace(/^./, c => c.toUpperCase()), about: repo.description || '' };
    const r = await fetch(base); if (!r.ok) return null; // Pages is on but nothing is published yet
    const d = new DOMParser().parseFromString(await r.text(), 'text/html');
    const attr = (q, k) => d.querySelector(q)?.getAttribute(k);
    const own = u => { const x = new URL(u, base); return x.origin === base.origin || x.protocol === 'data:' ? x.href : null; };
    app.name = attr('meta[name="apple-mobile-web-app-title"]', 'content') || d.title.trim() || app.name;
    app.about = attr('meta[name="description"]', 'content') || app.about;
    let icon = attr('link[rel="apple-touch-icon"]', 'href') || attr('link[rel~="icon"]', 'href');
    const m = attr('link[rel="manifest"]', 'href');
    if (m) try {
      const at = new URL(m, base), j = await (await fetch(at)).json();
      app.name = j.short_name || j.name || app.name; app.about = j.description || app.about;
      const big = (j.icons || []).sort((p, q) => parseInt(q.sizes) - parseInt(p.sizes))[0];
      if (big) icon = new URL(big.src, at).href;
    } catch { /* keep what the page said */ }
    app.icon = icon ? own(icon) : null;
    return app;
  }
  async function discover() {
    const before = load(), known = new Set([...hide, ...apps.map(a => a.repo)]), repos = [];
    for (let p = 1; p < 6; p++) {
      const r = await fetch(`https://api.github.com/users/${user}/repos?per_page=100&sort=created&direction=asc&page=${p}`);
      if (!r.ok) return; // GitHub is busy: stay with the saved list
      const list = await r.json(); repos.push(...list); if (list.length < 100) break;
    }
    const found = (await Promise.all(repos.filter(r => r.has_pages && !known.has(r.name))
      .map(r => read(r).catch(() => before.find(b => b.repo === r.name) || null)))).filter(Boolean);
    if (JSON.stringify(found) !== JSON.stringify(before)) { keep(found); show(found); }
  }
  show(load());
  let last = 0;
  const check = () => { if (document.hidden || Date.now() - last < 600000) return; last = Date.now(); discover().catch(() => {}); };
  check(); document.addEventListener('visibilitychange', check);
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}
