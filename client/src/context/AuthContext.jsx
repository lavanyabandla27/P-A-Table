import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isOffline, setIsOffline] = useState(false);

  // Check storage on load
  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem('pa_table_token');
      const storedRole = localStorage.getItem('pa_table_role');
      const storedUserData = localStorage.getItem('pa_table_user');

      if (storedToken && storedRole) {
        try {
          if (storedRole === 'member') {
            // Load current details from server to make sure it's valid and get event RSVP updates
            const response = await api.get('/members/me');
            setUser(response.data);
            setRole('member');
            localStorage.setItem('pa_table_user', JSON.stringify(response.data));
            setIsOffline(false);
          } else if (storedRole === 'admin') {
            setUser(storedUserData ? JSON.parse(storedUserData) : { email: 'admin@pandatable.com', name: 'Executive Admin' });
            setRole('admin');
            setIsOffline(false);
          }
        } catch (error) {
          console.error('Session validation failed:', error);
          if (error.response) {
            // Token expired or server rejected the token explicitly
            logout();
          } else {
            // Server is down / offline
            setIsOffline(true);
            // Fallback to local storage user
            if (storedUserData) {
              setUser(JSON.parse(storedUserData));
              setRole(storedRole);
            } else if (storedRole === 'admin') {
              setUser({ email: 'admin@pandatable.com', name: 'Executive Admin' });
              setRole('admin');
            }
          }
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const loginAdmin = async (email, password) => {
    try {
      const response = await api.post('/auth/admin/login', { email, password });
      const { token, role, user: userData } = response.data;
      
      localStorage.setItem('pa_table_token', token);
      localStorage.setItem('pa_table_role', role);
      localStorage.setItem('pa_table_user', JSON.stringify(userData));
      
      setUser(userData);
      setRole(role);
      setIsOffline(false);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to authenticate admin.'
      };
    }
  };

  const loginMember = async (email, invitationCodeOrId) => {
    try {
      const response = await api.post('/auth/member/login', { email, invitationCodeOrId });
      const { token, role, member } = response.data;

      localStorage.setItem('pa_table_token', token);
      localStorage.setItem('pa_table_role', role);
      localStorage.setItem('pa_table_user', JSON.stringify(member));

      setUser(member);
      setRole(role);
      setIsOffline(false);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to authenticate member.'
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('pa_table_token');
    localStorage.removeItem('pa_table_role');
    localStorage.removeItem('pa_table_user');
    setUser(null);
    setRole(null);
    setIsOffline(false);
  };

  // Re-fetch member profile to sync updates (like RSVP changes)
  const refreshMemberProfile = async () => {
    if (role === 'member') {
      try {
        const response = await api.get('/members/me');
        setUser(response.data);
        localStorage.setItem('pa_table_user', JSON.stringify(response.data));
        setIsOffline(false);
      } catch (error) {
        console.error('Failed to refresh profile:', error);
        if (!error.response) {
          setIsOffline(true);
        }
      }
    }
  };

  return (
    <AuthContext.Provider value={{ user, role, loading, isOffline, setIsOffline, loginAdmin, loginMember, logout, refreshMemberProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
