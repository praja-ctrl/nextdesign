'use client';
import { useEffect, useState } from 'react';
import Icon from './Icon';
import { Logo } from './helpers';
import { safeUrl, newTab } from '@/lib/format';

export default function Header({ d, anchor }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState(-1);
  const menu = d.menu || [];

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      const y = window.scrollY + 140; let cur = -1;
      menu.forEach((m, i) => {
        const h = m.url || '';
        if (h === '/' || h === '#' || h === '') { if (window.scrollY < 200 && cur === -1) cur = i; return; }
        if (h.charAt(0) !== '#') return;
        const el = document.getElementById(h.slice(1));
        if (el && el.getBoundingClientRect().top + window.scrollY <= y) cur = i;
      });
      setActive(cur);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [menu]);

  const phone = d.showPhone ? (
    <a className="phone-btn" href={safeUrl(d.phoneLink)}><Icon name="phone" /><span>{d.phoneText}</span></a>
  ) : null;

  return (
    <header className={`site-header${d.sticky ? ' is-sticky' : ''}${scrolled ? ' scrolled' : ''}${open ? ' nav-open' : ''}`} id={anchor || 'top'}>
      <div className="container header-in">
        <Logo d={d} href={d.logoLink} />
        <nav className="main-nav" id="main-nav" aria-label="Main">
          <ul>
            {menu.map((m, i) => {
              const kids = (m.children || []).filter((c) => c.label);
              return (
                <li key={i} className={kids.length ? 'has-sub' : ''}>
                  <a href={safeUrl(m.url)} {...newTab(m.newTab)} className={active === i ? 'active' : ''} data-nav onClick={() => setOpen(false)}>
                    {m.label}{kids.length ? <Icon name="chevron" /> : null}
                  </a>
                  {kids.length ? (
                    <ul className="submenu">
                      {kids.map((c, k) => <li key={k}><a href={safeUrl(c.url)} {...newTab(c.newTab)}>{c.label}</a></li>)}
                    </ul>
                  ) : null}
                </li>
              );
            })}
          </ul>
          {d.showPhone ? <a className="phone-btn phone-btn-m" href={safeUrl(d.phoneLink)}><Icon name="phone" /><span>{d.phoneText}</span></a> : null}
        </nav>
        {phone}
        <button className="nav-toggle" aria-label="Menu" aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen(!open)}>
          <span /><span /><span />
        </button>
      </div>
    </header>
  );
}
