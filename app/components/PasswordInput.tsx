'use client';

import { useState } from 'react';

// حقل كلمة سر بزرار عين لإظهار/إخفاء المكتوب — نفس شكل حقول كلمة السر
// العادية في الموقع، بس بتستقبل نفس الـ className الموجود فعلاً وتفرض
// padding-left كافي للأيقونة بـ important (!) عشان تضمن إنها متغطيش
// الكتابة أياً كان ترتيب الكلاسات اللي جاية من المستدعي
export default function PasswordInput({
  value,
  onChange,
  onKeyDown,
  placeholder,
  className = '',
  id,
}: {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  placeholder?: string;
  className?: string;
  id?: string;
}) {
  const [show, setShow] = useState(false);

  return (
    <div className="relative">
      <input
        id={id}
        type={show ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        className={`${className} pl-9!`}
      />
      <button
        type="button"
        onClick={() => setShow(s => !s)}
        tabIndex={-1}
        aria-label={show ? 'إخفاء كلمة السر' : 'إظهار كلمة السر'}
        className="absolute left-2 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition text-sm"
      >
        {show ? '🙈' : '👁️'}
      </button>
    </div>
  );
}
