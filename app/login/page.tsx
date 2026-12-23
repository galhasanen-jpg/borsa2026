'use client';

import { useState } from 'react';
import { useLanguage } from '../components/LanguageProvider';
import PasswordInput from '../components/PasswordInput';

const L = {
  ar: {
    title: 'تسجيل الدخول',
    subtitle: 'أهلاً بك في بورصة 2026',
    email: 'البريد الإلكتروني *',
    password: 'كلمة السر *',
    submit: 'تسجيل الدخول',
    submitting: 'جاري الدخول...',
    noAccount: 'ليس لديك حساب؟',
    register: 'سجل الآن',
    errFill: '❌ يرجى إدخال الإيميل وكلمة السر',
    forgotPassword: 'نسيت كلمة السر؟',
  },
  en: {
    title: 'Sign In',
    subtitle: 'Welcome to Borsa 2026',
    email: 'Email *',
    password: 'Password *',
    submit: 'Sign In',
    submitting: 'Signing in...',
    noAccount: "Don't have an account?",
    register: 'Register now',
    errFill: '❌ Please enter your email and password',
    forgotPassword: 'Forgot password?',
  },
};

export default function LoginPage() {
  const { lang } = useLanguage();
  const t = L[lang];
  const [form, setForm] = useState({ email: '', password: '' });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!form.email || !form.password) {
      setMessage(t.errFill);
      return;
    }

    setLoading(true);
    const res = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    const data = await res.json();
    setLoading(false);

    if (data.success) {
      localStorage.setItem('follower', JSON.stringify(data.user));
      window.location.href = '/dashboard';
    } else if (data.needActivation) {
      window.location.href = `/verify?id=${data.id}`;
    } else {
      setMessage(`❌ ${data.error}`);
    }
  }

  return (
    <main className="min-h-screen bg-[var(--bg-page)] flex items-center justify-center p-4">
      <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-8 max-w-md w-full">

        <div className="text-center mb-6">
          <h1 className="text-[var(--accent-text)] font-bold text-2xl mb-1">{t.title}</h1>
          <p className="text-[var(--text-secondary)] text-sm">{t.subtitle}</p>
        </div>

        {message && (
          <div className="bg-red-900 text-red-400 p-3 rounded-lg mb-4 text-sm">{message}</div>
        )}

        <div className="space-y-4">
          <div>
            <label className="text-[var(--text-secondary)] text-xs mb-1 block">{t.email}</label>
            <input
              type="email"
              value={form.email}
              onChange={e => setForm({...form, email: e.target.value})}
              className="bg-[var(--surface-2)] text-[var(--text-primary)] border border-[var(--border-strong)] rounded px-3 py-2 w-full text-sm"
              placeholder="example@email.com"
            />
          </div>

          <div>
            <label className="text-[var(--text-secondary)] text-xs mb-1 block">{t.password}</label>
            <PasswordInput
              value={form.password}
              onChange={e => setForm({...form, password: e.target.value})}
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
              className="bg-[var(--surface-2)] text-[var(--text-primary)] border border-[var(--border-strong)] rounded px-3 py-2 w-full text-sm"
              placeholder={t.password}
            />
            <a href="/forgot-password?for=follower" className="text-[var(--accent-text)] text-xs hover:text-orange-400 transition block mt-1 text-left">
              {t.forgotPassword}
            </a>
          </div>

          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full bg-orange-500 text-black py-3 rounded-lg font-bold text-sm hover:bg-orange-600 transition disabled:opacity-50"
          >
            {loading ? t.submitting : t.submit}
          </button>

          <p className="text-center text-[var(--text-secondary)] text-sm">
            {t.noAccount}{' '}
            <a href="/register" className="text-[var(--accent-text)] hover:text-orange-400">
              {t.register}
            </a>
          </p>
        </div>

      </div>
    </main>
  );
}
