import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { ShieldCheck, Mail, Lock } from 'lucide-react';
import { message } from 'antd';

const AdminLogin = () => {
  const { loginAdmin, role } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    if (role === 'admin') {
      navigate('/admin/dashboard');
    } else if (role === 'member') {
      navigate('/member/dashboard');
    }
  }, [role, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return;

    setLoading(true);
    const result = await loginAdmin(email, password);
    setLoading(false);

    if (result.success) {
      message.success('Authorized. Admin Session active.');
      navigate('/admin/dashboard');
    } else {
      message.error(result.error);
    }
  };

  return (
    <div className="bg-luxury-black min-h-[90vh] py-20 px-6 lg:px-8 flex items-center justify-center relative">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-luxury-gold/5 blur-[100px] pointer-events-none"></div>

      <div className="w-full max-w-md">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glassmorphism p-8 rounded-lg border border-white/5 space-y-6 relative overflow-hidden"
        >
          {/* Subtle gold line on top */}
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-amber-600 to-transparent"></div>

          <div className="text-center space-y-2">
            <span className="text-amber-500 text-xs uppercase tracking-[0.3em] font-semibold flex items-center justify-center space-x-1">
              <ShieldCheck size={12} className="mr-1" />
              Administrative Suite
            </span>
            <h1 className="text-2xl font-bold font-playfair tracking-wide">Command Center</h1>
            <p className="text-luxury-muted text-xs leading-relaxed max-w-[280px] mx-auto">
              Please enter your secure administrative credentials.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div className="flex flex-col space-y-1">
              <label className="text-xs uppercase tracking-wider text-luxury-muted font-medium">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-luxury-muted" size={16} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@pandatable.com"
                  className="w-full bg-luxury-charcoal/80 border border-white/15 text-white rounded pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-amber-500 transition-colors"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className="flex flex-col space-y-1">
              <label className="text-xs uppercase tracking-wider text-luxury-muted font-medium">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-luxury-muted" size={16} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-luxury-charcoal/80 border border-white/15 text-white rounded pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-amber-500 transition-colors"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 mt-4 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs uppercase tracking-[0.25em] rounded hover-gold-glow cursor-pointer transition-all duration-300 disabled:opacity-50"
            >
              {loading ? 'Authorizing Session...' : 'Authenticate Admin'}
            </button>
          </form>

          <div className="text-center pt-2">
            <span className="text-[10px] text-luxury-muted uppercase tracking-wider">
              SUBSCRIBERS ONLY PORTAL
            </span>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AdminLogin;
