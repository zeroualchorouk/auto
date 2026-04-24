'use client';

import React from 'react';
import Link from 'next/link';
import StarRating from './StarRating';
import { Employee, Review } from '@/lib/types';
import { translations } from '@/lib/i18n';

interface EmployeeCardProps {
  employee: Employee;
  reviews: Review[];
}

export default function EmployeeCard({ employee, reviews }: EmployeeCardProps) {
  const t = translations.ar;
  const empReviews = reviews.filter(r => r.employeeName === employee.name);
  const avgRating = empReviews.length > 0
    ? empReviews.reduce((s, r) => s + r.receptionRating, 0) / empReviews.length
    : 0;

  const initials = employee.name.split(' ').map(n => n[0]).join('');

  const deptMap: { [key: string]: string } = {
    'Mécanique': 'ميكانيك',
    'Électricité': 'كهرباء',
    'Carrosserie': 'هيكل',
    'Diagnostic': 'تشخيص',
    'Direction': 'إدارة',
    'Ventes': 'مبيعات',
    'Accueil': 'استقبال',
    'Financement': 'تمويل'
  };

  return (
    <Link href={`/employees/${employee.id}`} style={{ textDecoration: 'none' }}>
      <div className="employee-card animate-fade-in group">
        <div className="employee-card-header">
          <div className="employee-avatar group-hover:scale-110 transition-transform duration-300">
            {initials}
          </div>
          <div className="employee-info">
            <h3 className="group-hover:text-primary-400 transition-colors">{employee.name}</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 4 }}>
              <span style={{ fontSize: '14px', color: 'rgba(255,255,255,0.6)' }}>{employee.role}</span>
              <span className="employee-dept-badge">{deptMap[employee.department] || employee.department}</span>
            </div>
          </div>
        </div>

        <div className="employee-stats">
          <div className="employee-stat">
            <div className="employee-stat-value" style={{ color: 'var(--primary-400)' }}>
              {avgRating > 0 ? avgRating.toFixed(1) : '—'}
            </div>
            <div className="employee-stat-label">{t.avg_rating}</div>
          </div>
          <div className="employee-stat">
            <div className="employee-stat-value">{empReviews.length}</div>
            <div className="employee-stat-label">{t.reviews_count}</div>
          </div>
          <div className="employee-stat" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <StarRating rating={avgRating} size="sm" />
            <div className="employee-stat-label" style={{ marginTop: 4 }}>{t.rating}</div>
          </div>
        </div>

        {/* Subtle decorative glow */}
        <div style={{
          position: 'absolute',
          bottom: '-20px',
          right: '-20px',
          width: '100px',
          height: '100px',
          background: 'var(--primary-500)',
          filter: 'blur(60px)',
          opacity: 0.05,
          pointerEvents: 'none'
        }} />
      </div>
    </Link>
  );
}
