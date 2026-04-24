'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getFirestoreEmployee, getFirestoreReviews } from '@/lib/firestore';
import { Employee, Review } from '@/lib/types';
import StarRating from '@/components/StarRating';
import ReviewForm from '@/components/ReviewForm';
import Link from 'next/link';
import { translations } from '@/lib/i18n';

export default function EmployeePage() {
  const t = translations.ar;
  const params = useParams();
  const router = useRouter();
  const [showReviewForm, setShowReviewForm] = useState(false);
  
  const deptMap: {[key: string]: string} = {
    'Mécanique': 'ميكانيك',
    'Électricité': 'كهرباء',
    'Carrosserie': 'هيكل',
    'Diagnostic': 'تشخيص',
    'Direction': 'إدارة',
    'Ventes': 'مبيعات',
    'Accueil': 'استقبال',
    'Financement': 'تمويل'
  };
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [empReviews, setEmpReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  
  const idValue = params?.id;
  const id = Array.isArray(idValue) ? idValue[0] : idValue;
  
  useEffect(() => {
    if (id) {
      const fetchData = async () => {
        try {
          const [empData, revData] = await Promise.all([
            getFirestoreEmployee(id),
            getFirestoreReviews(id)
          ]);
          setEmployee(empData);
          setEmpReviews(revData);
        } catch (error) {
          console.error('Error fetching employee data:', error);
        } finally {
          setLoading(false);
        }
      };
      fetchData();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="section" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <div className="spinner" />
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="section" style={{ textAlign: 'center', paddingTop: 120 }}>
        <h1 className="section-title">الموظف غير موجود</h1>
        <p className="section-desc">الموظف الذي تبحث عنه غير موجود أو غادر الشركة.</p>
        <Link href="/employees" className="btn-primary-neon" style={{ marginTop: 24, display: 'inline-flex' }}>
          {t.back}
        </Link>
      </div>
    );
  }

  const avgRating = empReviews.length > 0
    ? empReviews.reduce((s, r) => s + (r.receptionRating + r.behaviorRating) / 2, 0) / empReviews.length
    : 0;

  const initials = employee.name.split(' ').map(n => n[0]).join('');

  return (
    <div className="section">
      <Link href="/employees" className="nav-link" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 24, paddingRight: 0 }}>
        → {t.employees}
      </Link>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: 48, alignItems: 'start' }}>
        <div className="animate-fade-in">
          <div style={{ background: 'var(--grey-100)', borderRadius: 'var(--radius-lg)', padding: 40, border: '1px solid var(--glass-border)', boxShadow: 'var(--shadow-md)', marginBottom: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginBottom: 32 }}>
              <div className="employee-avatar" style={{ width: 80, height: 80, fontSize: 32 }}>{initials}</div>
              <div>
                <h1 style={{ fontSize: 28, fontWeight: 800, color: 'white', marginBottom: 4 }}>{employee.name}</h1>
                <p style={{ color: 'var(--grey-500)', fontSize: 16 }}>{employee.role} · <span className="employee-dept-badge">{deptMap[employee.department] || employee.department}</span></p>
              </div>
            </div>

            <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)', gap: 16, marginBottom: 32 }}>
              <div style={{ background: 'rgba(255,255,255,0.05)', padding: 20, borderRadius: 'var(--radius-md)', textAlign: 'center', border: '1px solid var(--glass-border)' }}>
                <div style={{ fontSize: 32, fontWeight: 800, color: 'var(--primary-500)' }}>{avgRating.toFixed(1)}</div>
                <div style={{ fontSize: 12, color: 'var(--grey-500)', textTransform: 'uppercase', fontWeight: 600, letterSpacing: 0.5 }}>{t.avg_rating}</div>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.05)', padding: 20, borderRadius: 'var(--radius-md)', textAlign: 'center', border: '1px solid var(--glass-border)' }}>
                <div style={{ fontSize: 32, fontWeight: 800, color: 'white' }}>{empReviews.length}</div>
                <div style={{ fontSize: 12, color: 'var(--grey-500)', textTransform: 'uppercase', fontWeight: 600, letterSpacing: 0.5 }}>{t.reviews_count}</div>
              </div>
            </div>

            <StarRating rating={avgRating} size="lg" showValue />
            
            <button 
              className="btn-primary-neon" 
              style={{ marginTop: 32, width: '100%' }}
              onClick={() => setShowReviewForm(true)}
            >
              {t.leave_review}
            </button>
          </div>

          <div className="chart-container" style={{ background: 'var(--grey-100)', border: '1px solid var(--glass-border)', padding: '24px', borderRadius: '20px' }}>
            <h3 className="chart-title" style={{ color: 'white', marginBottom: '20px' }}>{t.employee_details}</h3>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              <li style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--glass-border)' }}>
                <span style={{ color: 'var(--grey-500)' }}>{t.department}</span>
                <span style={{ fontWeight: 600, color: 'white' }}>{deptMap[employee.department] || employee.department}</span>
              </li>
              <li style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--glass-border)' }}>
                <span style={{ color: 'var(--grey-500)' }}>{t.status}</span>
                <span style={{ color: 'var(--primary-500)', fontWeight: 600 }}>{t.active}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="animate-fade-in" style={{ animationDelay: '0.1s' }}>
          {showReviewForm ? (
            <ReviewForm 
              employee={employee} 
              onCancel={() => setShowReviewForm(false)}
              onSubmit={(rating, comment) => {
                // Refresh reviews locally for instant feedback
                const newRev: Review = {
                  id: 'temp-' + Date.now(),
                  employeeId: employee.id,
                  employeeName: employee.name,
                  firstName: '',
                  lastName: '',
                  carPurchased: '',
                  receptionRating: rating,
                  behaviorRating: rating,
                  carExplanation: true,
                  transparency: true,
                  serviceSpeed: true,
                  likedMost: comment,
                  improvement: '',
                  createdAt: new Date().toISOString()
                };
                setEmpReviews([newRev, ...empReviews]);
              }}
            />
          ) : (
            <>
              <h2 className="section-title" style={{ fontSize: 24, marginBottom: 24, textAlign: 'right' }}>{t.last_reviews}</h2>
              {empReviews.length > 0 ? (
                <div className="review-list">
                  {empReviews.map(review => (
                    <div key={review.id} className="review-item" style={{ textAlign: 'right' }}>
                      <div className="review-item-header">
                        <div style={{ textAlign: 'right' }}>
                          <div className="review-client">{review.firstName}</div>
                          <StarRating rating={(review.receptionRating + review.behaviorRating) / 2} size="sm" />
                        </div>
                        <div className="review-date">
                          {new Date(review.createdAt).toLocaleDateString('ar-DZ')}
                        </div>
                      </div>
                      {review.likedMost && (
                        <div className="review-comment">
                          &ldquo;{review.likedMost}&rdquo;
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ background: 'var(--grey-100)', borderRadius: 'var(--radius-lg)', padding: 40, textAlign: 'center', border: '1px dashed var(--glass-border)' }}>
                  <p style={{ color: 'var(--grey-500)' }}>{t.no_reviews_yet}</p>
                  <button 
                    className="btn-secondary-neon" 
                    style={{ marginTop: 16 }}
                    onClick={() => setShowReviewForm(true)}
                  >
                    {t.btn_rate}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
