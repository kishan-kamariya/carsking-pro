import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Car, ShieldCheck, Sparkles, UserCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';

export default function AuthPage({ mode = 'login' }) {
  const isLogin = mode === 'login';
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const { showToast } = useApp();

  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    username: '',
    password: '',
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    city: 'Ahmedabad',
    role: 'both',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isLogin) {
        await login(form.username, form.password);
        showToast('Welcome back to CarsKing Pro!', 'success');
      } else {
        await register(form);
        showToast('Account created & signed in!', 'success');
      }
      navigate('/dashboard');
    } catch (err) {
      showToast(err.message || 'Authentication failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const quickDemoLogin = async (username, password, label) => {
    setLoading(true);
    try {
      await login(username, password);
      showToast(`Signed in as ${label}`, 'success');
      navigate('/dashboard');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="container section-sm" style={{ paddingBottom: 80 }}>
      <div className="grid-2" style={{ gap: 36, alignItems: 'stretch', maxWidth: 1080, margin: '24px auto 0' }}>
        <div
          className="card"
          style={{
            padding: 40,
            background:
              'linear-gradient(155deg, rgba(255,77,66,0.22) 0%, rgba(12,19,30,0.95) 60%), url("https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=1200") center/cover',
            color: '#fff',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minHeight: 480,
          }}
        >
          <div>
            <span className="brand" style={{ marginBottom: 28, display: 'inline-flex' }}>
              <span className="brand-mark"><Car size={20} /></span>
              <span className="brand-text" style={{ color: '#fff' }}>Cars<span>King</span></span>
            </span>
            <h1 style={{ fontSize: 38, color: '#fff', marginBottom: 14 }}>
              Your Garage, Reimagined.
            </h1>
            <p style={{ color: '#cbd5e1', fontSize: 15, lineHeight: 1.7 }}>
              Manage vehicle listings, saved dream cars, workshop bookings, accessories orders,
              and live buyer test-drive requests from a single executive dashboard.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13.5, color: '#e2e8f0' }}>
              <ShieldCheck size={18} color="#10b981" /> JWT-secured authentication with auto token refresh
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13.5, color: '#e2e8f0' }}>
              <Sparkles size={18} color="#f0b95b" /> One-click presentation demo accounts included
            </div>
          </div>
        </div>

        <div className="card" style={{ padding: 36 }}>
          <h2 style={{ fontSize: 28, marginBottom: 6 }}>
            {isLogin ? 'Welcome Back' : 'Create Account'}
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24 }}>
            {isLogin ? (
              <>New to CarsKing Pro? <Link to="/register" style={{ color: 'var(--accent)', fontWeight: 600 }}>Create an account</Link></>
            ) : (
              <>Already a member? <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 600 }}>Sign in here</Link></>
            )}
          </p>

          {isLogin && (
            <div style={{ marginBottom: 22, padding: 14, borderRadius: 14, background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>
                Instant Presentation Demo Access
              </div>
              <div className="grid-2" style={{ gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={loading}
                  onClick={() => quickDemoLogin('demo', 'CarsKing@2026', 'Demo Member (Aarav)')}
                >
                  <UserCheck size={14} /> Demo Buyer
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={loading}
                  onClick={() => quickDemoLogin('carsking_motors', 'Dealer@2026', 'Verified Dealer (Rohan)')}
                >
                  <ShieldCheck size={14} /> Demo Dealer
                </button>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {!isLogin && (
              <div className="grid-2" style={{ gap: 12 }}>
                <div className="field">
                  <label>First Name</label>
                  <input className="input" required value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} />
                </div>
                <div className="field">
                  <label>Last Name</label>
                  <input className="input" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} />
                </div>
              </div>
            )}

            <div className="field">
              <label>{isLogin ? 'Username or Email' : 'Username'}</label>
              <input
                className="input"
                required
                placeholder={isLogin ? 'demo or demo@carsking.in' : 'aarav_patel'}
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
              />
            </div>

            {!isLogin && (
              <>
                <div className="field">
                  <label>Email</label>
                  <input className="input" type="email" required placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
                <div className="grid-2" style={{ gap: 12 }}>
                  <div className="field">
                    <label>Phone</label>
                    <input className="input" placeholder="+91 98..." value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                  </div>
                  <div className="field">
                    <label>Account Role</label>
                    <select className="select" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                      <option value="both">Buyer & Seller</option>
                      <option value="buyer">Buyer Only</option>
                      <option value="seller">Seller</option>
                      <option value="dealer">Verified Dealer</option>
                    </select>
                  </div>
                </div>
              </>
            )}

            <div className="field">
              <label>Password</label>
              <input
                className="input"
                type="password"
                required
                minLength={6}
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>

            <button type="submit" className="btn btn-primary btn-lg" disabled={loading} style={{ marginTop: 6 }}>
              {loading ? 'Please wait...' : isLogin ? 'Sign In' : 'Create Account'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
