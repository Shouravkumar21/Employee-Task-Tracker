import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import EmployeeDashboard from './pages/EmployeeDashboard';

function NavigationRouter() {
  const [currentScreen, setCurrentScreen] = useState('login');
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      if (user.role === 'admin') {
        setCurrentScreen('admin');
      } else {
        setCurrentScreen('employee');
      }
    } else {
      setCurrentScreen('login');
    }
  }, [user]);

  const handleNavigate = (screen) => {
    setCurrentScreen(screen);
  };

  switch (currentScreen) {
    case 'login':
      return <Login onNavigate={handleNavigate} />;
    case 'admin':
      return (
        <ProtectedRoute allowedRoles={['admin']} onNavigate={handleNavigate}>
          <AdminDashboard onNavigate={handleNavigate} />
        </ProtectedRoute>
      );
    case 'employee':
      return (
        <ProtectedRoute allowedRoles={['employee']} onNavigate={handleNavigate}>
          <EmployeeDashboard onNavigate={handleNavigate} />
        </ProtectedRoute>
      );
    default:
      return <Login onNavigate={handleNavigate} />;
  }
}

function App() {
  return (
    <AuthProvider>
      <NavigationRouter />
    </AuthProvider>
  );
}

export default App;
