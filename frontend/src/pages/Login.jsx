import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const Login = ({ onNavigate }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email || !password) {
      setErrorMsg('Please enter both your email address and password.');
      return;
    }

    setIsLoading(true);
    try {
      const user = await login(email, password);
      if (user.role === 'admin') {
        onNavigate('admin');
      } else {
        onNavigate('employee');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to authenticate. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-center full-screen" style={{ padding: 20 }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: 420, padding: 40 }}>
        
        <div style={{ textAlign: 'center', marginBottom: 35 }}>
          <div style={{ display: 'inline-flex', justifyContent: 'center', alignItems: 'center', marginBottom: 15 }}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="2" y="2" width="20" height="20" rx="6" fill="var(--primary)" fillOpacity="0.15" stroke="var(--primary)" strokeWidth="1.5" strokeOpacity="0.3" />
              <path d="M8 12L11 15L16 10" stroke="var(--primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#fff', letterSpacing: '0.05em' }}>
            TaskTracker
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: 4 }}>
            Sign in to manage and track employee assignments
          </p>
        </div>

        {errorMsg && (
          <div className="alert-banner alert-danger">
            <span>⚠️</span>
            <span style={{ flex: 1 }}>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-input"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: 25 }}>
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', height: 48, position: 'relative' }}
            disabled={isLoading}
          >
            {isLoading ? (
              <div className="spinner" style={{ width: 20, height: 20 }}></div>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        <div style={{ marginTop: 30, paddingTop: 20, borderTop: '1px solid var(--border-color)', fontSize: '0.85rem' }}>
          <p style={{ color: 'var(--text-muted)', fontWeight: 600, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Demo Credentials:
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, color: 'var(--text-muted)' }}>
            <p>🔑 <strong style={{ color: 'var(--text-main)' }}>Admin:</strong> admin@tracker.com / admin123</p>
            <p>🔑 <strong style={{ color: 'var(--text-main)' }}>Employee:</strong> shourav@tracker.com / employee123</p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Login;
