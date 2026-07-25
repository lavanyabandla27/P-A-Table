import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Compass } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="bg-luxury-black min-h-[85vh] flex items-center justify-center text-center px-6">
      <div className="space-y-6 max-w-md glassmorphism p-8 md:p-12 rounded border border-white/5 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[2px] bg-luxury-gold/30"></div>
        
        <Compass size={48} className="text-luxury-gold mx-auto animate-spin" style={{ animationDuration: '8s' }} />
        
        <h1 className="text-3xl font-playfair font-bold text-white tracking-wider">Chamber Not Found</h1>
        <p className="text-luxury-muted text-xs leading-relaxed">
          The requested coordinate pathway does not correspond to any active room in our registry archives.
        </p>

        <div className="pt-4">
          <Link
            to="/"
            className="px-6 py-2.5 bg-luxury-gold text-luxury-black rounded text-xs uppercase tracking-widest font-semibold hover:bg-luxury-gold-hover hover-gold-glow transition-all duration-300 inline-block"
          >
            Return to Entrance
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
