'use client';
import Icon from './Icon';
import { useFilters, visibleItems } from './FilterContext';
import { safeUrl, colorOk, fmtPrice, fmtNum, plural } from '@/lib/format';

export default function PropertyGrid({ items, cols }) {
  const ctx = useFilters();
  const applied = ctx ? ctx.state.applied : [];
  const shown = applied.length ? visibleItems(items, applied) : items;
  return (
    <>
      <div className={`prop-grid cols-${cols}`}>
        {shown.map((p, i) => (
          <article className="prop-card" key={i}>
            <div className="prop-img">
              {p.image ? <img src={p.image} alt={p.title} loading="lazy" /> : null}
              {p.badge ? <span className="badge" style={{ background: colorOk(p.badgeColor, '#0b5bd8') }}>{p.badge}</span> : null}
              {p.price !== '' ? <span className="price">{fmtPrice(p.price)}</span> : null}
            </div>
            <div className="prop-body">
              <h3>{p.title}</h3>
              <p className="loc">{p.location}</p>
              <ul className="meta">
                {p.beds !== '' ? <li><Icon name="bed" />{plural(p.beds, 'Bed', 'Beds')}</li> : null}
                {p.baths !== '' ? <li><Icon name="bath" />{plural(p.baths, 'Bath', 'Baths')}</li> : null}
                {p.sqft !== '' ? <li><Icon name="area" />{fmtNum(p.sqft)} Sqft</li> : null}
                {p.extra ? <li><Icon name="building" />{p.extra}</li> : null}
              </ul>
              {p.buttonText ? <a className="btn btn-primary btn-block" href={safeUrl(p.url)}>{p.buttonText}</a> : null}
            </div>
          </article>
        ))}
      </div>
      {applied.length && !shown.length ? <p className="prop-empty">{ctx.state.empty || 'No properties match.'}</p> : null}
    </>
  );
}
