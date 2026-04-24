'use client';

import React from 'react';
import Link from 'next/link';
import { translations } from '@/lib/i18n';

export default function Hero() {
  const t = translations.ar;
  return (
    <section className="hero">

      <div className="hero-inner">
        <div className="hero-badge">
          <span className="hero-badge-dot" />
          {t.hero_badge}
        </div>

        <h1>
          {t.hero_title}<br />
          <span className="highlight">{t.hero_highlight}</span>
        </h1>

        <p>
          {t.hero_subtitle}<br />
          {t.hero_desc}
        </p>

        <div className="hero-actions">
          <Link href="/employees" className="btn-primary-neon">
            {t.btn_rate}
          </Link>
          <Link href="/login" className="btn-secondary-neon">
            {t.btn_manager}
          </Link>
        </div>
      </div>
    </section>
  );
}
