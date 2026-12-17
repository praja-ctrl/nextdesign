import { Fragment } from 'react';
import Icon from './Icon';
import { safeUrl, num } from '@/lib/format';

export const Br = ({ text }) => {
  const lines = String(text || '').split(/\r?\n/);
  return lines.map((l, i) => <Fragment key={i}>{l}{i < lines.length - 1 && <br />}</Fragment>);
};

export const SecHead = ({ text }) => (text ? <div className="sec-head"><i /><h2>{text}</h2><i /></div> : null);

export function Stars({ rating }) {
  const r = Math.max(0, Math.min(5, num(rating) || 0));
  const row = [0, 1, 2, 3, 4].map((i) => <Icon key={i} name="star" className="st" />);
  return (
    <span className="stars" role="img" aria-label={`${r} out of 5`}>
      <span className="stars-bg">{row}</span>
      <span className="stars-fg" style={{ width: `${(r / 5) * 100}%` }}>{row}</span>
    </span>
  );
}

export const Logo = ({ d, href }) => (
  <a className="logo" href={safeUrl(href || '/')}>
    {d.logoImage ? <img src={d.logoImage} alt="" className="logo-img" /> : null}
    <span className="logo-text"><strong>{d.logoTitle}</strong><em>{d.logoSubtitle}</em></span>
  </a>
);
