'use client';
import { useState } from 'react';
import Icon from './Icon';
import { useFilters, visibleItems } from './FilterContext';
import { num } from '@/lib/format';

export default function SearchBar({ d, anchor }) {
  const ctx = useFilters();
  const filters = d.filters || [];
  const [sel, setSel] = useState({});
  const applied = ctx ? ctx.state.applied : [];

  const submit = (e) => {
    e.preventDefault();
    const next = [];
    filters.forEach((f, i) => {
      const o = sel[i] !== undefined && sel[i] !== '' ? (f.options || [])[Number(sel[i])] : null;
      if (o) next.push({ f: { field: f.field, mode: f.mode }, opt: { value: o.value, min: num(o.min), max: num(o.max) } });
    });
    ctx.setState({ applied: next, results: d.resultsText, empty: d.emptyText });
    const t = d.target && document.getElementById(d.target);
    if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const reset = () => { setSel({}); ctx.setState({ applied: [], results: '', empty: '' }); };

  const count = ctx ? visibleItems(ctx.items, applied).length : 0;
  const msg = applied.length ? (count ? String(d.resultsText || '{count}').replace('{count}', count) : d.emptyText) : null;

  return (
    <section className="sec search-sec" id={anchor || undefined}>
      <div className="container">
        <form className="searchbar" onSubmit={submit}>
          {filters.map((f, i) => (
            <label className="filter" key={i}>
              <span className="f-ic"><Icon name={f.icon} /></span>
              <span className="f-body">
                <small>{f.label}</small>
                <select aria-label={f.label} value={sel[i] ?? ''} onChange={(e) => setSel({ ...sel, [i]: e.target.value })}>
                  <option value="">{f.placeholder || f.label}</option>
                  {(f.options || []).map((o, k) => <option key={k} value={k}>{o.label}</option>)}
                </select>
              </span>
              <span className="f-chev"><Icon name="chevron" /></span>
            </label>
          ))}
          <button type="submit" className="btn btn-primary search-btn">{d.buttonText} <Icon name="search" /></button>
        </form>
        {msg ? <p className="search-msg"><span>{msg}</span> <button type="button" className="link-btn" onClick={reset}>{d.resetText || 'Reset'}</button></p> : null}
      </div>
    </section>
  );
}
