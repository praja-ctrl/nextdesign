import { ICON_DATA } from '@/lib/iconData';

export default function Icon({ name, className = '' }) {
  const d = ICON_DATA[name] || ICON_DATA.pin;
  return (
    <svg className={`ic ${className}`} viewBox="0 0 24 24" fill={d.fill ? 'currentColor' : 'none'} stroke={d.fill ? 'none' : 'currentColor'}
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: d.inner }} />
  );
}
