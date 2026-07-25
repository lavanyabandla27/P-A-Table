import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Menu, X, LogOut, ShieldAlert, Award, Grid, Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const Navbar = () => {
  const { user, role, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  const links = [
    { label: 'The Experience', path: '/' },
    { label: 'The Concept', path: '/about' },
    { label: 'Gallery', path: '/gallery' },
    { label: 'FAQ', path: '/faq' },
    { label: 'Concierge', path: '/contact' }
  ];

  return (
    <nav className="fixed top-0 left-0 w-full z-50 glassmorphism shadow-md transition-all duration-300">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <span className="text-xl lg:text-2xl font-playfair font-semibold tracking-[0.2em] text-white">
              P&A <span className="text-luxury-gold">TABLE</span>
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex space-x-8 items-center">
            {links.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`text-xs uppercase tracking-[0.2em] font-medium transition-colors duration-300 ${
                  isActive(link.path) ? 'text-luxury-gold' : 'text-white/80 hover:text-luxury-gold'
                }`}
              >
                {link.label}
              </Link>
            ))}

            {/* Role-based Dynamic Nav Section */}
            {role === 'admin' && (
              <Link
                to="/admin/dashboard"
                className={`flex items-center space-x-1 text-xs uppercase tracking-[0.2em] font-medium transition-colors duration-300 ${
                  isActive('/admin/dashboard') ? 'text-luxury-gold' : 'text-amber-400 hover:text-luxury-gold'
                }`}
              >
                <ShieldAlert size={14} />
                <span>Admin Suite</span>
              </Link>
            )}

            {role === 'member' && (
              <>
                <Link
                  to="/member/dashboard"
                  className={`flex items-center space-x-1 text-xs uppercase tracking-[0.2em] font-medium transition-colors duration-300 ${
                    isActive('/member/dashboard') ? 'text-luxury-gold' : 'text-white/80 hover:text-luxury-gold'
                  }`}
                >
                  <Award size={14} className="text-luxury-gold" />
                  <span>My Lounge</span>
                </Link>
                <Link
                  to="/menu"
                  className={`text-xs uppercase tracking-[0.2em] font-medium transition-colors duration-300 ${
                    isActive('/menu') ? 'text-luxury-gold' : 'text-amber-400 hover:text-luxury-gold'
                  }`}
                >
                  Private Menu
                </Link>
              </>
            )}
          </div>

          {/* Action Buttons */}
          <div className="hidden md:flex items-center space-x-6">
            <button
              onClick={toggleTheme}
              className="p-2 text-luxury-muted hover:text-luxury-gold transition-colors cursor-pointer rounded-full focus:outline-none"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
            </button>

            {!role ? (
              <>
                <Link
                  to="/login/member"
                  className="text-xs uppercase tracking-[0.25em] text-white/70 hover:text-luxury-gold transition-colors duration-300"
                >
                  Member Login
                </Link>
                <Link
                  to="/apply"
                  className="px-6 py-2.5 rounded bg-transparent border border-luxury-gold text-luxury-gold text-xs uppercase tracking-[0.25em] font-medium hover:bg-luxury-gold hover:text-luxury-black hover-gold-glow transition-all duration-300"
                >
                  Apply to Join
                </Link>
              </>
            ) : (
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 text-xs uppercase tracking-[0.2em] text-red-400 hover:text-red-300 transition-colors cursor-pointer"
              >
                <LogOut size={14} />
                <span>Exit Club</span>
              </button>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-white/80 hover:text-luxury-gold focus:outline-none cursor-pointer"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden glassmorphism border-t border-luxury-gold/10 w-full animate-fade-in">
          <div className="px-6 pt-4 pb-6 space-y-4">
            {links.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`block text-sm uppercase tracking-wider py-2 ${
                  isActive(link.path) ? 'text-luxury-gold' : 'text-white/85'
                }`}
              >
                {link.label}
              </Link>
            ))}

            {role === 'admin' && (
              <Link
                to="/admin/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-sm uppercase tracking-wider py-2 text-amber-400"
              >
                Admin Suite
              </Link>
            )}

            {role === 'member' && (
              <>
                <Link
                  to="/member/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-sm uppercase tracking-wider py-2 text-luxury-gold"
                >
                  My Lounge
                </Link>
                <Link
                  to="/menu"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-sm uppercase tracking-wider py-2 text-amber-300"
                >
                  Private Menu
                </Link>
              </>
            )}

            <button
              onClick={toggleTheme}
              className="flex items-center space-x-2 text-sm uppercase tracking-wider py-2 text-luxury-muted hover:text-luxury-gold cursor-pointer"
            >
              {theme === 'light' ? (
                <>
                  <Moon size={16} />
                  <span>Dark Mode</span>
                </>
              ) : (
                <>
                  <Sun size={16} />
                  <span>Light Mode</span>
                </>
              )}
            </button>

            <hr className="border-white/10 my-2" />

            {!role ? (
              <div className="flex flex-col space-y-3 pt-2">
                <Link
                  to="/login/member"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center text-sm uppercase tracking-wider text-white/70 py-2 border border-white/10 rounded"
                >
                  Member Login
                </Link>
                <Link
                  to="/apply"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center text-sm uppercase tracking-wider text-luxury-black bg-luxury-gold py-2 rounded font-medium shadow-lg"
                >
                  Apply to Join
                </Link>
              </div>
            ) : (
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center space-x-2 text-sm uppercase tracking-wider text-red-400 py-2 border border-red-900/30 rounded"
              >
                <LogOut size={16} />
                <span>Exit Club</span>
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
