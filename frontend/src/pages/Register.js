import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Lock, GraduationCap, ArrowRight, Eye, EyeOff } from 'lucide-react';
import './Auth.css';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', university: '', year: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg">
        <div className="auth-blob blob-1"></div>
        <div className="auth-blob blob-2"></div>
      </div>
      <div className="auth-container">
        <Link to="/" className="auth-logo">
          <div className="landing-logo-icon">⚡</div>
          <span>SkillSwap</span>
        </Link>
        <div className="auth-card">
          <div className="auth-header">
            <h1>Join SkillSwap</h1>
            <p>Create your account and start exchanging skills</p>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <div className="input-wrap">
                <User size={16} className="input-icon" />
                <input type="text" className="form-input pl-icon" placeholder="Alex Johnson"
                  value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <div className="input-wrap">
                <Mail size={16} className="input-icon" />
                <input type="email" className="form-input pl-icon" placeholder="alex@university.edu"
                  value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="input-wrap">
                <Lock size={16} className="input-icon" />
                <input type={showPass ? 'text' : 'password'} className="form-input pl-icon pr-icon"
                  placeholder="Min. 6 characters"
                  value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />
                <button type="button" className="input-icon-right" onClick={() => setShowPass(!showPass)}>
                  {showPass ? <EyeOff size={16}/> : <Eye size={16}/>}
                </button>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">University</label>
                <div className="input-wrap">
                  <GraduationCap size={16} className="input-icon" />
                  <input type="text" className="form-input pl-icon" placeholder="MIT"
                    value={form.university} onChange={e => setForm({...form, university: e.target.value})} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Year</label>
                <select className="form-select" value={form.year} onChange={e => setForm({...form, year: e.target.value})}>
                  <option value="">Select year</option>
                  {['1st Year','2nd Year','3rd Year','4th Year','Masters','PhD','Alumni'].map(y => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
            </div>
            <button type="submit" className="btn btn-primary w-full" disabled={loading}>
              {loading ? <span className="spinner-sm"></span> : <>Create Account <ArrowRight size={16}/></>}
            </button>
          </form>

          <div className="auth-footer">
            Already have an account? <Link to="/login">Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
