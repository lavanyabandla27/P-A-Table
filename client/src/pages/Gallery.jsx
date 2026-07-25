import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Eye, X, Users, Award, Cpu, AlertTriangle } from 'lucide-react';
import { message } from 'antd';

// Custom Image component with gorgeous placeholder fallbacks when offline or loading fails
const ImageWithFallback = ({ src, alt, category, caption }) => {
  const [hasError, setHasError] = useState(false);

  // Match icon based on category
  const getCategoryIcon = () => {
    switch (category) {
      case 'connections':
        return <Users size={32} className="text-amber-400" />;
      case 'gastronomy':
        return <Award size={32} className="text-amber-400" />;
      case 'innovation':
        return <Cpu size={32} className="text-amber-400" />;
      default:
        return <Sparkles size={32} className="text-amber-400" />;
    }
  };

  const getCategoryTitle = () => {
    switch (category) {
      case 'connections':
        return 'Human Dialogue & Connection';
      case 'gastronomy':
        return 'Culinary Craftsmanship';
      case 'innovation':
        return 'Technology & Hospitality';
      default:
        return 'Club Archive';
    }
  };

  if (hasError) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-zinc-950 via-luxury-charcoal to-zinc-900 flex flex-col items-center justify-center p-6 text-center space-y-4 border border-white/5">
        <div className="p-3 bg-white/5 rounded-full border border-luxury-gold/15 animate-pulse">
          {getCategoryIcon()}
        </div>
        <div className="space-y-1">
          <span className="text-[9px] uppercase tracking-[0.2em] font-semibold text-luxury-gold">
            {getCategoryTitle()}
          </span>
          <p className="text-[10px] text-luxury-muted leading-relaxed line-clamp-4 px-2">
            "{caption}"
          </p>
        </div>
        <span className="text-[8px] bg-white/5 border border-white/10 px-2 py-0.5 rounded text-white/50 uppercase tracking-widest flex items-center gap-1">
          <AlertTriangle size={8} /> Offline Archive Mode
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 filter brightness-90 group-hover:brightness-100"
      onError={() => setHasError(true)}
    />
  );
};

const Gallery = () => {
  const [gallery, setGallery] = useState([]);
  const [filteredGallery, setFilteredGallery] = useState([]);
  const [activeFilter, setActiveFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [lightboxImage, setLightboxImage] = useState(null);

  useEffect(() => {
    const fetchGallery = async () => {
      try {
        const response = await api.get('/gallery');
        setGallery(response.data);
        setFilteredGallery(response.data);
      } catch (err) {
        message.error('Failed to load gallery archives.');
      } finally {
        setLoading(false);
      }
    };
    fetchGallery();
  }, []);

  const handleFilterChange = (filter) => {
    setActiveFilter(filter);
    if (filter === 'all') {
      setFilteredGallery(gallery);
    } else {
      setFilteredGallery(gallery.filter((item) => item.category === filter));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-luxury-black flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-luxury-gold border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-luxury-muted font-playfair tracking-widest text-sm">DEVELOPING ARCHIVES...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-luxury-black min-h-screen py-16 px-6 lg:px-8 max-w-7xl mx-auto relative">
      <div className="absolute top-10 left-10 w-80 h-80 bg-luxury-gold/5 blur-[90px] pointer-events-none"></div>

      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mt-10 mb-12 space-y-4">
        <span className="text-luxury-gold text-xs uppercase tracking-[0.3em] font-semibold flex items-center justify-center">
          <Sparkles size={12} className="mr-1.5 animate-pulse" />
          The Ledger
        </span>
        <h1 className="text-3xl sm:text-5xl font-bold font-playfair tracking-wide text-white">Visual Chronicles</h1>
        <p className="text-luxury-muted text-xs leading-relaxed max-w-md mx-auto">
          An intimate look inside past chapters: plating craftsmanship, technological dialogue, and lasting human connection.
        </p>
        <div className="w-12 h-[1px] bg-luxury-gold mx-auto my-4"></div>
      </div>

      {/* Project Motivation Statement / Quote Card */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="glassmorphism p-6 sm:p-8 rounded-lg border border-luxury-gold/20 max-w-3xl mx-auto mb-16 text-center space-y-4 shadow-lg relative overflow-hidden"
      >
        <div className="absolute top-[-10%] right-[-5%] p-4 opacity-5 pointer-events-none">
          <Sparkles size={100} className="text-luxury-gold" />
        </div>
        <p className="text-white font-cormorant italic text-base sm:text-lg leading-relaxed max-w-2xl mx-auto text-white/95">
          "Exceptional dining is about the people around the table as much as the cuisine itself. We gather to exchange ideas, appreciate craftsmanship, and discover new perspectives."
        </p>
        <div className="flex justify-center items-center space-x-6 text-[10px] uppercase tracking-wider text-luxury-gold font-semibold pt-2">
          <span className="flex items-center gap-1.5"><Users size={12} /> The Connections</span>
          <span className="flex items-center gap-1.5"><Award size={12} /> The Gastronomy</span>
          <span className="flex items-center gap-1.5"><Cpu size={12} /> The Innovation</span>
        </div>
      </motion.div>

      {/* Filters Navigation */}
      <div className="flex justify-center space-x-2 sm:space-x-4 mb-10 overflow-x-auto pb-2 scrollbar-none">
        {[
          { id: 'all', label: 'All Chronicles', icon: <Sparkles size={11} /> },
          { id: 'connections', label: 'Connections', icon: <Users size={11} /> },
          { id: 'gastronomy', label: 'Gastronomy', icon: <Award size={11} /> },
          { id: 'innovation', label: 'Innovation', icon: <Cpu size={11} /> },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => handleFilterChange(tab.id)}
            className={`px-4 py-2 rounded text-xs uppercase tracking-wider font-semibold transition-all duration-300 flex items-center space-x-1.5 border cursor-pointer ${
              activeFilter === tab.id
                ? 'bg-luxury-gold text-luxury-black border-luxury-gold font-bold shadow-md shadow-luxury-gold/10'
                : 'bg-zinc-900/60 text-luxury-muted border-white/5 hover:border-luxury-gold/20 hover:text-white'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Grid */}
      {filteredGallery.length === 0 ? (
        <div className="glassmorphism p-12 rounded text-center text-luxury-muted text-xs max-w-sm mx-auto border border-white/5">
          No chronicles found for this dining category.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredGallery.map((item, idx) => (
            <motion.div
              key={item.id}
              layoutId={item.id}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4 }}
              onClick={() => setLightboxImage(item)}
              className="glassmorphism rounded overflow-hidden cursor-pointer group hover-gold-glow relative h-80 border border-white/5 flex flex-col justify-between"
            >
              <div className="absolute top-3 left-3 z-10">
                <span className="text-[8px] bg-luxury-black/80 backdrop-blur border border-luxury-gold/30 text-luxury-gold px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                  {item.category}
                </span>
              </div>

              <div className="w-full h-full relative overflow-hidden">
                <ImageWithFallback
                  src={item.imagePath}
                  alt={item.caption}
                  category={item.category}
                  caption={item.caption}
                />
                
                {/* Overlay hover details */}
                <div className="absolute inset-0 bg-gradient-to-t from-luxury-black via-luxury-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6">
                  <div className="flex items-center space-x-2 text-luxury-gold text-[10px] uppercase tracking-widest font-bold mb-1.5">
                    <Eye size={12} />
                    <span>Inspect Chronicle</span>
                  </div>
                  <p className="text-white text-xs leading-relaxed line-clamp-3 font-medium">
                    {item.caption}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightboxImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxImage(null)}
            className="fixed inset-0 z-50 bg-luxury-black/95 backdrop-blur-md flex items-center justify-center p-4"
          >
            <button
              onClick={() => setLightboxImage(null)}
              className="absolute top-6 right-6 text-white/70 hover:text-white cursor-pointer p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors"
            >
              <X size={24} />
            </button>

            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-4xl w-full flex flex-col space-y-4 bg-luxury-charcoal/80 border border-luxury-gold/15 p-6 rounded-lg backdrop-blur-lg"
            >
              <div className="max-h-[60vh] rounded overflow-hidden flex justify-center bg-black/50 border border-white/5 select-none relative min-h-[300px]">
                {/* Reuse the image with fallback inside the modal lightbox */}
                <ImageWithFallback
                  src={lightboxImage.imagePath}
                  alt={lightboxImage.caption}
                  category={lightboxImage.category}
                  caption={lightboxImage.caption}
                />
              </div>
              <div className="text-center space-y-2 pt-2">
                <span className="text-[9px] bg-luxury-gold/10 text-luxury-gold border border-luxury-gold/30 px-2.5 py-0.5 rounded font-bold uppercase tracking-wider">
                  {lightboxImage.category} Chronicle
                </span>
                <p className="text-white/95 text-xs sm:text-sm max-w-xl mx-auto leading-relaxed font-cormorant font-medium">
                  "{lightboxImage.caption}"
                </p>
                <div className="text-[8px] text-luxury-muted uppercase tracking-[0.3em] pt-2">
                  P&A Table Assembly Record • Scan ID: {lightboxImage.id}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Gallery;
