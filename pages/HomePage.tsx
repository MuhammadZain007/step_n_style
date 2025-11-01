import React from 'react';
import { ProductCard } from '../components/ProductCard';
import { useApp } from '../context/AppContext';
import AnimatedPage from '../components/AnimatedPage';
import { Link } from 'react-router-dom';

const HomePage: React.FC = () => {
  const { products } = useApp();
  const featuredProducts = products.slice(0, 4);

  return (
    <AnimatedPage>
      <div className="relative h-[60vh] md:h-[70vh] bg-cover bg-center text-white flex items-center justify-center" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1515955656352-a1fa3ffcdda9?w=1600&auto=format&fit=crop')` }}>
        <div className="absolute inset-0 bg-black opacity-50"></div>
        <div className="relative z-10 text-center p-4 animate-fadeIn" style={{ animationDelay: '0.2s' }}>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-4 drop-shadow-lg">Find Your Perfect Pair</h1>
          <p className="text-lg md:text-xl max-w-2xl mx-auto mb-8 drop-shadow-md">Step up your game with our latest collection of premium footwear. Style, comfort, and durability in every step.</p>
          <Link to="/products" className="bg-brand-accent hover:bg-brand-accent-dark text-white font-bold py-3 px-8 rounded-full text-lg transition-all duration-300 transform hover:scale-105 shadow-lg">
            Shop Now
          </Link>
        </div>
      </div>

      <div className="container mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center text-brand-secondary mb-10">Featured Collection</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {featuredProducts.map((product, index) => (
            <div key={product.id} className="animate-fadeIn" style={{ animationDelay: `${index * 100 + 400}ms` }}>
                <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </AnimatedPage>
  );
};

export default HomePage;