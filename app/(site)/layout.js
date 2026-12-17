import './site.css';
import { getSiteCached } from '@/lib/store';
import { colorOk } from '@/lib/format';
import HeadCode from '@/components/site/HeadCode';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const st = (await getSiteCached()).settings;
  return { title: st.siteTitle, description: st.metaDescription, icons: st.favicon ? { icon: st.favicon } : undefined };
}

export default async function RootLayout({ children }) {
  const st = (await getSiteCached()).settings;
  const font = String(st.fontFamily || 'Plus Jakarta Sans').replace(/[^A-Za-z0-9 -]/g, '') || 'Plus Jakarta Sans';
  const vars = `--primary:${colorOk(st.primaryColor, '#0960e1')};--dark:${colorOk(st.darkColor, '#0b193c')};--muted:${colorOk(st.mutedColor, '#5b6a8a')};--page:${colorOk(st.backgroundColor, '#f6f8fd')};--font:'${font}',system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif`;
  const css = `:root{${vars}}${String(st.customCss || '').replace(/<\/style/gi, '')}`;
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?family=${encodeURIComponent(font).replace(/%20/g, '+')}:wght@400;500;600;700;800&display=swap`} />
        <style dangerouslySetInnerHTML={{ __html: css }} />
      </head>
      <body>
        {children}
        <HeadCode code={st.headCode} />
      </body>
    </html>
  );
}
