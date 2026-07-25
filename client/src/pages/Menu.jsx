import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Award, Coffee, BookOpen, AlertCircle, Heart } from 'lucide-react';
import { message } from 'antd';

const Menu = () => {
  const { user } = useAuth();
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState('All');

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        // If the user has an assigned event, filter menu specifically for that event
        // Otherwise, fetch all menu items
        const eventIdQuery = user && user.event ? `?eventId=${user.event.id}` : '';
        const response = await api.get(`/menu${eventIdQuery}`);
        setMenuItems(response.data);
      } catch (err) {
        message.error('Failed to load menu details.');
      } finally {
        setLoading(false);
      }
    };
    fetchMenu();
  }, [user]);

  const courses = ['All', 'Amuse-Bouche', 'Appetizer', 'Main', 'Palate Cleanser', 'Dessert'];

  const filteredMenu = selectedCourse === 'All'
    ? menuItems
    : menuItems.filter(item => item.course === selectedCourse);

  if (loading) {
    return (
      <div className="min-h-screen bg-luxury-black flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-luxury-gold border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-luxury-muted font-playfair tracking-widest text-sm">UNLOCKING PRIVATE ARCHIVES...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-luxury-black min-h-screen py-16 px-6 lg:px-8 max-w-7xl mx-auto relative">
      
      {/* Decorative candlelight glow background */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-luxury-gold/5 blur-[120px] pointer-events-none"></div>

      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mt-10 mb-16 space-y-4 relative z-10">
        <span className="text-luxury-gold text-xs uppercase tracking-[0.3em] font-semibold flex items-center justify-center">
          <Sparkles size={12} className="mr-1.5" />
          The Chef Table
        </span>
        <h1 className="text-3xl sm:text-5xl font-bold font-playfair">Private Dinner Menu</h1>
        <p className="text-luxury-muted text-xs sm:text-sm leading-relaxed max-w-lg mx-auto">
          {user && user.event ? `Curated specifically for: ${user.event.title}` : 'Curated fine-dining chapters for selected members.'}
        </p>
        <div className="w-12 h-[1px] bg-luxury-gold mx-auto my-6"></div>
      </div>

      {/* Filter Options */}
      <div className="flex flex-wrap justify-center gap-3 mb-16 relative z-10">
        {courses.map((c) => (
          <button
            key={c}
            onClick={() => setSelectedCourse(c)}
            className={`px-4 py-2 border text-[10px] uppercase tracking-widest font-semibold rounded cursor-pointer transition-all duration-300 ${
              selectedCourse === c
                ? 'bg-luxury-gold text-luxury-black border-luxury-gold font-bold shadow-md'
                : 'bg-transparent text-luxury-muted border-white/10 hover:text-white hover:border-white/20'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Grid List of Cards */}
      {filteredMenu.length === 0 ? (
        <div className="glassmorphism p-12 rounded-lg border border-white/5 text-center max-w-md mx-auto relative z-10">
          <AlertCircle className="text-luxury-gold mx-auto opacity-70 mb-4" size={32} />
          <h3 className="text-lg font-playfair font-semibold text-white">Menu Chapter Undisclosed</h3>
          <p className="text-luxury-muted text-xs mt-2 leading-relaxed">
            The culinary layout for this course category remains sealed by the chef. Announcements will unlock dynamically.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 relative z-10">
          <AnimatePresence mode="wait">
            {filteredMenu.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -30 }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="glassmorphism rounded-lg overflow-hidden border border-white/5 hover:border-luxury-gold/30 transition-all duration-300 flex flex-col sm:flex-row h-full group"
              >
                {/* Food Image container */}
                <div className="w-full sm:w-48 h-56 sm:h-auto relative overflow-hidden flex-shrink-0">
                  <img
                    src={item.imagePath}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=600';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t sm:bg-gradient-to-r from-luxury-black/60 to-transparent"></div>
                </div>

                {/* Card description */}
                <div className="p-6 flex-grow flex flex-col justify-between space-y-6">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] bg-luxury-gold/15 text-luxury-gold border border-luxury-gold/20 px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                        {item.course}
                      </span>
                      <span className="text-[10px] text-luxury-muted uppercase tracking-wider">{item.cuisine}</span>
                    </div>
                    
                    <h3 className="text-lg font-semibold text-white tracking-wide group-hover:text-luxury-gold transition-colors">
                      {item.name}
                    </h3>
                    
                    <p className="text-luxury-muted text-xs leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  {/* Shaded details accordion/panel */}
                  <div className="space-y-3 border-t border-white/5 pt-4">
                    {/* Ingredients list */}
                    {item.ingredients?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {item.ingredients.map(ing => (
                          <span key={ing} className="text-[9px] bg-white/5 text-white/80 px-2 py-0.5 rounded tracking-wide font-mono">
                            {ing}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Allergens warning */}
                    {item.allergens?.length > 0 && (
                      <p className="text-[9px] text-red-400/90 font-bold uppercase tracking-wider flex items-center space-x-1">
                        <AlertCircle size={10} className="inline mr-1" />
                        <span>Allergens: {item.allergens.join(', ')}</span>
                      </p>
                    )}

                    {/* Chef Note */}
                    {item.chefNote && (
                      <div className="p-2.5 bg-luxury-gold/[0.03] border-l-2 border-luxury-gold rounded-r text-[10px] text-luxury-muted leading-relaxed italic">
                        <strong className="text-luxury-gold not-italic block uppercase tracking-widest text-[8px] mb-0.5">Chef's Note:</strong>
                        "{item.chefNote}"
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

    </div>
  );
};

export default Menu;
