import Icon from './Icon';
import Header from './Header';
import SearchBar from './SearchBar';
import PropertyGrid from './PropertyGrid';
import SubscribeForm from './SubscribeForm';
import { Br, SecHead, Stars, Logo } from './helpers';
import { safeUrl, colorOk, newTab } from '@/lib/format';

const cols = (v) => ([2, 3, 4].includes(Number(v)) ? Number(v) : 3);
const ArrowBtn = ({ text, url, cls = 'btn-primary' }) => (text ? <a className={`btn ${cls}`} href={safeUrl(url)}>{text} <Icon name="arrow" /></a> : null);

function Hero({ d, s, prevType }) {
  return (
    <section className={`hero${prevType === 'header' ? ' under-header' : ''}`} id={s.anchor || undefined}>
      {d.image ? <div className="hero-media"><img src={d.image} alt={d.imageAlt || ''} /></div> : null}
      <div className="container">
        <div className="hero-copy">
          {d.eyebrow ? <p className="eyebrow">{d.eyebrow}</p> : null}
          <h1><Br text={d.title} />{d.highlight ? <> <span>{d.highlight}</span></> : null}</h1>
          {d.subtitle ? <p className="hero-sub"><Br text={d.subtitle} /></p> : null}
          <div className="hero-btns">
            <ArrowBtn text={d.button1Text} url={d.button1Url} />
            {d.button2Text ? <a className="btn btn-outline" href={safeUrl(d.button2Url)}>{d.button2Text} <Icon name="calendar" /></a> : null}
          </div>
          {d.statNumber || d.statLabel ? (
            <div className="hero-stat">
              {d.statIcon ? <span className="stat-ic"><img src={d.statIcon} alt="" /></span> : null}
              <span><strong>{d.statNumber}</strong><small>{d.statLabel}</small></span>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

const Features = ({ d, s }) => (
  <section className="sec" id={s.anchor || undefined}><div className="container">
    <div className="strip">
      {(d.items || []).map((it, i) => (
        <div className="strip-item" key={i}>
          {it.image ? <img src={it.image} alt="" /> : null}
          <span><strong>{it.title}</strong><small>{it.text}</small></span>
        </div>
      ))}
    </div>
  </div></section>
);

const Properties = ({ d, s }) => (
  <section className="sec" id={s.anchor || undefined}><div className="container">
    <SecHead text={d.heading} />
    <PropertyGrid items={d.items || []} cols={cols(d.columns)} />
  </div></section>
);

const Locations = ({ d, s }) => (
  <section className="sec" id={s.anchor || undefined}><div className="container">
    <SecHead text={d.heading} />
    <div className="loc-grid">
      {(d.items || []).map((it, i) => (
        <a className="loc-tile" href={safeUrl(it.url)} key={i}>{it.image ? <img src={it.image} alt="" loading="lazy" /> : null}<span>{it.label}</span></a>
      ))}
    </div>
  </div></section>
);

const Banner = ({ d, s }) => (
  <section className="sec sec-tight" id={s.anchor || undefined}><div className="container">
    <div className="banner">
      {d.image ? <img src={d.image} alt="" loading="lazy" /> : null}
      <div className="banner-copy">
        <h2 style={{ color: colorOk(d.titleColor, '#1a4cae') }}><Br text={d.title} /></h2>
        {d.buttonText ? <a className="btn btn-white" href={safeUrl(d.buttonUrl)}>{d.buttonText} <Icon name="arrow" /></a> : null}
      </div>
    </div>
  </div></section>
);

const Steps = ({ d, s }) => (
  <section className="sec" id={s.anchor || undefined}><div className="container">
    <SecHead text={d.heading} />
    <div className="steps" style={{ '--n': Math.max(1, (d.items || []).length) }}>
      {(d.items || []).map((it, i) => (
        <div className="step" key={i}>
          <span className="step-ic">{it.image ? <img src={it.image} alt="" /> : null}</span>
          <h3>{it.title}</h3><p><Br text={it.text} /></p>
        </div>
      ))}
    </div>
  </div></section>
);

const Agents = ({ d, s }) => (
  <section className="sec" id={s.anchor || undefined}><div className="container">
    <SecHead text={d.heading} />
    <div className="agent-grid">
      {(d.items || []).map((a, i) => (
        <div className="agent-card" key={i}>
          {a.image ? <img className="avatar" src={a.image} alt={a.name} loading="lazy" /> : null}
          <div>
            <h3>{a.name}</h3><p className="role">{a.role}</p><p className="tel">{a.phone}</p>
            <Stars rating={a.rating} />
            {a.buttonText ? <a className="btn btn-primary btn-sm" href={safeUrl(a.url)}>{a.buttonText}</a> : null}
          </div>
        </div>
      ))}
    </div>
  </div></section>
);

const Testimonials = ({ d, s }) => (
  <section className="sec" id={s.anchor || undefined}><div className="container">
    <SecHead text={d.heading} />
    <div className="t-grid">
      {(d.items || []).map((t, i) => (
        <figure className="t-card" key={i}>
          {t.image ? <img className="avatar" src={t.image} alt={t.name} loading="lazy" /> : null}
          <figcaption><blockquote><Br text={t.quote} /></blockquote><cite>{t.name}</cite><Stars rating={t.rating} /></figcaption>
        </figure>
      ))}
    </div>
  </div></section>
);

const Cta = ({ d, s }) => (
  <section className="sec sec-tight" id={s.anchor || undefined}><div className="container container-wide">
    <div className="cta">
      {d.image ? <img className="cta-bg" src={d.image} alt="" loading="lazy" /> : null}
      <div className="cta-in">
        <div className="cta-copy"><h2><Br text={d.title} /></h2><p>{d.text}</p></div>
        <SubscribeForm placeholder={d.placeholder} buttonText={d.buttonText} successText={d.successText} />
        <div className="cta-contact">
          <a className="cta-phone-ic" href={safeUrl(d.phoneLink)} aria-label="Call"><Icon name="phone" /></a>
          <div><small>{d.phoneLabel}</small><a className="cta-phone" href={safeUrl(d.phoneLink)}>{d.phone}</a></div>
          <div className="socials">
            {(d.socials || []).map((so, i) => <a key={i} href={safeUrl(so.url)} aria-label={so.network} target="_blank" rel="noopener"><Icon name={so.network} /></a>)}
          </div>
        </div>
      </div>
    </div>
  </div></section>
);

const Footer = ({ d, s }) => (
  <footer className="site-footer" id={s.anchor || undefined}><div className="container foot-grid">
    <div className="foot-brand"><Logo d={d} href="/" /><p><Br text={d.tagline} /></p></div>
    <div className="foot-cols">
      {(d.columns || []).map((c, i) => (
        <div key={i}><h4>{c.title}</h4>
          <ul>{(c.links || []).map((l, k) => <li key={k}><a href={safeUrl(l.url)} {...newTab(l.newTab)}>{l.label}</a></li>)}</ul>
        </div>
      ))}
    </div>
    <div className="foot-copy">{d.copyright}</div>
  </div></footer>
);

const TextBlock = ({ d, s }) => (
  <section className="sec" id={s.anchor || undefined}><div className="container">
    <div className={`text-block ${d.align === 'left' ? 'left' : ''}`}>
      {d.heading ? <h2>{d.heading}</h2> : null}
      {d.subheading ? <p className="text-sub">{d.subheading}</p> : null}
      <div className="rich" dangerouslySetInnerHTML={{ __html: d.body || '' }} />
      {d.buttonText ? <a className="btn btn-primary" href={safeUrl(d.buttonUrl)}>{d.buttonText}</a> : null}
    </div>
  </div></section>
);

const ImageText = ({ d, s }) => (
  <section className="sec" id={s.anchor || undefined}><div className="container">
    <div className={`imgtext${d.reverse ? ' reverse' : ''}`}>
      {d.image ? <img src={d.image} alt="" loading="lazy" /> : null}
      <div>
        {d.heading ? <h2>{d.heading}</h2> : null}
        <div className="rich" dangerouslySetInnerHTML={{ __html: d.body || '' }} />
        {d.buttonText ? <a className="btn btn-primary" href={safeUrl(d.buttonUrl)}>{d.buttonText}</a> : null}
      </div>
    </div>
  </div></section>
);

const Cards = ({ d, s }) => (
  <section className="sec" id={s.anchor || undefined}><div className="container">
    <SecHead text={d.heading} />
    <div className={`prop-grid cols-${cols(d.columns)}`}>
      {(d.items || []).map((c, i) => (
        <article className="prop-card" key={i}>
          <div className="prop-img">{c.image ? <img src={c.image} alt="" loading="lazy" /> : null}</div>
          <div className="prop-body"><h3>{c.title}</h3><p className="loc"><Br text={c.text} /></p>
            {c.buttonText ? <a className="btn btn-primary btn-block" href={safeUrl(c.url)}>{c.buttonText}</a> : null}</div>
        </article>
      ))}
    </div>
  </div></section>
);

const HtmlBlock = ({ d, s }) => <section className="sec" id={s.anchor || undefined} dangerouslySetInnerHTML={{ __html: d.code || '' }} />;

export default function SectionRenderer({ s, prevType }) {
  const d = s.data || {};
  switch (s.type) {
    case 'header': return <Header d={d} anchor={s.anchor} />;
    case 'hero': return <Hero d={d} s={s} prevType={prevType} />;
    case 'search': return <SearchBar d={d} anchor={s.anchor} />;
    case 'features': return <Features d={d} s={s} />;
    case 'properties': return <Properties d={d} s={s} />;
    case 'locations': return <Locations d={d} s={s} />;
    case 'banner': return <Banner d={d} s={s} />;
    case 'steps': return <Steps d={d} s={s} />;
    case 'agents': return <Agents d={d} s={s} />;
    case 'testimonials': return <Testimonials d={d} s={s} />;
    case 'cta': return <Cta d={d} s={s} />;
    case 'footer': return <Footer d={d} s={s} />;
    case 'text': return <TextBlock d={d} s={s} />;
    case 'imagetext': return <ImageText d={d} s={s} />;
    case 'cards': return <Cards d={d} s={s} />;
    case 'html': return <HtmlBlock d={d} s={s} />;
    default: return null;
  }
}
