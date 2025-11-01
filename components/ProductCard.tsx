import React from 'react';
// FIX: Added .ts extension to fix module resolution issue.
import type { Product } from '../types.ts';
import { Link } from 'react-router-dom';
import { StarRating } from './StarRating';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const averageRating = product.reviews && product.reviews.length > 0
    ? product.reviews.reduce((acc, review) => acc + review.rating, 0) / product.reviews.length
    : 0;

  return (
    <div className="group relative border border-gray-800 rounded-lg overflow-hidden bg-gray-900 hover:shadow-xl hover:shadow-brand-accent/10 transition-all duration-300 transform hover:-translate-y-1">
      <Link to={`/product/${product.id}`} className="block">
        <div className="aspect-w-1 aspect-h-1 w-full bg-gray-800">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover object-center group-hover:opacity-80 transition-opacity duration-300"
          />
        </div>
        <div className="p-4">
          <h3 className="text-sm font-medium text-brand-secondary">{product.name}</h3>
          <div className="flex items-center mt-2 h-5">
            {averageRating > 0 && (
              <>
                <StarRating rating={averageRating} size="sm" />
                <span className="text-xs text-gray-400 ml-2">({product.reviews?.length})</span>
              </>
            )}
          </div>
          <p className="mt-1 text-lg font-semibold text-brand-accent">${product.price.toFixed(2)}</p>
        </div>
      </Link>
      <div className="absolute bottom-0 left-0 right-0 p-4 bg-black bg-opacity-70 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex justify-center items-center">
        <span className="font-semibold">View Details</span>
      </div>
    </div>
  );
};