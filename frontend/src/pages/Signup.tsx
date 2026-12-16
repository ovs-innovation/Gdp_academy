import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';
import '../styles/auth.css';

const Signup: React.FC = () => {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return;
    }
    setIsLoading(true);
    try {
      await register({ name, email, password });
      toast.success('Registration successful! Welcome to the Studio.');
    } catch (error: any) {
      const raw = String(error?.message || '').toLowerCase();
      const friendly = raw.includes('already') || raw.includes('exists')
        ? 'An account with this email already exists. Please log in instead.'
        : raw.includes('network') || raw.includes('fetch')
          ? 'Unable to connect right now. Please check your internet and try again.'
          : 'Could not create your account right now. Please check your details and try again.';
      toast.error(friendly);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Layout>
      <section className="auth-section">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="auth-card glass-card"
          >
            <div className="auth-header">
              <h2>
                JOIN <span className="gradient-text">GDP STUDIO</span>
              </h2>
              <p>Create your membership and start your dance mastery journey today.</p>
            </div>

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-group">
                <label>FULL NAME</label>
                <input
                  type="text"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>EMAIL ADDRESS</label>
                <input
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>PASSWORD</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={6}
                  required
                />
                <small style={{ display: 'block', marginTop: '6px', fontSize: '12px', color: 'rgba(255,255,255,0.58)' }}>
                  Minimum 6 characters
                </small>
              </div>
              <p
                className="terms-text"
                style={{
                  fontSize: '11px',
                  color: 'var(--text-gray)',
                  marginBottom: '32px',
                  letterSpacing: '1px',
                }}
              >
                By signing up, you agree to our <Link to="/terms">Terms of Service</Link> and{' '}
                <Link to="/privacy">Privacy Policy</Link>.
              </p>
              <button type="submit" className="primary-btn join-btn w-full" disabled={isLoading}>
                {isLoading ? 'PROCESSING...' : 'COMPLETE REGISTRATION'}
              </button>
            </form>

            <div className="auth-footer">
              <p>
                Already a member?{' '}
                <Link to="/login" className="gradient-text">
                  LOGIN TO YOUR PORTAL
                </Link>
              </p>
            </div>
          </motion.div>
        </div>
      </section>
    </Layout>
  );
};

export default Signup;
