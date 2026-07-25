import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Key, Mail, Sparkles } from 'lucide-react';
import { message } from 'antd';

const MemberLogin = () => {
  const { loginMember, role } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionExpired, setSessionExpired] = useState(false);

  // Parse queries (e.g. if redirected because token expired)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('expired') === 'true') {
      setSessionExpired(true);
    }
  }, [location]);

  // Redirect if already logged in
  useEffect(() => {
    if (role === 'member') {
      navigate('/member/dashboard');
    } else if (role === 'admin') {
      navigate('/admin/dashboard');
    }
  }, [role, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !code) return;
    
    setLoading(true);
    const result = await loginMember(email, code);
    setLoading(false);

    if (result.success) {
      message.success('Welcome to the lounge, Member.');
      navigate('/member/dashboard');
    } else {
      message.error(result.error);
    }
  };

  return (
    <div className="bg-luxury-black min-h-[90vh] py-20 px-6 lg:px-8 flex items-center justify-center relative">
      {/* Background candle lighting */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-luxury-gold/5 blur-[100px] pointer-events-none"></div>

      <div className="w-full max-w-md">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glassmorphism p-8 rounded-lg border border-white/5 space-y-6 relative overflow-hidden"
        >
          {/* Subtle gold line on top */}
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-luxury-gold to-transparent"></div>

          <div className="text-center space-y-2">
            <span className="text-luxury-gold text-xs uppercase tracking-[0.3em] font-semibold flex items-center justify-center space-x-1">
              <Sparkles size={12} className="mr-1" />
              Member Access
            </span>
            <h1 className="text-2xl font-bold font-playfair tracking-wide">Enter the Lounge</h1>
            <p className="text-luxury-muted text-xs leading-relaxed max-w-[280px] mx-auto">
              Please enter the email and Invitation Code or Member ID provided in your invitation key.
            </p>
          </div>

          {sessionExpired && (
            <div className="p-3 bg-red-950/20 border border-red-500/20 rounded text-center text-red-400 text-xs tracking-wide">
              Your credentials session has expired. Please re-authenticate.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div className="flex flex-col space-y-1">
              <label className="text-xs uppercase tracking-wider text-luxury-muted font-medium">Registered Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-luxury-muted" size={16} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-luxury-charcoal/80 border border-white/15 text-white rounded pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-luxury-gold transition-colors"
                  required
                />
              </div>
            </div>

            {/* Invitation Code or ID */}
            <div className="flex flex-col space-y-1">
              <label className="text-xs uppercase tracking-wider text-luxury-muted font-medium">Invitation Key / Member ID</label>
              <div className="relative">
                <Key className="absolute left-3 top-1/2 -translate-y-1/2 text-luxury-muted" size={16} />
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="INV-XXXXXX or PAT-XXXX"
                  className="w-full bg-luxury-charcoal/80 border border-white/15 text-white rounded pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-luxury-gold transition-colors"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 mt-4 bg-luxury-gold text-luxury-black font-bold text-xs uppercase tracking-[0.25em] rounded hover:bg-luxury-gold-hover hover-gold-glow cursor-pointer transition-all duration-300 disabled:opacity-50"
            >
              {loading ? 'Validating Key...' : 'Unlock Lounge'}
            </button>
          </form>

          <div className="text-center pt-2">
            <span className="text-[10px] text-luxury-muted uppercase tracking-wider">
              HAVE NOT APPLIED?{' '}
              <a href="/apply" className="text-luxury-gold hover:underline font-semibold">
                REQUEST INVITATION
              </a>
            </span>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default MemberLogin;
