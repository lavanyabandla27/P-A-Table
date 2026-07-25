import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Route protection wrapper.
 * @param {Array<string>} allowedRoles Roles allowed to access this route, e.g. ['admin', 'member']
 */
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { role, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-luxury-black flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-luxury-gold border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-luxury-muted font-playfair tracking-widest text-sm">LOADING EMBASSY CHAMBERS...</p>
        </div>
      </div>
    );
  }

  if (!role) {
    // If not logged in, redirect to login page based on role requested
    const destination = allowedRoles.includes('admin') ? '/login/admin' : '/login/member';
    return <Navigate to={destination} state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    // Role is present but not authorized (e.g. member trying to access admin dashboard)
    const fallback = role === 'admin' ? '/admin/dashboard' : '/member/dashboard';
    return <Navigate to={fallback} replace />;
  }

  return children;
};

export default ProtectedRoute;
