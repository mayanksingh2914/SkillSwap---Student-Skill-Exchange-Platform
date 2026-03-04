import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Zap, Users, Shield, Star, Code, Music, Globe, Palette, Calculator, Camera } from 'lucide-react';
import './Landing.css';

const features = [
  { icon: <Zap size={24}/>, title: 'Instant Matching', desc: 'Find students with complementary skills in seconds using our smart matching algorithm.' },
  { icon: <Users size={24}/>, title: 'Peer Learning', desc: 'Learn directly from your peers. Real students sharing real expertise.' },
  { icon: <Shield size={24}/>, title: 'Trusted Community', desc: 'Rating system & verified exchanges build trust across the platform.' },
];

const skills = [
  { icon: <Code size={18}/>, name: 'Programming', color: '#7c3aed' },
  { icon: <Music size={18}/>, name: 'Music', color: '#06b6d4' },
  { icon: <Globe size={18}/>, name: 'Languages', color: '#10b981' },
  { icon: <Palette size={18}/>, name: 'Design', color: '#f59e0b' },
  { icon: <Calculator size={18}/>, name: 'Mathematics', color: '#ef4444' },
  { icon: <Camera size={18}/>, name: 'Photography', color: '#8b5cf6' },
];

const steps = [
  { num: '01', title: 'Create Profile', desc: 'List what you know and what you want to learn' },
  { num: '02', title: 'Find a Match', desc: 'Browse the marketplace and discover skill partners' },
  { num: '03', title: 'Exchange Skills', desc: 'Connect, schedule sessions, and grow together' },
  { num: '04', title: 'Rate & Repeat', desc: 'Leave feedback and build your reputation' },
];

export default function Landing() {
  return (
    <div className="landing">
      {/* Header */}
      <header className="landing-header">
        <div className="landing-logo">
          <div className="landing-logo-icon">⚡</div>
          <span>SkillSwap</span>
        </div>
        <div className="landing-nav">
          <Link to="/login" className="btn btn-ghost">Login</Link>
          <Link to="/register" className="btn btn-primary">Get Started</Link>
        </div>
      </header>

      {/* Hero */}
      <section className="hero">
        <div className="hero-bg">
          <div className="hero-blob blob-1"></div>
          <div className="hero-blob blob-2"></div>
          <div className="hero-grid"></div>
        </div>
        <div className="hero-content">
          <div className="hero-badge">
            <span className="badge badge-purple">✨ Student Skill Exchange</span>
          </div>
          <h1 className="hero-title">
            Trade Skills,<br />
            <span className="gradient-text">Grow Together</span>
          </h1>
          <p className="hero-desc">
            The platform where students exchange knowledge. You teach what you know,
            you learn what you need. No money involved — just pure peer learning.
          </p>
          <div className="hero-cta">
            <Link to="/register" className="btn btn-primary btn-lg">
              Start Exchanging <ArrowRight size={18} />
            </Link>
            <Link to="/login" className="btn btn-secondary btn-lg">
              Browse Skills
            </Link>
          </div>
          <div className="hero-stats">
            <div className="stat">
              <span className="stat-num">2.4k+</span>
              <span className="stat-label">Students</span>
            </div>
            <div className="stat-div"></div>
            <div className="stat">
              <span className="stat-num">150+</span>
              <span className="stat-label">Skills</span>
            </div>
            <div className="stat-div"></div>
            <div className="stat">
              <span className="stat-num">8k+</span>
              <span className="stat-label">Exchanges</span>
            </div>
          </div>
        </div>
      </section>

      {/* Skills Cloud */}
      <section className="skills-section">
        <div className="section-label">Popular Skills</div>
        <div className="skills-cloud">
          {skills.map(s => (
            <div key={s.name} className="skill-pill" style={{ '--c': s.color }}>
              {s.icon} {s.name}
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="features-section">
        <div className="section-label">Why SkillSwap?</div>
        <h2 className="section-title">Built for students,<br />by students</h2>
        <div className="features-grid">
          {features.map(f => (
            <div key={f.title} className="feature-card">
              <div className="feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="how-section">
        <div className="section-label">Process</div>
        <h2 className="section-title">How it works</h2>
        <div className="steps-grid">
          {steps.map(s => (
            <div key={s.num} className="step-card">
              <div className="step-num">{s.num}</div>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="cta-section">
        <div className="cta-glow"></div>
        <h2>Ready to start learning?</h2>
        <p>Join thousands of students already exchanging skills.</p>
        <Link to="/register" className="btn btn-primary btn-lg">
          Create Free Account <ArrowRight size={18}/>
        </Link>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="landing-logo">
          <div className="landing-logo-icon">⚡</div>
          <span>SkillSwap</span>
        </div>
        <p>© 2024 SkillSwap. Student Skill Exchange Platform.</p>
      </footer>
    </div>
  );
}
