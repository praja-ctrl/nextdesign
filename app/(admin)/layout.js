import './admin.css';

export const metadata = { title: 'Admin – Skyline Properties', robots: { index: false, follow: false }, icons: { icon: '/uploads/logo.png' } };

export default function AdminRootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
