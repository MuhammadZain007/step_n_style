import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../context/ChatContext';

export const Header: React.FC = () => {
  const { cartCount, itemAdded } = useCart();
  const { user, logout } = useAuth();
  const { toggleChat, unreadAdminMessages } = useChat();

  const linkClasses = "text-gray-300 hover:text-brand-accent transition-colors duration-200";
  const activeLinkClasses = "text-brand-accent font-semibold";
  const logoBase64 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAASIAAABaCAMAAAAbXy44AAAABlBMVEUAAAD///+l2Z/dAAAA/klEQVR42u3UsQ2DQBADwTz/p3uB0hRCLyH5Ay3g5f4EAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADO4/l+t1u9YpXb7Uaz1i612001m5W5XJbO50NLns/n0Ww2x3I5rNb71Gq9z+fz4/F4vV4vLy+/v78/Pz9/f3//fHw8Pj4+n58Pz+fzm5ubw8PDr6+v6/U6j8fD5/PDarX4fD65XO50OjqdjqZTK5VKmUxmV1eX1WrF6/XG4/Fyudzg4GB/f39+fn58fDw+Pj6fz4/P54vFwmg0yGazWCz2UvL9/f3y8nK9Xq/X63K5nE6n0+lks1kqlfL7/eFwWCoVj8cTj8ecTidsNnM4HDabDY/HE4/H4XA4HA5/NzcXCAQMDAw8PDx8fHysVqvVajWbzVKpFAqF4XA4GAx+fn42m61SqZRKpclkMpvN1mq1Wq3W7/eHw2G3291utzwej8fj8Xg8Ho/H4/F4vF6v1+v1er3e7/f7/f7/AwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD43fgB8FhJ31EGDnAAAAAASUVORK5CYII=";


  return (
    <header className="bg-brand-primary/80 backdrop-blur-sm sticky top-0 z-50 shadow-lg border-b border-gray-800">
      <nav className="container mx-auto px-6 py-2 flex justify-between items-center">
        <Link to="/">
          <img src={logoBase64} alt="Step N Style Logo" className="h-10" />
        </Link>
        <div className="hidden md:flex items-center space-x-8">
          <NavLink to="/" className={({ isActive }) => `${linkClasses} ${isActive ? activeLinkClasses : ''}`} end>Home</NavLink>
          <NavLink to="/products" className={({ isActive }) => `${linkClasses} ${isActive ? activeLinkClasses : ''}`}>Products</NavLink>
        </div>
        <div className="flex items-center space-x-6">
          {user ? (
            <>
              {user.role === 'customer' && (
                 <button onClick={() => toggleChat(true)} className={`${linkClasses} relative`}>
                    Support Chat
                    {unreadAdminMessages > 0 && (
                        <span className="absolute -top-1 -right-2 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                            {unreadAdminMessages}
                        </span>
                    )}
                 </button>
              )}
              {user.role === 'admin' && (
                <Link to="/admin" className={linkClasses}>Admin</Link>
              )}
              <button onClick={logout} className={`${linkClasses} flex items-center`} title="Logout">
                <i data-lucide="log-out" className="w-5 h-5"></i>
              </button>
            </>
          ) : (
            <Link to="/login" className={`${linkClasses} flex items-center`}>
              <i data-lucide="log-in" className="w-5 h-5 mr-1"></i> Login
            </Link>
          )}
          <Link to="/cart" className="relative text-gray-300 hover:text-brand-accent transition-colors duration-200">
            <i data-lucide="shopping-cart" className="w-6 h-6"></i>
            {cartCount > 0 && (
              <span className={`absolute -top-2 -right-2 bg-brand-accent text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center ${itemAdded ? 'animate-pop' : ''}`}>
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </nav>
    </header>
  );
};