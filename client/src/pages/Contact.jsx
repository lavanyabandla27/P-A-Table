import React, { useState } from 'react';
import api from '../services/api';
import { motion } from 'framer-motion';
import { Mail, MapPin, Phone, Send, Sparkles } from 'lucide-react';
import { message } from 'antd';

const Contact = () => {
  const [formData, setFormData] = useState({ name: '', email: '', messageText: '' });
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/contact', {
        name: formData.name,
        email: formData.email,
        message: formData.messageText
      });
      message.success('Message sent to the concierge.');
      setSent(true);
      setFormData({ name: '', email: '', messageText: '' });
    } catch (err) {
      message.error('Failed to dispatch message. Try again later.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-luxury-black min-h-[90vh] py-20 px-6 lg:px-8 max-w-7xl mx-auto relative flex flex-col justify-center">
      <div className="absolute top-1/3 right-10 w-80 h-80 bg-luxury-gold/5 blur-[100px] pointer-events-none"></div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        
        {/* Info Col */}
        <div className="space-y-8">
          <div className="space-y-3">
            <span className="text-luxury-gold text-xs uppercase tracking-[0.3em] font-semibold flex items-center">
              <Sparkles size={12} className="mr-1.5" />
              Concierge desk
            </span>
            <h1 className="text-4xl sm:text-5xl font-bold font-playfair leading-tight">Supper Club Inquiry</h1>
            <p className="text-luxury-muted text-sm leading-relaxed max-w-md">
              Need assistance regarding your application, corporate seat buyouts, or press enquiries? 
              Connect with our table desk clerk directly.
            </p>
          </div>

          <div className="space-y-6 pt-4 text-xs tracking-wider uppercase font-semibold">
            <div className="flex items-center space-x-4 text-luxury-muted hover:text-white transition-colors">
              <Mail size={16} className="text-luxury-gold" />
              <span>concierge@pandatable.com</span>
            </div>
            <div className="flex items-center space-x-4 text-luxury-muted">
              <MapPin size={16} className="text-luxury-gold" />
              <span>Secret Coordinates, New York</span>
            </div>
            <div className="flex items-center space-x-4 text-luxury-muted">
              <Phone size={16} className="text-luxury-gold" />
              <span>+1 (212) 555-0190</span>
            </div>
          </div>
        </div>

        {/* Form Col */}
        <div className="w-full max-w-md mx-auto">
          {sent ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glassmorphism p-8 rounded-lg border border-luxury-gold/20 text-center space-y-4"
            >
              <h3 className="text-xl font-playfair font-semibold text-white">Inquiry Forwarded</h3>
              <p className="text-luxury-muted text-xs leading-relaxed">
                Thank you for contacting the concierge. A reply will be routed to your email address within one business day.
              </p>
              <button 
                onClick={() => setSent(false)}
                className="text-xs uppercase font-bold text-luxury-gold hover:underline tracking-wider cursor-pointer"
              >
                Send another message
              </button>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="glassmorphism p-6 sm:p-8 rounded-lg border border-white/5 space-y-4">
              
              <div className="flex flex-col space-y-1 text-xs">
                <label className="text-luxury-muted uppercase font-bold tracking-wider">Your Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Evelyn Mercer"
                  className="w-full bg-luxury-charcoal/80 border border-white/15 text-white rounded px-4 py-2.5 focus:outline-none focus:border-luxury-gold transition-colors"
                  required
                />
              </div>

              <div className="flex flex-col space-y-1 text-xs">
                <label className="text-luxury-muted uppercase font-bold tracking-wider">Email Address</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="evelyn@example.com"
                  className="w-full bg-luxury-charcoal/80 border border-white/15 text-white rounded px-4 py-2.5 focus:outline-none focus:border-luxury-gold transition-colors"
                  required
                />
              </div>

              <div className="flex flex-col space-y-1 text-xs">
                <label className="text-luxury-muted uppercase font-bold tracking-wider">Message</label>
                <textarea
                  rows={4}
                  value={formData.messageText}
                  onChange={(e) => setFormData({ ...formData, messageText: e.target.value })}
                  placeholder="Details of your inquiry..."
                  className="w-full bg-luxury-charcoal/80 border border-white/15 text-white rounded px-4 py-2.5 focus:outline-none focus:border-luxury-gold transition-colors resize-none leading-relaxed"
                  required
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-luxury-gold text-luxury-black font-bold text-xs uppercase tracking-[0.25em] rounded hover:bg-luxury-gold-hover hover-gold-glow cursor-pointer transition-all disabled:opacity-50 flex items-center justify-center space-x-2"
              >
                <Send size={12} />
                <span>{loading ? 'Sending Inquiry...' : 'Dispatch Message'}</span>
              </button>

            </form>
          )}
        </div>

      </div>
    </div>
  );
};

export default Contact;
