import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { Mail } from 'lucide-react';
import { message } from 'antd';

const Footer = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      const response = await api.post('/newsletter', { email });
      message.success(response.data.message || 'Successfully subscribed!');
      setEmail('');
    } catch (err) {
      message.error(err.response?.data?.error || 'Subscription failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="bg-luxury-black border-t border-luxury-gold/15 pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          
          {/* Brand Philosophy */}
          <div className="md:col-span-2 space-y-6">
            <h3 className="text-xl font-playfair font-semibold tracking-[0.2em] text-white">
              P&A <span className="text-luxury-gold">TABLE</span>
            </h3>
            <p className="text-luxury-muted text-sm leading-relaxed max-w-md mx-auto">
              An invitation-only supper club tailored for culinary artists, designers, and visionaries. 
              We curate ephemeral, candle-lit dining events in undisclosed locations, uniting 
              exactly ten individuals per gathering for sensory exploration.
            </p>
            <div className="flex space-x-4 pt-2">
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="text-luxury-muted hover:text-luxury-gold transition-colors">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a href="mailto:concierge@pandatable.com" className="text-luxury-muted hover:text-luxury-gold transition-colors">
                <Mail size={18} />
              </a>
            </div>
          </div>

          {/* Links */}
          <div className="space-y-4">
            <h4 className="text-xs uppercase tracking-[0.2em] font-medium text-luxury-gold">Explorations</h4>
            <ul className="space-y-3 text-sm">
              <li><Link to="/about" className="text-luxury-muted hover:text-white transition-colors">The Philosophy</Link></li>
              <li><Link to="/gallery" className="text-luxury-muted hover:text-white transition-colors">Visual Archive</Link></li>
              <li><Link to="/faq" className="text-luxury-muted hover:text-white transition-colors">Inquiries & FAQ</Link></li>
              <li><Link to="/apply" className="text-luxury-muted hover:text-white transition-colors">Membership Application</Link></li>
            </ul>
          </div>

          {/* Newsletter subscription */}
          <div className="space-y-4">
            <h4 className="text-xs uppercase tracking-[0.2em] font-medium text-luxury-gold">Subscribers Log</h4>
            <p className="text-luxury-muted text-xs leading-relaxed">
              Register your email to receive announcements of future seasonal dinner themes.
            </p>
            <form onSubmit={handleSubscribe} className="flex flex-col space-y-2">
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter email address"
                  className="w-full bg-luxury-charcoal/80 border border-luxury-gold/20 text-white rounded px-4 py-2.5 text-xs focus:outline-none focus:border-luxury-gold transition-colors"
                  required
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-luxury-gold hover:text-white text-xs uppercase tracking-wider font-semibold cursor-pointer disabled:opacity-50"
                >
                  {loading ? '...' : 'Log'}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-luxury-muted space-y-4 md:space-y-0">
          <p>© 2026 P&A Table Supper Club. All rights reserved.</p>
          <div className="flex space-x-6">
            <Link to="/login/admin" className="hover:text-luxury-gold transition-colors">Admin Portal</Link>
            <span className="text-white/10">|</span>
            <span>Invitation-Only Sanctuary</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
