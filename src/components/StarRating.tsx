'use client';

import React from 'react';

interface StarRatingProps {
  rating: number;
  maxStars?: number;
  interactive?: boolean;
  onChange?: (rating: number) => void;
  size?: 'sm' | 'md' | 'lg';
  showValue?: boolean;
}

export default function StarRating({
  rating,
  maxStars = 5,
  interactive = false,
  onChange,
  size = 'md',
  showValue = false,
}: StarRatingProps) {
  const [hoverRating, setHoverRating] = React.useState(0);

  const sizeMap = { sm: 16, md: 20, lg: 32 };
  const fontSize = sizeMap[size];

  const handleClick = (star: number) => {
    if (interactive && onChange) {
      onChange(star);
    }
  };

  return (
    <div className="stars" style={{ fontSize }}>
      {Array.from({ length: maxStars }, (_, i) => {
        const starNum = i + 1;
        const filled = interactive
          ? starNum <= (hoverRating || rating)
          : starNum <= Math.round(rating);

        return (
          <span
            key={i}
            className={`star ${filled ? 'filled' : ''} ${!interactive ? 'star-display' : ''}`}
            onClick={() => handleClick(starNum)}
            onMouseEnter={() => interactive && setHoverRating(starNum)}
            onMouseLeave={() => interactive && setHoverRating(0)}
            role={interactive ? 'button' : 'presentation'}
            aria-label={interactive ? `${starNum} étoile${starNum > 1 ? 's' : ''}` : undefined}
          >
            ★
          </span>
        );
      })}
      {showValue && (
        <span className="rating-value">{rating.toFixed(1)}</span>
      )}
    </div>
  );
}
