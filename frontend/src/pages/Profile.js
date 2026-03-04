import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import {
  Star, GraduationCap, MessageSquare, ArrowLeftRight, Edit,
  X, ChevronDown, CheckCircle
} from 'lucide-react';
import './Profile.css';

function StarRating({ value }) {
  return (
    <div className="stars">
      {[1,2,3,4,5].map(i => (
        <Star key={i} size={14} fill={i <= value ? 'currentColor' : 'none'} />
      ))}
    </div>
  );
}

function ExchangeModal({ targetUser, currentUser, onClose, onSuccess }) {
  const [form, setForm] = useState({
    skillOffered: '', skillOfferedDesc: '',
    skillWanted: '', skillWantedDesc: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.skillOffered || !form.skillWanted) { setError('Please fill all required fields'); return; }
    setLoading(true);
    try {
      await axios.post('/api/exchanges', {
        recipientId: targetUser._id,
        skillOffered: { name: form.skillOffered, description: form.skillOfferedDesc },
        skillWanted: { name: form.skillWanted, description: form.skillWantedDesc },
        message: form.message
      });
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">Request Exchange with {targetUser.name}</h2>
          <button className="btn btn-ghost" onClick={onClose}><X size={20}/></button>
        </div>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="exchange-direction">
            <div className="exchange-side">
              <div className="exchange-side-label">You'll teach</div>
              <div className="form-group">
                <label className="form-label">Skill you offer *</label>
                <select className="form-select" value={form.skillOffered}
                  onChange={e => setForm({...form, skillOffered: e.target.value})} required>
                  <option value="">Select your skill</option>
                  {currentUser?.skillsOffered?.map(s => (
                    <option key={s.name} value={s.name}>{s.name}</option>
                  ))}
                  <option value="__custom">Other...</option>
                </select>
              </div>
              {form.skillOffered === '__custom' && (
                <div className="form-group">
                  <input className="form-input" placeholder="Enter skill name"
                    onChange={e => setForm({...form, skillOffered: e.target.value})}/>
                </div>
              )}
              <div className="form-group">
                <textarea className="form-textarea" rows={2} placeholder="Brief description..."
                  value={form.skillOfferedDesc}
                  onChange={e => setForm({...form, skillOfferedDesc: e.target.value})}/>
              </div>
            </div>
            <div className="exchange-icon-center">⇄</div>
            <div className="exchange-side">
              <div className="exchange-side-label">You'll learn</div>
              <div className="form-group">
                <label className="form-label">Skill you want *</label>
                <select className="form-select" value={form.skillWanted}
                  onChange={e => setForm({...form, skillWanted: e.target.value})} required>
                  <option value="">Select skill to learn</option>
                  {targetUser?.skillsOffered?.map(s => (
                    <option key={s.name} value={s.name}>{s.name}</option>
                  ))}
                  <option value="__custom">Other...</option>
                </select>
              </div>
              {form.skillWanted === '__custom' && (
                <div className="form-group">
                  <input className="form-input" placeholder="Enter skill name"
                    onChange={e => setForm({...form, skillWanted: e.target.value})}/>
                </div>
              )}
              <div className="form-group">
                <textarea className="form-textarea" rows={2} placeholder="Brief description..."
                  value={form.skillWantedDesc}
                  onChange={e => setForm({...form, skillWantedDesc: e.target.value})}/>
              </div>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Personal message (optional)</label>
            <textarea className="form-textarea" rows={3}
              placeholder={`Hi ${targetUser.name}! I'd love to exchange skills with you...`}
              value={form.message}
              onChange={e => setForm({...form, message: e.target.value})}/>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Sending...' : 'Send Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Profile() {
  const { id } = useParams();
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [profileData, setProfileData] = useState(null);
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showExchangeModal, setShowExchangeModal] = useState(false);
  const [exchangeSuccess, setExchangeSuccess] = useState(false);

  const isOwnProfile = id === currentUser?._id;

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`/api/users/${id}`);
      setProfileData(data.user);
      setRatings(data.ratings || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile, location.key]);

  if (loading) return <div className="page"><div className="loading-screen"><div className="spinner"></div></div></div>;
  if (!profileData) return <div className="page"><div className="empty-state"><h3>User not found</h3></div></div>;

  const initials = profileData.name?.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2) || '?';
  const levelColor = { Beginner: 'badge-green', Intermediate: 'badge-cyan', Advanced: 'badge-purple', Expert: 'badge-yellow' };

  return (
    <div className="page">
      {/* Profile Header */}
      <div className="profile-header">
        <div className="profile-header-bg"></div>
        <div className="profile-avatar-wrap">
          <div className="avatar avatar-xl profile-avatar">
            {profileData.profilePhoto
              ? <img src={profileData.profilePhoto} alt={profileData.name} className="avatar avatar-xl" />
              : initials
            }
          </div>
          {profileData.averageRating > 0 && (
            <div className="profile-rating-badge">
              <Star size={12} fill="currentColor" />
              {profileData.averageRating.toFixed(1)}
            </div>
          )}
        </div>
        <div className="profile-meta">
          <h1 className="profile-name">{profileData.name}</h1>
          {profileData.university && (
            <div className="profile-uni">
              <GraduationCap size={14}/>
              {profileData.university}{profileData.year ? ` · ${profileData.year}` : ''}
            </div>
          )}
          {profileData.bio && <p className="profile-bio">{profileData.bio}</p>}
          <div className="profile-stats">
            <div className="p-stat"><strong>{profileData.completedExchanges}</strong> Exchanges</div>
            <div className="p-stat-div"></div>
            <div className="p-stat"><strong>{profileData.totalRatings}</strong> Reviews</div>
            <div className="p-stat-div"></div>
            <div className="p-stat"><strong>{profileData.skillsOffered?.length || 0}</strong> Skills</div>
          </div>
        </div>
        <div className="profile-actions">
          {isOwnProfile ? (
            <Link to="/profile/edit" className="btn btn-secondary">
              <Edit size={16}/> Edit Profile
            </Link>
          ) : (
            <>
              <Link to={`/chat/${profileData._id}`} className="btn btn-secondary">
                <MessageSquare size={16}/> Message
              </Link>
              <button className="btn btn-primary" onClick={() => setShowExchangeModal(true)}>
                <ArrowLeftRight size={16}/> Request Exchange
              </button>
            </>
          )}
        </div>
      </div>

      {exchangeSuccess && (
        <div className="alert alert-success" style={{marginBottom:24}}>
          <CheckCircle size={16}/> Exchange request sent successfully!
        </div>
      )}

      <div className="profile-grid">
        {/* Skills Offered */}
        <div className="card">
          <h3 className="card-section-title">Skills I Can Teach</h3>
          {profileData.skillsOffered?.length === 0 ? (
            <p style={{color:'var(--text-secondary)', fontSize:'0.875rem'}}>No skills listed yet</p>
          ) : (
            <div className="skills-full-list">
              {profileData.skillsOffered.map((s, i) => (
                <div key={i} className="skill-full-item">
                  <div className="skill-full-top">
                    <span className="skill-full-name">{s.name}</span>
                    <span className={`badge ${levelColor[s.level] || 'badge-gray'}`}>{s.level}</span>
                  </div>
                  {s.category && <span style={{fontSize:'0.75rem', color:'var(--text-secondary)'}}>{s.category}</span>}
                  {s.description && <p className="skill-full-desc">{s.description}</p>}
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          {/* Skills Wanted */}
          <div className="card" style={{marginBottom:20}}>
            <h3 className="card-section-title">Skills I Want to Learn</h3>
            {profileData.skillsWanted?.length === 0 ? (
              <p style={{color:'var(--text-secondary)', fontSize:'0.875rem'}}>No skills listed</p>
            ) : (
              <div className="skills-row" style={{flexWrap:'wrap', gap:8}}>
                {profileData.skillsWanted.map((s, i) => (
                  <span key={i} className="skill-tag wanted">{s.name}</span>
                ))}
              </div>
            )}
          </div>

          {/* Ratings */}
          <div className="card">
            <h3 className="card-section-title">Reviews ({ratings.length})</h3>
            {ratings.length === 0 ? (
              <p style={{color:'var(--text-secondary)', fontSize:'0.875rem'}}>No reviews yet</p>
            ) : (
              <div className="reviews-list">
                {ratings.map(r => {
                  const raterInitials = r.rater?.name?.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2) || '?';
                  return (
                    <div key={r._id} className="review-item">
                      <div className="review-header">
                        <div className="review-user">
                          <div className="avatar avatar-sm">
                            {r.rater?.profilePhoto
                              ? <img src={r.rater.profilePhoto} alt={r.rater.name} className="avatar avatar-sm"/>
                              : raterInitials
                            }
                          </div>
                          <div>
                            <div className="review-name">{r.rater?.name}</div>
                            <StarRating value={r.score} />
                          </div>
                        </div>
                        <span className="review-date">{new Date(r.createdAt).toLocaleDateString()}</span>
                      </div>
                      {r.feedback && <p className="review-text">{r.feedback}</p>}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {showExchangeModal && (
        <ExchangeModal
          targetUser={profileData}
          currentUser={currentUser}
          onClose={() => setShowExchangeModal(false)}
          onSuccess={() => {
            setShowExchangeModal(false);
            setExchangeSuccess(true);
            setTimeout(() => setExchangeSuccess(false), 4000);
          }}
        />
      )}
    </div>
  );
}