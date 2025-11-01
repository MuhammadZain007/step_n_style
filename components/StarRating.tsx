import React from 'react';

interface StarRatingProps {
  rating: number;
  totalStars?: number;
  size?: 'sm' | 'md' | 'lg';
}

export const StarRating: React.FC<StarRatingProps> = ({ rating, totalStars = 5, size = 'md' }) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  };

  return (
    <div className="flex items-center">
      {[...Array(totalStars)].map((_, index) => {
        const starValue = index + 1;
        return (
          <i
            key={index}
            data-lucide="star"
            className={`${sizeClasses[size]} ${
              starValue <= rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
            }`}
          ></i>
        );
      })}
    </div>
  );
};