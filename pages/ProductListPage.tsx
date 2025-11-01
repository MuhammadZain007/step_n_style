import React from 'react';
import { ProductCard } from '../components/ProductCard';
import { useApp } from '../context/AppContext';
import AnimatedPage from '../components/AnimatedPage';

const ProductListPage: React.FC = () => {
  const { products } = useApp();

  return (
    <AnimatedPage>
      <div className="bg-gray-900">
        <div className="container mx-auto px-6 py-12">
          <h1 className="text-4xl font-extrabold text-center text-brand-secondary tracking-tight">Our Collection</h1>
          <p className="mt-2 text-lg text-center text-gray-400">Discover footwear that defines you.</p>
        </div>
      </div>
      <div className="container mx-auto px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {products.map((product, index) => (
             <div key={product.id} className="animate-fadeIn" style={{ animationDelay: `${index * 100}ms` }}>
                <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </AnimatedPage>
  );
};

export default ProductListPage;