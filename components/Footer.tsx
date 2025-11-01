import React from 'react';
import { useApp } from '../context/AppContext';

export const Footer: React.FC = () => {
  const { siteSettings } = useApp();

  const createWhatsAppLink = (phone: string) => {
    const cleaned = phone.replace(/\D/g, '');
    return `https://wa.me/${cleaned}`;
  }

  return (
    <footer className="bg-brand-primary border-t border-gray-800 mt-auto">
      <div className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
            <div>
                <h3 className="text-xl font-bold text-brand-secondary">StepNStyle</h3>
                <p className="text-gray-400 mt-1">Premium Footwear for Every Occasion</p>
            </div>
            <div>
                 <h3 className="text-lg font-semibold text-brand-secondary mb-2">Contact Us</h3>
                 <div className="text-gray-400 space-y-1">
                    <a href={createWhatsAppLink(siteSettings.phone1)} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center md:justify-start hover:text-brand-accent">
                        <i data-lucide="phone" className="w-4 h-4 mr-2"></i>{siteSettings.phone1}
                    </a>
                    <a href={createWhatsAppLink(siteSettings.phone2)} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center md:justify-start hover:text-brand-accent">
                         <i data-lucide="phone" className="w-4 h-4 mr-2"></i>{siteSettings.phone2}
                    </a>
                 </div>
            </div>
             <div>
                <h3 className="text-lg font-semibold text-brand-secondary mb-2">Follow Us</h3>
                <div className="flex space-x-6 justify-center md:justify-start">
                    <a href={siteSettings.twitterUrl} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-brand-accent transition-colors"><i data-lucide="twitter" className="w-6 h-6"></i></a>
                    <a href={siteSettings.instagramUrl} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-brand-accent transition-colors"><i data-lucide="instagram" className="w-6 h-6"></i></a>
                    <a href={siteSettings.facebookUrl} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-brand-accent transition-colors"><i data-lucide="facebook" className="w-6 h-6"></i></a>
                </div>
            </div>
        </div>
        <div className="mt-8 border-t border-gray-800 pt-6 text-center text-gray-500 text-sm">
          <p>&copy; {new Date().getFullYear()} StepNStyle. All Rights Reserved.</p>
        </div>
      </div>
    </footer>
  );
};