'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiProvider, Modal, UIProvider, useApi, useUI } from './ui';
import { Form, addKeys } from './forms';

const clone = (o) => JSON.parse(JSON.stringify(o));

const NAV = [
  ['sections', '🧱', 'Page sections'], ['menu', '🧭', 'Navigation menu'], ['filters', '🔎', 'Search filters'],
  ['footer', '🦶', 'Footer'], ['media', '🖼️', 'Media library'], ['subscribers', '📬', 'Subscribers'], ['settings', '⚙️', 'Site settings'],
];

export default function AdminApp() {
  return <UIProvider><Root /></UIProvider>;
}

/* ================================================================ root */
function Root() {
  const ui = useUI();
  const [token, setToken] = useState(null);       // null = not read yet, '' = signed out
  const [S, setS] = useState(null);               // bootstrap data
  const [hash, setHash] = useState('');
  const dirty = useRef(false);

  useEffect(() => { setToken(localStorage.getItem('sk_token') || ''); }, []);
  useEffect(() => {
    const on = () => { dirty.current = false; setHash(location.hash); };
    on(); window.addEventListener('hashchange', on);
    const bye = (e) => { if (dirty.current) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', bye);
    return () => { window.removeEventListener('hashchange', on); window.removeEventListener('beforeunload', bye); };
  }, []);

  const logout = useCallback((silent) => {
    localStorage.removeItem('sk_token'); setToken(''); setS(null);
    if (!silent) ui.toast('Signed out');
  }, [ui]);

  const api = useCallback(async (method, url, body, form) => {
    const opts = { method, headers: { Authorization: 'Bearer ' + token } };
    if (form) opts.body = body;
    else if (body !== undefined) { opts.headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); }
    const r = await fetch('/api/admin' + url, opts);
    let j = {}; try { j = await r.json(); } catch (e) { /* not json */ }
    if (r.status === 401) { logout(true); throw new Error(j.error || 'Signed out'); }
    if (!r.ok) throw new Error(j.error || 'Request failed');
    return j;
  }, [token, logout]);

  useEffect(() => {
    if (!token) return;
    api('GET', '/bootstrap').then(setS).catch(() => {});
  }, [token]); // eslint-disable-line

  const go = async (r) => {
    if (dirty.current && !(await ui.confirm('Leave without saving?', 'You have unsaved changes.', 'Leave', true))) return;
    dirty.current = false; location.hash = '#/' + r;
  };
  const setDirty = (v) => { dirty.current = v; };
  const reload = async () => { const d = await api('GET', '/bootstrap'); setS(d); return d; };

  if (token === null) return null;
  if (!token) return <Login onLogin={(t) => { localStorage.setItem('sk_token', t); setToken(t); }} />;
  if (!S) return <div style={{ padding: 40 }}>Loading…</div>;

  const [view, arg] = (hash.replace(/^#\//, '') || 'sections').split('/');
  const props = { S, setS, go, setDirty, reload };
  let content, active = view;
  if (view === 'edit') { content = <EditorLoader key={arg} id={arg} {...props} />; active = 'sections'; }
  else if (view === 'menu') content = <EditorLoader key="menu" type="header" nav="menu" {...props} />;
  else if (view === 'filters') content = <EditorLoader key="filters" type="search" nav="filters" {...props} />;
  else if (view === 'footer') content = <EditorLoader key="footer" type="footer" nav="footer" {...props} />;
  else if (view === 'media') content = <MediaView />;
  else if (view === 'subscribers') content = <SubsView token={token} />;
  else if (view === 'settings') content = <SettingsView {...props} setToken={setToken} />;
  else { content = <SectionsView {...props} />; active = 'sections'; }

  return (
    <ApiProvider value={api}>
      <div className="shell">
        <aside className="side">
          <div className="brand"><img src="/uploads/logo.png" alt="" /><div><b>SKYLINE</b><small>ADMIN PANEL</small></div></div>
          <nav>
            <div className="grp">Website</div>
            {NAV.slice(0, 4).map(([k, i, l]) => <a key={k} className={active === k ? 'on' : ''} onClick={() => go(k)}><span>{i}</span>{l}</a>)}
            <div className="grp">Manage</div>
            {NAV.slice(4).map(([k, i, l]) => <a key={k} className={active === k ? 'on' : ''} onClick={() => go(k)}><span>{i}</span>{l}</a>)}
          </nav>
          <div className="foot">
            <a href="/" target="_blank" rel="noopener">↗ View website</a>
            <button onClick={() => logout()}>Sign out ({S.user})</button>
          </div>
        </aside>
        <main className="main">{content}</main>
      </div>
    </ApiProvider>
  );
}

/* =============================================================== login */
function Login({ onLogin }) {
  const [user, setUser] = useState('admin');
  const [pass, setPass] = useState('');
  const [err, setErr] = useState('');
  const submit = async (e) => {
    e.preventDefault(); setErr('');
    try {
      const r = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ user, password: pass }) });
      const j = await r.json(); if (!r.ok) throw new Error(j.error);
      onLogin(j.token);
    } catch (ex) { setErr(ex.message); }
  };
  return (
    <div className="login">
      <form onSubmit={submit}>
        <h1>Skyline Admin</h1><p>Sign in to manage your website.</p>
        {err ? <div className="err-t">{err}</div> : null}
        <div className="field"><label>Username</label><input type="text" autoComplete="username" value={user} onChange={(e) => setUser(e.target.value)} required /></div>
        <div className="field"><label>Password</label><input type="password" autoComplete="current-password" value={pass} onChange={(e) => setPass(e.target.value)} required /></div>
        <button className="btn primary" style={{ width: '100%', justifyContent: 'center', padding: 12 }}>Sign in</button>
      </form>
    </div>
  );
}

/* ================================================================ sections */
function summary(s, types) {
  const d = s.data || {}; const cnt = (a, w) => `${(a || []).length} ${w}`; const one = (t) => String(t || '').replace(/\n/g, ' ');
  switch (s.type) {
    case 'header': return `${d.logoTitle || ''} · ${cnt(d.menu, 'menu items')}`;
    case 'hero': return one(d.title) + ' ' + (d.highlight || '');
    case 'search': return cnt(d.filters, 'filters') + ' · ' + (d.filters || []).map((f) => f.label).join(', ');
    case 'features': return cnt(d.items, 'highlights');
    case 'properties': return `${d.heading || ''} · ${cnt(d.items, 'properties')}`;
    case 'locations': case 'steps': case 'agents': case 'testimonials': case 'cards': return `${d.heading || ''} · ${cnt(d.items, 'items')}`;
    case 'banner': case 'cta': return one(d.title);
    case 'footer': return `${cnt(d.columns, 'columns')} · ${d.copyright || ''}`;
    case 'text': case 'imagetext': return d.heading || '';
    default: return types[s.type].description;
  }
}

function SectionsView({ S, setS, go }) {
  const api = useApi(); const ui = useUI();
  const [items, setItems] = useState(S.sections);
  const [adding, setAdding] = useState(null);       // insertion index or -1
  const itemsRef = useRef(items); itemsRef.current = items;
  const dragId = useRef(null);
  useEffect(() => { setItems(S.sections); }, [S.sections]);

  const run = (fn) => async (...a) => { try { await fn(...a); } catch (e) { ui.toast(e.message, 'err'); } };
  const persist = run(async (list) => {
    await api('POST', '/sections/reorder', { ids: list.map((x) => x.id) });
    setS((s) => ({ ...s, sections: list })); ui.toast('Order saved', 'ok');
  });
  const move = (i, d) => { const n = [...items]; const j = i + d; [n[i], n[j]] = [n[j], n[i]]; setItems(n); persist(n); };
  const toggle = run(async (s, v) => {
    await api('PUT', '/sections/' + s.id, { visible: v });
    setS((st) => ({ ...st, sections: st.sections.map((x) => (x.id === s.id ? { ...x, visible: v } : x)) }));
    ui.toast(v ? 'Section is visible' : 'Section hidden', 'ok');
  });
  const dup = run(async (s) => { await api('POST', `/sections/${s.id}/duplicate`); setS(await api('GET', '/bootstrap')); ui.toast('Section duplicated', 'ok'); });
  const del = run(async (s) => {
    const t = S.types[s.type];
    if (!(await ui.confirm('Delete this section?', `"${t.label}" will be removed from the website. This cannot be undone.`, 'Delete section', true))) return;
    await api('DELETE', '/sections/' + s.id);
    setS((st) => ({ ...st, sections: st.sections.filter((x) => x.id !== s.id) })); ui.toast('Section deleted', 'ok');
  });
  const addType = run(async (type) => {
    const sec = await api('POST', '/sections', { type, index: adding >= 0 ? adding : undefined });
    setS(await api('GET', '/bootstrap')); setAdding(null); ui.toast('Section added', 'ok'); location.hash = '#/edit/' + sec.id;
  });

  const onDragOver = (e, id) => {
    e.preventDefault();
    if (!dragId.current || dragId.current === id) return;
    setItems((list) => {
      const from = list.findIndex((x) => x.id === dragId.current), to = list.findIndex((x) => x.id === id);
      if (from < 0 || to < 0) return list;
      const n = [...list]; const [m] = n.splice(from, 1); n.splice(to, 0, m); return n;
    });
  };
  const Gap = ({ i }) => <div className="sgap"><button title="Add a section here" onClick={() => setAdding(i)}>＋ Add section here</button></div>;

  return (
    <div>
      <div className="page-head">
        <div><h1>Page sections</h1><p>Every block of the website, top to bottom. Drag to reorder, edit, hide, duplicate, delete or add new sections.</p></div>
        <div className="actions">
          <a className="btn" href="/" target="_blank" rel="noopener">↗ View website</a>
          <button className="btn primary" onClick={() => setAdding(-1)}>＋ Add section</button>
        </div>
      </div>
      {S.defaultPassword ? (
        <div className="notice"><span>⚠️ You are still using the default password (admin / admin123). Please change it.</span>
          <button className="btn sm" onClick={() => go('settings')}>Change password</button></div>
      ) : null}
      <div>
        <Gap i={0} />
        {items.map((s, i) => {
          const t = S.types[s.type];
          return (
            <div key={s.id}>
              <div className={'srow' + (s.visible ? '' : ' hidden-sec')} draggable
                onDragStart={(e) => { dragId.current = s.id; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', s.id); }}
                onDragOver={(e) => onDragOver(e, s.id)}
                onDragEnd={() => { dragId.current = null; persist(itemsRef.current); }}>
                <span className="handle" title="Drag to reorder">⋮⋮</span>
                <div className="ico">{t.icon}</div>
                <div className="info">
                  <b>{t.label}{s.anchor ? <span className="chip" style={{ display: 'inline' }}>#{s.anchor}</span> : null}{s.visible ? null : <span className="chip" style={{ display: 'inline' }}>hidden</span>}</b>
                  <span>{summary(s, S.types)}</span>
                </div>
                <label className="toggle" title="Show / hide on website"><input type="checkbox" checked={s.visible} onChange={(e) => toggle(s, e.target.checked)} /><i /></label>
                <button className="btn sm icon" title="Move up" disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
                <button className="btn sm icon" title="Move down" disabled={i === items.length - 1} onClick={() => move(i, 1)}>↓</button>
                <button className="btn sm" onClick={() => { location.hash = '#/edit/' + s.id; }}>✎ Edit</button>
                <button className="btn sm icon" title="Duplicate" onClick={() => dup(s)}>⧉</button>
                <button className="btn sm icon danger" title="Delete" onClick={() => del(s)}>🗑</button>
              </div>
              <Gap i={i + 1} />
            </div>
          );
        })}
      </div>
      {adding !== null ? (
        <Modal onClose={() => setAdding(null)}>
          <h2>Add a section</h2><p className="sub">Pick a type. It starts with sample content that you can edit.</p>
          <div className="types">
            {Object.entries(S.types).map(([k, t]) => (
              <button key={k} className="type" onClick={() => addType(k)}><div className="i">{t.icon}</div><b>{t.label}</b><span>{t.description}</span></button>
            ))}
          </div>
          <div className="foot"><button className="btn" onClick={() => setAdding(null)}>Cancel</button></div>
        </Modal>
      ) : null}
    </div>
  );
}

/* ================================================================== editor */
function EditorLoader({ id, type, nav, S, setS, go, setDirty, reload }) {
  const api = useApi(); const ui = useUI();
  const sec = id ? S.sections.find((s) => s.id === id) : S.sections.find((s) => s.type === type);
  useEffect(() => { if (id && !sec) location.hash = '#/sections'; }, [id, sec]);
  if (!sec) {
    if (id) return null;
    const t = S.types[type];
    return (
      <div className="card"><h2>{t.label} was deleted</h2><p className="sub">Add it again to edit it here.</p>
        <button className="btn primary" onClick={async () => {
          try { const n = await api('POST', '/sections', { type, index: type === 'header' ? 0 : undefined }); await reload(); location.hash = '#/edit/' + n.id; }
          catch (e) { ui.toast(e.message, 'err'); }
        }}>＋ Add {t.label}</button></div>
    );
  }
  return <Editor key={sec.id} sec={sec} t={S.types[sec.type]} nav={nav} setS={setS} go={go} setDirty={setDirty} />;
}

function Editor({ sec, t, nav, setS, go, setDirty }) {
  const api = useApi(); const ui = useUI();
  const [draft, setDraft] = useState(() => ({ visible: sec.visible, anchor: sec.anchor || '', data: addKeys(t.fields, clone(sec.data)) }));
  const [isDirty, setIsDirty] = useState(false);
  const change = (fn) => { setDraft(fn); setIsDirty(true); setDirty(true); };
  const title = nav === 'menu' ? 'Navigation menu & header' : nav === 'filters' ? 'Search filters' : t.label;

  const save = async () => {
    try {
      const r = await api('PUT', '/sections/' + sec.id, draft);
      setS((s) => ({ ...s, sections: s.sections.map((x) => (x.id === sec.id ? r : x)) }));
      setIsDirty(false); setDirty(false); ui.toast('Saved – live on the website', 'ok');
    } catch (e) { ui.toast(e.message, 'err'); }
  };
  const info = (text) => <div className="notice" style={{ background: '#eef5ff', borderColor: '#c5d9f7', color: '#16408a' }}><span>{text}</span></div>;

  return (
    <div>
      <div className="editbar">
        <button className="btn" onClick={() => go('sections')}>← Sections</button>
        <h1>{t.icon} {title}</h1>
        {isDirty ? <span className="dirty">● Unsaved changes</span> : null}
        <a className="btn" target="_blank" rel="noopener" href={'/' + (sec.anchor ? '#' + sec.anchor : '')}>↗ View on site</a>
        <button className="btn primary" onClick={save}>💾 Save changes</button>
      </div>
      {nav === 'filters' ? info('Each filter picks a property field (location, type, price, size…) and a way to match it. Visitors’ selections hide or show the Property Cards on the page. Add as many filters and options as you need.') : null}
      {nav === 'menu' ? info('Menu links can point to a section ("#properties" – use the Anchor ID of any section), a page ("/about") or another website ("https://…"). Add a sub-menu to any item for a dropdown.') : null}
      <div className="card">
        <h2>Section settings</h2><p className="sub">{t.description}</p>
        <div className="grid2">
          <div className="field"><label className="toggle"><input type="checkbox" checked={draft.visible} onChange={(e) => change((d) => ({ ...d, visible: e.target.checked }))} /><i />Visible on website</label></div>
          <div className="field"><label>Anchor ID (menu links such as #properties jump here)</label>
            <input type="text" value={draft.anchor} onChange={(e) => change((d) => ({ ...d, anchor: e.target.value.replace(/[^a-zA-Z0-9_-]/g, '') }))} /></div>
        </div>
      </div>
      <div className="card">
        <h2>Content</h2><div style={{ height: 12 }} />
        <Form fields={t.fields} value={draft.data} onChange={(v) => change((d) => ({ ...d, data: v }))} />
      </div>
      <div className="actions"><button className="btn primary" onClick={save}>💾 Save changes</button><button className="btn" onClick={() => go('sections')}>Back to sections</button></div>
    </div>
  );
}

/* ================================================================ media */
function MediaView() {
  const api = useApi(); const ui = useUI();
  const [items, setItems] = useState([]);
  const [over, setOver] = useState(false);
  const file = useRef(null);
  const load = useCallback(() => api('GET', '/media').then(setItems).catch((e) => ui.toast(e.message, 'err')), []); // eslint-disable-line
  useEffect(() => { load(); }, [load]);
  const up = async (files) => {
    if (!files.length) return;
    if ([...files].some((f) => f.size > 4 * 1024 * 1024)) { ui.toast('Images must be under 4 MB', 'err'); return; }
    try { const fd = new FormData(); [...files].forEach((f) => fd.append('files', f)); await api('POST', '/media', fd, true); ui.toast('Uploaded', 'ok'); load(); }
    catch (e) { ui.toast(e.message, 'err'); }
  };
  const del = async (i) => {
    const msg = i.used ? `This image is used ${i.used} time(s) on the website. Deleting it will leave broken images.` : 'This cannot be undone.';
    if (!(await ui.confirm('Delete image?', msg, 'Delete', true))) return;
    try { await api('DELETE', '/media/' + encodeURIComponent(i.name) + '?force=1'); load(); } catch (e) { ui.toast(e.message, 'err'); }
  };
  return (
    <div>
      <div className="page-head"><div><h1>Media library</h1><p>All images used on the website. Replace any image from the section editors.</p></div></div>
      <div className={'drop' + (over ? ' over' : '')} onClick={() => file.current.click()}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); up(e.dataTransfer.files); }}>
        ⬆ Drag images here or click to upload (PNG, JPG, WebP, SVG, GIF – max 4 MB each)
        <input ref={file} type="file" accept="image/*" multiple hidden onChange={(e) => { up(e.target.files); e.target.value = ''; }} />
      </div>
      <div className="media-grid">
        {items.map((i) => (
          <div className="mi" key={i.name}>
            <div className="pic"><img src={i.url} alt="" loading="lazy" /></div>
            <div className="meta"><b title={i.name}>{i.name}</b>{(i.size / 1024).toFixed(0)} KB · used {i.used}×</div>
            <div className="acts">
              <button className="btn sm" onClick={() => { navigator.clipboard && navigator.clipboard.writeText(i.url); ui.toast('URL copied', 'ok'); }}>Copy URL</button>
              <button className="btn sm icon danger" title="Delete" onClick={() => del(i)}>🗑</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================ subscribers */
function SubsView({ token }) {
  const api = useApi(); const ui = useUI();
  const [subs, setSubs] = useState([]);
  const load = useCallback(() => api('GET', '/subscribers').then(setSubs).catch((e) => ui.toast(e.message, 'err')), []); // eslint-disable-line
  useEffect(() => { load(); }, [load]);
  const exportCsv = async () => {
    const r = await fetch('/api/admin/subscribers-csv', { headers: { Authorization: 'Bearer ' + token } });
    const a = document.createElement('a'); a.href = URL.createObjectURL(await r.blob()); a.download = 'subscribers.csv';
    document.body.append(a); a.click(); a.remove();
  };
  return (
    <div>
      <div className="page-head"><div><h1>Subscribers</h1><p>People who used the newsletter box.</p></div>
        <button className="btn" onClick={exportCsv}>⬇ Export CSV</button></div>
      <div className="card">
        <table>
          <thead><tr><th>E-mail</th><th>Date</th><th /></tr></thead>
          <tbody>
            {!subs.length ? <tr><td colSpan={3} style={{ color: '#64749a' }}>No subscribers yet. E-mails entered in the website “Subscribe” box appear here.</td></tr> : null}
            {[...subs].reverse().map((s) => (
              <tr key={s.email}><td>{s.email}</td><td>{new Date(s.date).toLocaleString()}</td>
                <td><button className="btn sm danger" onClick={async () => { await api('DELETE', '/subscribers?email=' + encodeURIComponent(s.email)); load(); }}>Delete</button></td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ============================================================== settings */
const SETTINGS_FIELDS = [
  { key: 'siteTitle', label: 'Browser / SEO title', type: 'text' },
  { key: 'metaDescription', label: 'Meta description', type: 'textarea' },
  { key: 'favicon', label: 'Favicon', type: 'image' },
  { key: 'primaryColor', label: 'Primary colour (buttons, highlights)', type: 'color' },
  { key: 'darkColor', label: 'Dark text colour', type: 'color' },
  { key: 'mutedColor', label: 'Muted text colour', type: 'color' },
  { key: 'backgroundColor', label: 'Page background colour', type: 'color' },
  { key: 'fontFamily', label: 'Google font name (e.g. Plus Jakarta Sans, Poppins, Inter)', type: 'text' },
  { key: 'customCss', label: 'Custom CSS', type: 'html' },
  { key: 'headCode', label: 'Extra tags / scripts added to <head> (analytics, pixels…)', type: 'html' },
];

function SettingsView({ S, setS, setDirty, setToken }) {
  const api = useApi(); const ui = useUI();
  const [st, setSt] = useState(() => clone(S.settings));
  const [acc, setAcc] = useState({ currentPassword: '', user: S.user, password: '' });
  const save = async () => {
    try { const r = await api('PUT', '/settings', st); setS((s) => ({ ...s, settings: r })); setDirty(false); ui.toast('Settings saved', 'ok'); }
    catch (e) { ui.toast(e.message, 'err'); }
  };
  const saveAcc = async () => {
    try {
      const r = await api('POST', '/account', acc);
      localStorage.setItem('sk_token', r.token); setToken(r.token);
      setS((s) => ({ ...s, user: acc.user, defaultPassword: false })); setAcc({ ...acc, currentPassword: '', password: '' }); ui.toast('Account updated', 'ok');
    } catch (e) { ui.toast(e.message, 'err'); }
  };
  return (
    <div>
      <div className="page-head"><div><h1>Site settings</h1><p>Global options for the whole website.</p></div>
        <button className="btn primary" onClick={save}>💾 Save settings</button></div>
      <div className="card">
        <h2>General & appearance</h2><div style={{ height: 12 }} />
        <Form fields={SETTINGS_FIELDS} value={st} onChange={(v) => { setSt(v); setDirty(true); }} />
        <button className="btn primary" onClick={save}>💾 Save settings</button>
      </div>
      <div className="card">
        <h2>Admin account</h2><p className="sub">Change your login. Passwords need at least 8 characters.</p>
        <div className="grid2">
          <div className="field"><label>Username</label><input type="text" value={acc.user} onChange={(e) => setAcc({ ...acc, user: e.target.value })} /></div>
          <div className="field"><label>Current password</label><input type="password" autoComplete="current-password" value={acc.currentPassword} onChange={(e) => setAcc({ ...acc, currentPassword: e.target.value })} /></div>
          <div className="field"><label>New password</label><input type="password" autoComplete="new-password" value={acc.password} onChange={(e) => setAcc({ ...acc, password: e.target.value })} /></div>
        </div>
        <button className="btn primary" onClick={saveAcc}>Update account</button>
      </div>
    </div>
  );
}
