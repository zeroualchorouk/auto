'use client';

import React, { useState } from 'react';
import StarRating from './StarRating';
import { Employee } from '@/lib/types';
import { useAuth } from '@/lib/auth';
import { createFirestoreReview } from '@/lib/firestore';
import { translations } from '@/lib/i18n';

interface ReviewFormProps {
  employee: Employee;
  onSubmit?: (rating: number, comment: string) => void;
  onCancel: () => void;
}

export default function ReviewForm({ employee, onSubmit, onCancel }: ReviewFormProps) {
  const t = translations.ar;
  const { user } = useAuth();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const ratingLabels: Record<number, string> = {
    1: 'غير راضٍ تماماً',
    2: 'غير راضٍ',
    3: 'مقبول',
    4: 'راضي',
    5: 'راضي جداً',
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0 || !user) return;

    setIsSubmitting(true);
    setError('');
    
    try {
      await createFirestoreReview({
        employeeId: employee.id,
        employeeName: employee.name,
        receptionRating: rating,
        behaviorRating: rating, // Defaulting to same as reception for this form
        carExplanation: true,
        transparency: true,
        serviceSpeed: true,
        likedMost: comment.trim() || '',
        improvement: '',
        firstName: user.name || '',
        lastName: '',
        carPurchased: '',
      });

      if (onSubmit) onSubmit(rating, comment);
      setSubmitted(true);
    } catch (err) {
      console.error('Error submitting review:', err);
      setError('حدث خطأ أثناء إرسال تقييمك. يرجى المحاولة مرة أخرى.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="review-form animate-fade-in" style={{ textAlign: 'center' }}>
        <div className="success-checkmark">✓</div>
        <h2>{t.review_success}</h2>
        <p style={{ color: 'var(--grey-500)', marginBottom: 24, marginTop: 8 }}>
          تم تسجيل تقييمك لـ <strong>{employee.name}</strong> بنجاح في قاعدة بياناتنا.
        </p>
        <button onClick={onCancel} className="btn-primary-neon">
          {t.back}
        </button>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="review-form animate-fade-in" style={{ textAlign: 'center' }}>
        <h2>الارتباط مطلوب</h2>
        <p style={{ color: 'var(--grey-500)', marginBottom: 24, marginTop: 8 }}>
          يجب أن تكون مسجلاً كزبون لترك تقييم لخدماتنا.
        </p>
        <a href="/login" className="btn-primary-neon cursor-pointer">
          {t.login}
        </a>
      </div>
    );
  }

  return (
    <form className="review-form animate-fade-in" onSubmit={handleSubmit} style={{ textAlign: 'right' }}>
      <h2>{t.review_title} {employee.name}</h2>
      <p className="review-form-subtitle">{employee.role} · {employee.department}</p>

      {error && (
        <div className="login-error" style={{ marginBottom: 20 }}>
          {error}
        </div>
      )}

      <div className="form-group" style={{ textAlign: 'right' }}>
        <label className="form-label">{t.rating_label}</label>
        <div className="form-rating" style={{ flexDirection: 'row-reverse', justifyContent: 'flex-end' }}>
          <StarRating
            rating={rating}
            interactive
            onChange={setRating}
            size="lg"
          />
          {rating > 0 && (
            <span className="form-rating-label" style={{ marginRight: 12, marginLeft: 0 }}>
              {ratingLabels[rating]}
            </span>
          )}
        </div>
      </div>

      <div className="form-group" style={{ textAlign: 'right' }}>
        <label className="form-label" htmlFor="review-comment">
          {t.comment_label}
        </label>
        <textarea
          id="review-comment"
          className="form-textarea"
          placeholder={t.comment_placeholder}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={500}
        />
        <div style={{ textAlign: 'left', fontSize: 12, color: 'var(--grey-500)', marginTop: 4 }}>
          {comment.length}/500
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12 }}>
        <button 
          type="button" 
          className="btn-secondary-neon" 
          onClick={onCancel}
          style={{ flex: 1 }}
          disabled={isSubmitting}
        >
          {t.cancel}
        </button>
        <button 
          type="submit" 
          className="btn-primary-neon" 
          disabled={rating === 0 || isSubmitting}
          style={{ flex: 2 }}
        >
          {isSubmitting ? 'جاري الإرسال...' : t.submit_review}
        </button>
      </div>
    </form>
  );
}
