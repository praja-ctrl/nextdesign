'use client';
import { useEffect, useRef, useState } from 'react';
import { Modal, useApi, useUI } from './ui';

const clone = (o) => JSON.parse(JSON.stringify(o));
const newKey = () => Math.random().toString(36).slice(2, 9);

/** Gives every list item a temporary client id (`_k`) so rows keep their open state when reordered. */
export function addKeys(fields, obj, regen) {
  fields.forEach((f) => {
    if (f.type !== 'list') return;
    obj[f.key] = (obj[f.key] || []).map((it) => {
      it._k = regen || !it._k ? newKey() : it._k;
      addKeys(f.fields, it, regen);
      return it;
    });
  });
  return obj;
}
export function blank(fields) {
  const o = { _k: newKey() };
  fields.forEach((f) => {
    if (f.type === 'toggle') o[f.key] = false;
    else if (f.type === 'list') o[f.key] = [];
    else if (f.type === 'select') o[f.key] = f.options && f.options[0] ? String(f.options[0][0]) : '';
    else if (f.type === 'color') o[f.key] = '#0b5bd8';
    else o[f.key] = '';
  });
  return o;
}

export function Form({ fields, value, onChange }) {
  return (
    <div>
      {fields.map((f) => <Field key={f.key} f={f} value={value[f.key]} onChange={(v) => onChange({ ...value, [f.key]: v })} />)}
    </div>
  );
}

function Field({ f, value, onChange }) {
  const label = <label>{f.label}</label>;
  let control;
  switch (f.type) {
    case 'number':
      control = <input type="number" step={f.step || 'any'} value={value === '' || value == null ? '' : value} onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))} />; break;
    case 'textarea':
      control = <textarea value={value ?? ''} onChange={(e) => onChange(e.target.value)} />; break;
    case 'html':
      control = <textarea className="code" spellCheck="false" value={value ?? ''} onChange={(e) => onChange(e.target.value)} />; break;
    case 'select':
      control = (
        <select value={String(value ?? '')} onChange={(e) => onChange(e.target.value)}>
          {(f.options || []).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      ); break;
    case 'toggle':
      return (
        <div className="field">
          <label className="toggle"><input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} /><i />{f.label}</label>
          {f.help ? <div className="help">{f.help}</div> : null}
        </div>
      );
    case 'color':
      control = (
        <div className="colorf">
          <input type="color" value={/^#[0-9a-f]{6}$/i.test(value) ? value : '#0b5bd8'} onChange={(e) => onChange(e.target.value)} />
          <input type="text" value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
        </div>
      ); break;
    case 'image': control = <ImageField value={value} onChange={onChange} />; break;
    case 'list': control = <ListField f={f} value={value} onChange={onChange} />; break;
    default:
      control = <input type="text" value={value ?? ''} onChange={(e) => onChange(e.target.value)} />;
  }
  return <div className="field">{label}{control}{f.help ? <div className="help">{f.help}</div> : null}</div>;
}

function ImageField({ value, onChange }) {
  const api = useApi(); const ui = useUI();
  const file = useRef(null);
  const [pick, setPick] = useState(false);
  const upload = async (e) => {
    const fl = e.target.files[0]; if (!fl) return;
    if (fl.size > 4 * 1024 * 1024) { ui.toast('Images must be under 4 MB', 'err'); e.target.value = ''; return; }
    try {
      const fd = new FormData(); fd.append('files', fl);
      const r = await api('POST', '/media', fd, true);
      onChange(r[0].url); ui.toast('Image uploaded', 'ok');
    } catch (err) { ui.toast(err.message, 'err'); }
    e.target.value = '';
  };
  return (
    <div className="imgf">
      <div className="thumb">{value ? <img src={value} alt="" /> : 'No image'}</div>
      <div className="ctl">
        <input type="text" placeholder="/uploads/… or https://…" value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
        <div className="btns">
          <button type="button" className="btn sm" onClick={() => file.current.click()}>⬆ Upload</button>
          <button type="button" className="btn sm" onClick={() => setPick(true)}>🖼 Media library</button>
          <button type="button" className="btn sm danger" onClick={() => onChange('')}>Remove</button>
          <input ref={file} type="file" accept="image/*" hidden onChange={upload} />
        </div>
      </div>
      {pick ? <MediaPicker onClose={() => setPick(false)} onPick={(u) => { onChange(u); setPick(false); }} /> : null}
    </div>
  );
}

function MediaPicker({ onPick, onClose }) {
  const api = useApi(); const ui = useUI();
  const [items, setItems] = useState(null);
  useEffect(() => { api('GET', '/media').then(setItems).catch((e) => ui.toast(e.message, 'err')); }, []); // eslint-disable-line
  return (
    <Modal onClose={onClose}>
      <h2>Media library</h2><p className="sub">Click an image to use it.</p>
      <div className="media-grid">
        {(items || []).map((i) => (
          <div key={i.name} className="mi pick" onClick={() => onPick(i.url)}>
            <div className="pic"><img src={i.url} alt="" /></div><div className="meta"><b>{i.name}</b></div>
          </div>
        ))}
      </div>
      <div className="foot"><button className="btn" onClick={onClose}>Close</button></div>
    </Modal>
  );
}

function ListField({ f, value, onChange }) {
  const ui = useUI();
  const arr = value || [];
  const [open, setOpen] = useState(() => new Set());
  const keyOf = (it, i) => it._k || i;
  const titleOf = (it, i) => (f.itemLabel && it[f.itemLabel] ? String(it[f.itemLabel]) : `${f.label.replace(/s$/, '')} ${i + 1}`);
  const toggle = (k) => setOpen((s) => { const n = new Set(s); if (n.has(k)) n.delete(k); else n.add(k); return n; });
  const setItem = (i, it) => onChange(arr.map((x, j) => (j === i ? it : x)));
  const move = (i, d) => { const j = i + d; if (j < 0 || j >= arr.length) return; const n = [...arr]; [n[i], n[j]] = [n[j], n[i]]; onChange(n); };
  const dup = (i) => {
    const c = addKeys(f.fields, { ...clone(arr[i]), _k: newKey() }, true);
    onChange([...arr.slice(0, i + 1), c, ...arr.slice(i + 1)]); setOpen((s) => new Set(s).add(c._k));
  };
  const del = async (i) => {
    if (await ui.confirm('Delete this item?', `"${titleOf(arr[i], i)}" will be removed (after you click Save).`, 'Delete', true)) onChange(arr.filter((_, j) => j !== i));
  };
  const add = () => { const it = blank(f.fields); onChange([...arr, it]); setOpen((s) => new Set(s).add(it._k)); };
  const stop = (fn) => (e) => { e.stopPropagation(); fn(); };

  return (
    <div className="list">
      <div className="rows">
        {arr.map((it, i) => {
          const k = keyOf(it, i); const isOpen = open.has(k);
          return (
            <div className={'row' + (isOpen ? ' open' : '')} key={k}>
              <div className="row-h" onClick={() => toggle(k)}>
                <span className="n">{i + 1}</span><span className="t">{titleOf(it, i)}</span>
                <button type="button" className="btn sm icon" title="Move up" onClick={stop(() => move(i, -1))}>↑</button>
                <button type="button" className="btn sm icon" title="Move down" onClick={stop(() => move(i, 1))}>↓</button>
                <button type="button" className="btn sm icon" title="Duplicate" onClick={stop(() => dup(i))}>⧉</button>
                <button type="button" className="btn sm icon danger" title="Delete" onClick={stop(() => del(i))}>✕</button>
                <span className="caret">▶</span>
              </div>
              {isOpen ? <div className="row-b"><Form fields={f.fields} value={it} onChange={(v) => setItem(i, v)} /></div> : null}
            </div>
          );
        })}
        {!arr.length ? <div className="help" style={{ padding: 8 }}>Nothing here yet.</div> : null}
      </div>
      <button type="button" className="btn sm list-add" onClick={add}>＋ {f.addLabel || 'Add item'}</button>
    </div>
  );
}
