import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Camera, Plus, X, Save } from 'lucide-react';
import './EditProfile.css';

const CATEGORIES = ['Programming','Design','Music','Languages','Mathematics','Science','Writing','Business','Arts & Crafts','Sports','Cooking','Photography','Video Editing','Public Speaking','General'];
const LEVELS = ['Beginner','Intermediate','Advanced','Expert'];
const PRIORITIES = ['Low','Medium','High'];

export default function EditProfile() {
  const { user, updateUser, fetchUser } = useAuth();
  const navigate = useNavigate();
  const fileRef = useRef();

  const [form, setForm] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    university: user?.university || '',
    year: user?.year || '',
  });
  const [skillsOffered, setSkillsOffered] = useState(user?.skillsOffered || []);
  const [skillsWanted, setSkillsWanted] = useState(user?.skillsWanted || []);
  const [newOffered, setNewOffered] = useState({ name: '', category: 'General', level: 'Intermediate', description: '' });
  const [newWanted, setNewWanted] = useState({ name: '', category: 'General', priority: 'Medium' });
  const [loading, setLoading] = useState(false);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPhotoLoading(true);
    const formData = new FormData();
    formData.append('photo', file);
    try {
      const { data } = await axios.post('/api/users/upload-photo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      updateUser(data.user);
      setSuccess('Photo updated!');
    } catch (err) {
      setError('Failed to upload photo');
    } finally {
      setPhotoLoading(false);
    }
  };

  const addOffered = () => {
    if (!newOffered.name.trim()) return;
    setSkillsOffered([...skillsOffered, { ...newOffered, name: newOffered.name.trim() }]);
    setNewOffered({ name: '', category: 'General', level: 'Intermediate', description: '' });
  };

  const addWanted = () => {
    if (!newWanted.name.trim()) return;
    setSkillsWanted([...skillsWanted, { ...newWanted, name: newWanted.name.trim() }]);
    setNewWanted({ name: '', category: 'General', priority: 'Medium' });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    setLoading(true);
    try {
      const { data } = await axios.put('/api/users/me', { ...form, skillsOffered, skillsWanted });
      updateUser(data);
      await fetchUser(); // Re-fetch from server to ensure AuthContext has latest data
      setSuccess('Profile updated successfully!');
      setTimeout(() => navigate(`/profile/${data._id}`), 1200);
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  const initials = user?.name?.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2) || '?';

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Edit Profile</h1>
        <p className="page-subtitle">Update your information and skills</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <form onSubmit={handleSave}>
        <div className="edit-grid">
          {/* Left Column */}
          <div>
            {/* Photo */}
            <div className="card" style={{marginBottom:20}}>
              <h3 className="card-section-title">Profile Photo</h3>
              <div className="photo-upload-area">
                <div className="avatar avatar-xl edit-avatar">
                  {user?.profilePhoto
                    ? <img src={user.profilePhoto} alt={user.name} className="avatar avatar-xl" />
                    : initials
                  }
                </div>
                <div>
                  <button type="button" className="btn btn-secondary" onClick={() => fileRef.current.click()} disabled={photoLoading}>
                    <Camera size={16}/> {photoLoading ? 'Uploading...' : 'Change Photo'}
                  </button>
                  <p style={{marginTop:8, fontSize:'0.8rem', color:'var(--text-secondary)'}}>
                    JPG, PNG up to 5MB
                  </p>
                </div>
                <input type="file" ref={fileRef} hidden accept="image/*" onChange={handlePhotoUpload} />
              </div>
            </div>

            {/* Basic Info */}
            <div className="card" style={{marginBottom:20}}>
              <h3 className="card-section-title">Basic Information</h3>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input type="text" className="form-input" value={form.name}
                  onChange={e => setForm({...form, name: e.target.value})} required />
              </div>
              <div className="form-group">
                <label className="form-label">Bio</label>
                <textarea className="form-textarea" rows={3} placeholder="Tell others about yourself..."
                  value={form.bio} onChange={e => setForm({...form, bio: e.target.value})} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">University</label>
                  <input type="text" className="form-input" placeholder="Your university"
                    value={form.university} onChange={e => setForm({...form, university: e.target.value})} />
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
            </div>
          </div>

          {/* Right Column */}
          <div>
            {/* Skills Offered */}
            <div className="card" style={{marginBottom:20}}>
              <h3 className="card-section-title">Skills I Can Teach</h3>
              <div className="skills-edit-list">
                {skillsOffered.map((s, i) => (
                  <div key={i} className="skill-edit-item">
                    <div>
                      <span className="skill-edit-name">{s.name}</span>
                      <span className="skill-edit-meta"> · {s.level} · {s.category}</span>
                    </div>
                    <button type="button" className="btn btn-ghost btn-sm"
                      onClick={() => setSkillsOffered(skillsOffered.filter((_,j) => j !== i))}>
                      <X size={14}/>
                    </button>
                  </div>
                ))}
              </div>
              <div className="add-skill-form">
                <div className="form-row" style={{marginBottom:0}}>
                  <div className="form-group" style={{marginBottom:0}}>
                    <input className="form-input" placeholder="Skill name" value={newOffered.name}
                      onChange={e => setNewOffered({...newOffered, name: e.target.value})}
                      onKeyPress={e => e.key === 'Enter' && (e.preventDefault(), addOffered())} />
                  </div>
                  <div className="form-group" style={{marginBottom:0}}>
                    <select className="form-select" value={newOffered.level}
                      onChange={e => setNewOffered({...newOffered, level: e.target.value})}>
                      {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-group" style={{marginTop:10, marginBottom:0}}>
                  <select className="form-select" value={newOffered.category}
                    onChange={e => setNewOffered({...newOffered, category: e.target.value})}>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <button type="button" className="btn btn-secondary btn-sm" style={{marginTop:10}} onClick={addOffered}>
                  <Plus size={14}/> Add Skill
                </button>
              </div>
            </div>

            {/* Skills Wanted */}
            <div className="card" style={{marginBottom:20}}>
              <h3 className="card-section-title">Skills I Want to Learn</h3>
              <div className="skills-edit-tags">
                {skillsWanted.map((s, i) => (
                  <span key={i} className="skill-tag wanted">
                    {s.name}
                    <button type="button" style={{background:'none',border:'none',cursor:'pointer',color:'inherit',padding:0,display:'flex'}}
                      onClick={() => setSkillsWanted(skillsWanted.filter((_,j) => j !== i))}>
                      <X size={11}/>
                    </button>
                  </span>
                ))}
              </div>
              <div className="add-skill-form">
                <div className="form-row" style={{marginBottom:0}}>
                  <div className="form-group" style={{marginBottom:0}}>
                    <input className="form-input" placeholder="Skill you want to learn" value={newWanted.name}
                      onChange={e => setNewWanted({...newWanted, name: e.target.value})}
                      onKeyPress={e => e.key === 'Enter' && (e.preventDefault(), addWanted())} />
                  </div>
                  <div className="form-group" style={{marginBottom:0}}>
                    <select className="form-select" value={newWanted.priority}
                      onChange={e => setNewWanted({...newWanted, priority: e.target.value})}>
                      {PRIORITIES.map(p => <option key={p} value={p}>{p} Priority</option>)}
                    </select>
                  </div>
                </div>
                <button type="button" className="btn btn-secondary btn-sm" style={{marginTop:10}} onClick={addWanted}>
                  <Plus size={14}/> Add Skill
                </button>
              </div>
            </div>
          </div>
        </div>

        <div style={{display:'flex', justifyContent:'flex-end', gap:12}}>
          <button type="button" className="btn btn-secondary" onClick={() => navigate(`/profile/${user._id}`)}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            <Save size={16}/> {loading ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}