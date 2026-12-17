'use client';
import { useEffect } from 'react';

/** Injects admin-provided tags/scripts (analytics, pixels…) into <head> after hydration. */
export default function HeadCode({ code }) {
  useEffect(() => {
    if (!code) return;
    const tpl = document.createElement('template');
    tpl.innerHTML = code;
    const added = [];
    tpl.content.childNodes.forEach((n) => {
      if (n.nodeType !== 1) return;
      let el = n;
      if (n.tagName === 'SCRIPT') { // scripts must be re-created to execute
        el = document.createElement('script');
        for (const a of n.attributes) el.setAttribute(a.name, a.value);
        el.text = n.textContent;
      }
      document.head.appendChild(el); added.push(el);
    });
    return () => added.forEach((el) => el.remove());
  }, [code]);
  return null;
}
