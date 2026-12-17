'use client';
import { useState } from 'react';

export default function SubscribeForm({ placeholder, buttonText, successText }) {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const submit = async (e) => {
    e.preventDefault(); setMsg('…');
    try {
      const r = await fetch('/api/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
      const j = await r.json();
      setMsg(r.ok ? successText : j.error || 'Something went wrong.');
      if (r.ok) setEmail('');
    } catch (err) { setMsg('Network error. Please try again.'); }
  };
  return (
    <form className="cta-form" onSubmit={submit} noValidate>
      <input type="email" name="email" placeholder={placeholder} required aria-label={placeholder} value={email} onChange={(e) => setEmail(e.target.value)} />
      <button type="submit" className="btn btn-primary">{buttonText}</button>
      {msg ? <p className="cta-msg" role="status">{msg}</p> : null}
    </form>
  );
}
