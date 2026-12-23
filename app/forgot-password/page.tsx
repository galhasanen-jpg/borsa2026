'use client';

import { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useLanguage } from '../components/LanguageProvider';
import PasswordInput from '../components/PasswordInput';

const L = {
  ar: {
    title: 'نسيت كلمة السر؟',
    subtitleEmail: 'أدخل إيميلك وهنبعتلك كود تأكيد',
    subtitleCode: 'أدخل الكود اللي وصلك على إيميلك مع كلمة السر الجديدة',
    email: 'البريد الإلكتروني *',
    emailPh: 'example@email.com',
    code: 'كود التأكيد *',
    codePh: 'الكود المكوّن من 6 أرقام',
    newPassword: 'كلمة السر الجديدة *',
    newPasswordPh: '6 أحرف على الأقل',
    confirmPassword: 'تأكيد كلمة السر *',
    confirmPasswordPh: 'أعد كتابة كلمة السر',
    sendCode: 'إرسال الكود',
    sending: 'جاري الإرسال...',
    resetBtn: 'تغيير كلمة السر',
    resetting: 'جاري التغيير...',
    backToLogin: '← العودة لتسجيل الدخول',
    errFillEmail: '❌ يرجى إدخال الإيميل',
    errFill: '❌ يرجى تعبئة جميع الحقول',
    errMatch: '❌ كلمة السر غير متطابقة',
    errEmailSend: '⚠️ تم إرسال الكود لكن تعذّر إيصال الإيميل — تواصل مع الإدارة',
    successReset: '✅ تم تغيير كلمة السر بنجاح، سجّل دخولك بكلمة السر الجديدة',
    emailSubject: 'كود استعادة كلمة السر — بورصة 2026',
    emailBody: (name: string, code: string) => `
      <div dir="rtl" style="font-family: Arial; padding: 20px; background: #0a0a0a; color: #fff;">
        <h2 style="color: #f97316;">مرحباً ${name}!</h2>
        <p>وصلنا طلب لاستعادة كلمة السر بتاعتك. أدخل الكود التالي لتغييرها:</p>
        <h1 style="color: #f97316; font-size: 36px; letter-spacing: 8px; text-align: center; padding: 20px; background: #1a1a1a; border-radius: 8px;">${code}</h1>
        <p style="color: #999;">صالح لمدة 15 دقيقة. لو مكنتش إنت اللي طلب ده، تجاهل الإيميل.</p>
      </div>
    `,
  },
  en: {
    title: 'Forgot Password?',
    subtitleEmail: "Enter your email and we'll send you a code",
    subtitleCode: 'Enter the code sent to your email along with your new password',
    email: 'Email *',
    emailPh: 'example@email.com',
    code: 'Confirmation Code *',
    codePh: '6-digit code',
    newPassword: 'New Password *',
    newPasswordPh: 'At least 6 characters',
    confirmPassword: 'Confirm Password *',
    confirmPasswordPh: 'Re-enter your password',
    sendCode: 'Send Code',
    sending: 'Sending...',
    resetBtn: 'Change Password',
    resetting: 'Changing...',
    backToLogin: '← Back to sign in',
    errFillEmail: '❌ Please enter your email',
    errFill: '❌ Please fill in all fields',
    errMatch: '❌ Passwords do not match',
    errEmailSend: '⚠️ Code generated but the email could not be sent — contact the admin',
    successReset: '✅ Password changed successfully, sign in with your new password',
    emailSubject: 'Password reset code — Borsa 2026',
    emailBody: (name: string, code: string) => `
      <div dir="ltr" style="font-family: Arial; padding: 20px; background: #0a0a0a; color: #fff;">
        <h2 style="color: #f97316;">Hi ${name}!</h2>
        <p>We received a request to reset your password. Enter the following code to change it:</p>
        <h1 style="color: #f97316; font-size: 36px; letter-spacing: 8px; text-align: center; padding: 20px; background: #1a1a1a; border-radius: 8px;">${code}</h1>
        <p style="color: #999;">Valid for 15 minutes. If you didn't request this, ignore this email.</p>
      </div>
    `,
  },
};

function ForgotPasswordForm() {
  const { lang } = useLanguage();
  const t = L[lang];
  const searchParams = useSearchParams();
  // الموقع فيه نظامين منفصلين لتسجيل الدخول: حسابات الزوار العامة (site_users عبر
  // /api/site-auth) وحسابات المتابعين (followers عبر /api/followers) — كل واحد
  // له جدول وAPI مختلف، فمحتاجين نفرّق بينهم هنا
  const isFollower = searchParams.get('for') === 'follower';
  const loginHref = isFollower ? '/login' : '/signin';

  const [step, setStep] = useState<'email' | 'reset'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSendCode() {
    if (!email.trim()) {
      setMessage(t.errFillEmail);
      return;
    }
    setMessage('');
    setLoading(true);

    const res = isFollower
      ? await fetch('/api/followers', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'forgot_password', email }),
        })
      : await fetch('/api/site-auth', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'forgot_password', email }),
        });
    const data = await res.json();

    if (!data.success) {
      setLoading(false);
      setMessage(`❌ ${data.error}`);
      return;
    }

    const emailRes = await fetch('/api/send-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        to: data.email,
        subject: t.emailSubject,
        html: t.emailBody(data.name, data.code),
      }),
    });
    setLoading(false);

    if (!emailRes.ok) {
      setMessage(t.errEmailSend);
      return;
    }
    setStep('reset');
  }

  async function handleResetPassword() {
    if (!code.trim() || !newPassword || !confirmPassword) {
      setMessage(t.errFill);
      return;
    }
    if (newPassword !== confirmPassword) {
      setMessage(t.errMatch);
      return;
    }
    setMessage('');
    setLoading(true);

    const res = isFollower
      ? await fetch('/api/followers', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'reset_password', email, code, newPassword }),
        })
      : await fetch('/api/site-auth', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'reset_password', email, code, newPassword }),
        });
    const data = await res.json();
    setLoading(false);

    if (data.success) {
      setDone(true);
      setMessage(t.successReset);
    } else {
      setMessage(`❌ ${data.error}`);
    }
  }

  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-8 max-w-md w-full">
      <div className="text-center mb-6">
        <h1 className="text-[var(--accent-text)] font-bold text-2xl mb-1">{t.title}</h1>
        <p className="text-[var(--text-secondary)] text-sm">
          {step === 'email' ? t.subtitleEmail : t.subtitleCode}
        </p>
      </div>

      {message && (
        <div className={`p-3 rounded-lg mb-4 text-sm ${message.startsWith('✅') ? 'bg-green-900 text-green-400' : 'bg-red-900 text-red-400'}`}>
          {message}
        </div>
      )}

      {!done && (
        <div className="space-y-4">
          {step === 'email' ? (
            <>
              <div>
                <label className="text-[var(--text-secondary)] text-xs mb-1 block">{t.email}</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSendCode()}
                  className="bg-[var(--surface-2)] text-[var(--text-primary)] border border-[var(--border-strong)] rounded px-3 py-2 w-full text-sm"
                  placeholder={t.emailPh}
                />
              </div>
              <button
                onClick={handleSendCode}
                disabled={loading}
                className="w-full bg-orange-500 text-black py-3 rounded-lg font-bold text-sm hover:bg-orange-600 transition disabled:opacity-50"
              >
                {loading ? t.sending : t.sendCode}
              </button>
            </>
          ) : (
            <>
              <div>
                <label className="text-[var(--text-secondary)] text-xs mb-1 block">{t.code}</label>
                <input
                  value={code}
                  onChange={e => setCode(e.target.value)}
                  className="bg-[var(--surface-2)] text-[var(--text-primary)] border border-[var(--border-strong)] rounded px-3 py-2 w-full text-sm"
                  placeholder={t.codePh}
                  dir="ltr"
                />
              </div>
              <div>
                <label className="text-[var(--text-secondary)] text-xs mb-1 block">{t.newPassword}</label>
                <PasswordInput
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  className="bg-[var(--surface-2)] text-[var(--text-primary)] border border-[var(--border-strong)] rounded px-3 py-2 w-full text-sm"
                  placeholder={t.newPasswordPh}
                />
              </div>
              <div>
                <label className="text-[var(--text-secondary)] text-xs mb-1 block">{t.confirmPassword}</label>
                <PasswordInput
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleResetPassword()}
                  className="bg-[var(--surface-2)] text-[var(--text-primary)] border border-[var(--border-strong)] rounded px-3 py-2 w-full text-sm"
                  placeholder={t.confirmPasswordPh}
                />
              </div>
              <button
                onClick={handleResetPassword}
                disabled={loading}
                className="w-full bg-orange-500 text-black py-3 rounded-lg font-bold text-sm hover:bg-orange-600 transition disabled:opacity-50"
              >
                {loading ? t.resetting : t.resetBtn}
              </button>
            </>
          )}
        </div>
      )}

      <a href={loginHref} className="block text-center text-[var(--text-secondary)] text-sm hover:text-[var(--accent-text)] transition mt-5">
        {t.backToLogin}
      </a>
    </div>
  );
}

export default function ForgotPasswordPage() {
  return (
    <main className="min-h-screen bg-[var(--bg-page)] flex items-center justify-center p-4">
      <Suspense fallback={null}>
        <ForgotPasswordForm />
      </Suspense>
    </main>
  );
}
