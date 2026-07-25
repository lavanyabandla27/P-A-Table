import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../services/api';
import { Calendar, UserCheck, ShieldCheck, GlassWater, ArrowRight, Star } from 'lucide-react';
import { Carousel, message } from 'antd';

const Home = () => {
  const [themes, setThemes] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [themesRes, testimonialsRes] = await Promise.all([
          api.get('/themes'),
          api.get('/testimonials')
        ]);
        setThemes(themesRes.data);
        setTestimonials(testimonialsRes.data);
      } catch (err) {
        console.error('Failed to load home page content:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const timelineSteps = [
    {
      num: '01',
      title: 'Submit Application',
      desc: 'Submit your culinary profile, dietary preferences, and design philosophy. Only 10 seats are unlocked per assembly.'
    },
    {
      num: '02',
      title: 'Embassy Selection',
      desc: 'Our review board selects ten compatible characters to foster rich conversations and collaborative energy.'
    },
    {
      num: '03',
      title: 'Invitation Code',
      desc: 'Selected members receive an invitation code, seat assignment, and private QR pass to unlock the secret venue details.'
    },
    {
      num: '04',
      title: 'The Assembly',
      desc: 'Present your QR pass at the undisclosed venue to experience a custom-themed night of gastronomy and theater.'
    }
  ];

  return (
    <div className="bg-luxury-black relative min-h-screen">
      
      {/* Background Candle-glow overlay effect */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-luxury-gold/5 blur-[120px] pointer-events-none"></div>
      
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center text-center px-6 overflow-hidden">
        {/* Cinematic Backdrop Overlay */}
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-25 brightness-50"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=2000')" }}
        ></div>
        <div className="absolute inset-0 bg-gradient-to-t from-luxury-black via-luxury-black/90 to-transparent"></div>

        <div className="relative z-10 max-w-4xl mx-auto space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
            className="flex items-center justify-center space-x-2 text-luxury-gold tracking-[0.4em] uppercase text-xs font-semibold"
          >
            <div className="w-8 h-[1px] bg-luxury-gold"></div>
            <span>An Invitation-Only Supper Club</span>
            <div className="w-8 h-[1px] bg-luxury-gold"></div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, delay: 0.2 }}
            className="text-4xl sm:text-6xl md:text-7xl font-bold font-playfair tracking-wide leading-tight"
          >
            A Table set for <br />
            <span className="text-luxury-gold">Ten Visionaries</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2, delay: 0.5 }}
            className="text-luxury-muted max-w-xl mx-auto text-sm sm:text-base leading-relaxed tracking-wider"
          >
            Bringing together culinary excellence and intimate conversations in undisclosed settings. 
            A curated space for the curious.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, delay: 0.7 }}
            className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-4"
          >
            <Link
              to="/apply"
              className="px-8 py-3.5 bg-luxury-gold text-luxury-black text-xs font-bold uppercase tracking-[0.25em] rounded hover:bg-luxury-gold-hover hover-gold-glow transition-all duration-300 w-full sm:w-auto"
            >
              Request Invitation
            </Link>
            <Link
              to="/about"
              className="px-8 py-3.5 border border-white/20 text-white text-xs font-bold uppercase tracking-[0.25em] rounded hover:bg-white/5 transition-all duration-300 w-full sm:w-auto flex items-center justify-center space-x-2"
            >
              <span>The Concept</span>
              <ArrowRight size={14} />
            </Link>
          </motion.div>
        </div>

        {/* Small Candle animation graphic in hero */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center space-y-1">
          <div className="w-1.5 h-3 bg-amber-500 rounded-full blur-[2px] candle-flicker"></div>
          <div className="w-1 h-8 bg-luxury-gold/50 rounded"></div>
        </div>
      </section>

      {/* Culinary Themes Section */}
      <section className="py-24 px-6 lg:px-8 max-w-7xl mx-auto relative">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
          <span className="text-luxury-gold text-xs uppercase tracking-[0.3em] font-semibold">Seasonal Gatherings</span>
          <h2 className="text-3xl sm:text-4xl font-bold font-playfair">Curated Dining Chapters</h2>
          <p className="text-luxury-muted text-sm leading-relaxed">
            Each dinner unfolds under an exclusive theme. The menu, music, and atmosphere are designed around a singular sensory concept.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-96 rounded glassmorphism skeleton-shimmer"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {themes.map((theme, index) => (
              <motion.div
                key={theme.id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.15 }}
                className="glassmorphism rounded overflow-hidden hover-gold-glow flex flex-col h-full group"
              >
                <div className="h-56 relative overflow-hidden">
                  <img
                    src={theme.imagePath || 'https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=600'}
                    alt={theme.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=600';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-luxury-charcoal to-transparent"></div>
                </div>
                <div className="p-6 flex-grow flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <h3 className="text-lg font-semibold tracking-wide text-white group-hover:text-luxury-gold transition-colors">{theme.name}</h3>
                    <p className="text-luxury-muted text-xs leading-relaxed line-clamp-3">{theme.description}</p>
                  </div>
                  <div className="flex justify-between items-center text-[10px] text-luxury-gold uppercase tracking-wider font-bold pt-4 border-t border-white/5">
                    <span>10 Seats Bounded</span>
                    <span className="flex items-center space-x-1">
                      <span>Interactive Details</span>
                      <ArrowRight size={10} />
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* Assembly Journey Timeline */}
      <section className="py-24 bg-luxury-charcoal/50 border-y border-luxury-gold/5 px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-20 space-y-4">
            <span className="text-luxury-gold text-xs uppercase tracking-[0.3em] font-semibold">The Protocol</span>
            <h2 className="text-3xl sm:text-4xl font-bold font-playfair">Path to the Table</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {timelineSteps.map((step, idx) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.15 }}
                className="relative p-6 glassmorphism-light rounded space-y-4 border border-white/5"
              >
                <div className="text-4xl font-playfair font-bold text-luxury-gold/20">{step.num}</div>
                <h3 className="text-base font-semibold tracking-wider text-white">{step.title}</h3>
                <p className="text-luxury-muted text-xs leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Luxury Testimonials Carousel */}
      <section className="py-24 px-6 lg:px-8 max-w-5xl mx-auto text-center relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[14rem] font-playfair font-bold text-white/[0.01] pointer-events-none select-none">
          ELEGANCE
        </div>

        <div className="relative z-10">
          <Star className="text-luxury-gold mx-auto mb-6 opacity-80" size={24} fill="#C8A96A" />
          
          {loading ? (
            <div className="h-40 glassmorphism rounded skeleton-shimmer"></div>
          ) : (
            <Carousel autoplay effect="fade" speed={800} autoplaySpeed={5000} dots={true}>
              {testimonials.map((t) => (
                <div key={t.id} className="outline-none focus:outline-none py-6 px-4">
                  <p className="text-base sm:text-xl lg:text-2xl font-playfair italic leading-relaxed tracking-wide text-white/90 max-w-3xl mx-auto mb-8">
                    "{t.review}"
                  </p>
                  <div>
                    <h4 className="text-sm font-semibold text-luxury-gold uppercase tracking-widest">{t.name}</h4>
                    <p className="text-[10px] text-luxury-muted uppercase tracking-[0.2em] mt-1">{t.profession}</p>
                  </div>
                </div>
              ))}
            </Carousel>
          )}
        </div>
      </section>

      {/* Luxury Apply CTA Card */}
      <section className="py-20 px-6 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="glassmorphism rounded-lg p-10 md:p-16 text-center border border-luxury-gold/30 hover:border-luxury-gold/50 transition-colors relative overflow-hidden"
        >
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-luxury-gold/5 rounded-full blur-2xl"></div>
          <div className="relative z-10 max-w-xl mx-auto space-y-6">
            <h2 className="text-3xl font-playfair">Are you ready to join the Ten?</h2>
            <p className="text-luxury-muted text-xs leading-relaxed tracking-wider">
              Spaces are extremely limited. Applications are evaluated on a rolling basis for upcoming seasonal assemblies. Secure your consideration in the register.
            </p>
            <div className="pt-2">
              <Link
                to="/apply"
                className="px-8 py-3.5 bg-luxury-gold text-luxury-black text-xs font-bold uppercase tracking-[0.2em] rounded inline-flex items-center space-x-2 hover:bg-luxury-gold-hover hover-gold-glow transition-all"
              >
                <span>Request Entry Privilege</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </motion.div>
      </section>

    </div>
  );
};

export default Home;
