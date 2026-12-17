'use client';
import { createContext, useContext, useMemo, useState } from 'react';

const Ctx = createContext(null);
export const useFilters = () => useContext(Ctx);

/** Does a property satisfy one applied filter? */
export function matches(item, f, opt) {
  const raw = item[f.field];
  if (raw === undefined) return true;
  if (f.mode === 'range') {
    const v = parseFloat(raw);
    if (isNaN(v)) return false;
    if (opt.min !== null && v < opt.min) return false;
    if (opt.max !== null && v >= opt.max) return false;
    return true;
  }
  const a = String(raw).toLowerCase().trim();
  const b = String(opt.value || '').toLowerCase().trim();
  return f.mode === 'equals' ? a === b : a.includes(b);
}
export const visibleItems = (items, applied) => items.filter((it) => applied.every((a) => matches(it, a.f, a.opt)));

/** Shares the applied search filters between the filter bar and every property grid. */
export function FilterProvider({ items, children }) {
  const [state, setState] = useState({ applied: [], results: '', empty: '' });
  const value = useMemo(() => ({ items, state, setState }), [items, state]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
