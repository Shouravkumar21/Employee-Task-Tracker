import React from 'react';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles, onNavigate }) => {
  const { user, token, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex-center full-screen">
        <div className="spinner"></div>
        <p style={{ marginLeft: 12, color: 'var(--text-secondary)' }}>Loading session...</p>
      </div>
    );
  }

  if (!token || !user) {
    setTimeout(() => onNavigate('login'), 0);
    return null;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const dest = user.role === 'admin' ? 'admin' : 'employee';
    setTimeout(() => onNavigate(dest), 0);
    return null;
  }

  return children;
};

export default ProtectedRoute;
