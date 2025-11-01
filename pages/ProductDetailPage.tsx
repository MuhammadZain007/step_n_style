import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
// FIX: Added .ts extension to fix module resolution issue.
import type { Product } from '../types.ts';
import AnimatedPage from '../components/AnimatedPage';
import { StarRating } from '../components/StarRating';
import { ProductCard } from '../components/ProductCard';

const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { products, addReview } = useApp();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [product, setProduct] = useState<Product | null>(null);
  const [selectedSize, setSelectedSize] = useState<number | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState('');

  // Review state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    const foundProduct = products.find(p => p.id === id);
    setProduct(foundProduct || null);
    if (foundProduct) {
      setSelectedSize(null);
      setQuantity(1);
      setError('');
    }
    window.scrollTo(0, 0);
  }, [id, products]);

  const handleAddToCart = () => {
    if (!product) return;
    if (selectedSize === null) {
      setError('Please select a size.');
      return;
    }
    if (quantity > product.stock) {
        setError('Not enough items in stock.');
        return;
    }
    setError('');
    if(addToCart(product, selectedSize, quantity)) {
        // Optionally show a success message
    } else {
        setError('Failed to add item to cart. Not enough stock.');
    }
  };
  
  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!product || !user) return;
    if(reviewComment.trim().length < 10) {
        setReviewError("Review must be at least 10 characters long.");
        return;
    }
    setReviewError('');
    addReview(product.id, {
        author: user.email.split('@')[0], // Simple username
        rating: reviewRating,
        comment: reviewComment,
    });
    setReviewComment('');
    setReviewRating(5);
  };
  
  const averageRating = product?.reviews && product.reviews.length > 0
    ? product.reviews.reduce((acc, review) => acc + review.rating, 0) / product.reviews.length
    : 0;
    
  const relatedProducts = product 
    ? products.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4)
    : [];

  const stockStatus = () => {
    if (!product) return null;
    if (product.stock === 0) return <span className="text-red-500 font-semibold">Out of Stock</span>;
    if (product.stock <= 10) return <span className="text-yellow-500 font-semibold">Low Stock ({product.stock} left!)</span>;
    return <span className="text-green-500 font-semibold">In Stock</span>;
  };

  if (!product) {
    return (
        <AnimatedPage>
            <div className="container mx-auto px-6 py-20 text-center">
                <h1 className="text-3xl font-bold">Product not found</h1>
                <button onClick={() => navigate('/products')} className="mt-4 bg-brand-accent text-white font-bold py-2 px-6 rounded-lg">
                    Back to Shop
                </button>
            </div>
        </AnimatedPage>
    );
  }

  return (
    <AnimatedPage>
      <div className="container mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          <div><img src={product.imageUrl} alt={product.name} className="w-full h-auto object-cover rounded-lg shadow-lg" /></div>
          <div>
            <h1 className="text-4xl font-extrabold text-brand-secondary tracking-tight">{product.name}</h1>
            <div className="flex items-center mt-4 space-x-4">
               {averageRating > 0 && (
                  <div className="flex items-center">
                    <StarRating rating={averageRating} size="md" />
                    <span className="text-gray-400 ml-3">({product.reviews?.length} reviews)</span>
                  </div>
                )}
                <div className="text-sm">{stockStatus()}</div>
            </div>
            <p className="mt-4 text-3xl font-bold text-brand-accent">${product.price.toFixed(2)}</p>
            <p className="mt-6 text-gray-300 leading-relaxed">{product.description}</p>
            
            <div className="mt-8">
                <h3 className="text-lg font-semibold mb-2 text-brand-secondary">Select Size</h3>
                <div className="flex flex-wrap gap-2">{product.sizes.map(size => (<button key={size} onClick={() => setSelectedSize(size)} className={`w-12 h-12 border rounded-md flex items-center justify-center font-semibold transition-colors ${selectedSize === size ? 'bg-brand-accent text-white border-brand-accent' : 'bg-gray-800 text-white border-gray-700 hover:bg-gray-700'}`}>{size}</button>))}</div>
            </div>

             <div className="mt-8 flex items-center gap-4">
                <div className="flex items-center border border-gray-700 rounded-md bg-gray-800">
                    <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="px-4 py-2 text-lg font-semibold disabled:text-gray-500" disabled={product.stock === 0}>-</button>
                    <span className="px-4 py-2 text-lg">{product.stock > 0 ? quantity : 0}</span>
                    <button onClick={() => setQuantity(q => Math.min(q + 1, product.stock))} className="px-4 py-2 text-lg font-semibold disabled:text-gray-500" disabled={product.stock === 0}>+</button>
                </div>
                <button onClick={handleAddToCart} disabled={product.stock === 0} className="flex-1 bg-brand-accent hover:bg-brand-accent-dark text-white font-bold py-4 px-8 rounded-lg text-lg transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed">
                    {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                </button>
             </div>
             {error && <p className="text-red-500 mt-4 text-sm">{error}</p>}
          </div>
        </div>

        <div className="mt-20 grid grid-cols-1 md:grid-cols-2 gap-12">
            <div>
                <h2 className="text-3xl font-bold text-brand-secondary mb-6 border-b border-gray-700 pb-2">Reviews</h2>
                <div className="space-y-6 max-h-96 overflow-y-auto pr-4">{product.reviews && product.reviews.length > 0 ? (product.reviews.map(review => (<div key={review.id} className="border-b border-gray-800 pb-4"><div className="flex items-center mb-2"><StarRating rating={review.rating} size="sm" /><p className="ml-4 font-bold">{review.author}</p></div><p className="text-gray-400">{review.comment}</p><p className="text-xs text-gray-500 mt-1">{new Date(review.date).toLocaleDateString()}</p></div>))) : (<p className="text-gray-400">No reviews yet.</p>)}</div>
            </div>
             <div>
                <h2 className="text-3xl font-bold text-brand-secondary mb-6 border-b border-gray-700 pb-2">Leave a Review</h2>
                {user ? (
                    <form onSubmit={handleReviewSubmit} className="bg-gray-900 p-6 rounded-lg shadow-md">
                        <div className="mb-4">
                            <label className="block font-semibold mb-2">Your Rating</label>
                            <div className="flex space-x-1">{[1, 2, 3, 4, 5].map(star => (<button type="button" key={star} onClick={() => setReviewRating(star)}><i data-lucide="star" className={`w-6 h-6 ${reviewRating >= star ? 'text-brand-accent fill-current' : 'text-gray-600'}`}></i></button>))}</div>
                        </div>
                        <div className="mb-4">
                            <label htmlFor="comment" className="block font-semibold mb-2">Your Comment</label>
                            <textarea id="comment" value={reviewComment} onChange={e => setReviewComment(e.target.value)} rows={4} className="w-full p-2 border border-gray-700 rounded-md bg-gray-800 text-white" placeholder="Share your thoughts..."></textarea>
                        </div>
                        {reviewError && <p className="text-red-500 text-sm mb-4">{reviewError}</p>}
                        <button type="submit" className="bg-brand-accent text-white font-bold py-2 px-6 rounded-lg hover:bg-brand-accent-dark">Submit Review</button>
                    </form>
                ) : (
                    <p className="text-gray-400">You must be <Link to="/login" className="text-brand-accent underline">logged in</Link> to leave a review.</p>
                )}
            </div>
        </div>

        {relatedProducts.length > 0 && (<div className="mt-20"><h2 className="text-3xl font-bold text-center text-brand-secondary mb-10">You Might Also Like</h2><div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">{relatedProducts.map(related => (<ProductCard key={related.id} product={related} />))}</div></div>)}
      </div>
    </AnimatedPage>
  );
};

export default ProductDetailPage;