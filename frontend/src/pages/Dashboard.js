import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { ArrowRight, Star, ArrowLeftRight, CheckCircle, Clock, Plus } from 'lucide-react';
import './Dashboard.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
const getPhotoUrl = (photo) => {
  if (!photo) return null;
  if (photo.startsWith('http')) return photo;
  return `${API_URL}${photo}`;
};

export default function Dashboard() {
  const { user } = useAuth();
  const [exchanges, setExchanges] = useState([]);
  const [recentUsers, setRecentUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [exchRes, usersRes] = await Promise.all([
          axios.get('/api/exchanges'),
          axios.get('/api/users?limit=4')
        ]);
        setExchanges(exchRes.data.slice(0, 5));
        setRecentUsers(usersRes.data.users || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2) || '??';
  const pending = exchanges.filter(e => e.status === 'pending').length;
  const accepted = exchanges.filter(e => e.status === 'accepted').length;

  const stats = [
    { label: 'Completed', value: user?.completedExchanges || 0, icon: <CheckCircle size={20}/>, color: 'var(--success)' },
    { label: 'Pending', value: pending, icon: <Clock size={20}/>, color: 'var(--warning)' },
    { label: 'Active', value: accepted, icon: <ArrowLeftRight size={20}/>, color: 'var(--accent2)' },
    { label: 'Rating', value: user?.averageRating ? user.averageRating.toFixed(1) : '—', icon: <Star size={20}/>, color: '#f59e0b' },
  ];

  const statusBadge = (status) => {
    const map = { pending: 'badge-yellow', accepted: 'badge-green', rejected: 'badge-red', completed: 'badge-cyan', cancelled: 'badge-gray' };
    return <span className={`badge ${map[status] || 'badge-gray'}`}>{status}</span>;
  };

  if (loading) return <div className="page"><div className="loading-screen"><div className="spinner"></div></div></div>;

  return (
    <div className="page">
      {/* Welcome Banner */}
      <div className="welcome-banner">
        <div className="welcome-glow"></div>
        <div className="welcome-left">
          <div className="avatar avatar-lg">
            {user?.profilePhoto
              ? <img src={getPhotoUrl(user.profilePhoto)} alt={user.name} className="avatar avatar-lg" />
              : initials
            }
          </div>
          <div>
            <h1 className="welcome-name">Hey, {user?.name?.split(' ')[0]}! 👋</h1>
            <p className="welcome-sub">
              {user?.college
                ? user.college
                : user?.university
                  ? `${user.university}${user.year ? ` · ${user.year}` : ''}`
                  : 'Welcome to SkillSwap'}
            </p>
            {user?.college && user?.university && (
              <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', margin: '2px 0 4px' }}>
                {user.university}{user.year ? ` · ${user.year}` : ''}
              </p>
            )}
            <div className="welcome-skills">
              {user?.skillsOffered?.slice(0,3).map(s => (
                <span key={s.name} className="skill-tag offered">{s.name}</span>
              ))}
              {user?.skillsOffered?.length === 0 && (
                <Link to="/profile/edit" className="skill-tag" style={{cursor:'pointer'}}>
                  <Plus size={12}/> Add skills
                </Link>
              )}
            </div>
          </div>
        </div>
        <Link to="/marketplace" className="btn btn-primary">
          Browse Skills <ArrowRight size={16}/>
        </Link>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {stats.map(s => (
          <div key={s.label} className="stat-card">
            <div className="stat-icon" style={{ color: s.color, background: `${s.color}20` }}>
              {s.icon}
            </div>
            <div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-grid">
        {/* Recent Exchanges */}
        <div className="card">
          <div className="card-top">
            <h3 className="card-title">Recent Exchanges</h3>
            <Link to="/exchanges" className="btn btn-ghost btn-sm">View all <ArrowRight size={14}/></Link>
          </div>
          {exchanges.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🔄</div>
              <h3>No exchanges yet</h3>
              <p>Browse the marketplace to find skill partners</p>
            </div>
          ) : (
            <div className="exchange-list">
              {exchanges.map(ex => {
                const isRequester = ex.requester?._id?.toString() === user?._id?.toString();
                const other = isRequester ? ex.recipient : ex.requester;
                const otherInitials = other?.name?.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2) || '?';
                return (
                  <Link key={ex._id} to={`/exchanges/${ex._id}`} className="exchange-item">
                    <div className="avatar avatar-sm">
                      {other?.profilePhoto
                        ? <img src={getPhotoUrl(other.profilePhoto)} alt={other.name} className="avatar avatar-sm" />
                        : otherInitials
                      }
                    </div>
                    <div className="exchange-info">
                      <div className="exchange-name">{other?.name}</div>
                      <div className="exchange-skills">
                        {isRequester ? ex.skillOffered?.name : ex.skillWanted?.name}
                        <span className="exchange-arrow">⇄</span>
                        {isRequester ? ex.skillWanted?.name : ex.skillOffered?.name}
                      </div>
                    </div>
                    {statusBadge(ex.status)}
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Discover Students */}
        <div className="card">
          <div className="card-top">
            <h3 className="card-title">Discover Students</h3>
            <Link to="/marketplace" className="btn btn-ghost btn-sm">See all <ArrowRight size={14}/></Link>
          </div>
          <div className="student-list">
            {recentUsers.map(u => {
              const uInitials = u.name?.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2) || '?';
              return (
                <Link key={u._id} to={`/profile/${u._id}`} className="student-item">
                  <div className="avatar avatar-sm">
                    {u.profilePhoto
                      ? <img src={getPhotoUrl(u.profilePhoto)} alt={u.name} className="avatar avatar-sm" />
                      : uInitials
                    }
                  </div>
                  <div className="student-info">
                    <div className="student-name">{u.name}</div>
                    <div className="student-skills">
                      {u.skillsOffered?.slice(0,2).map(s => (
                        <span key={s.name} className="skill-tag offered" style={{fontSize:'0.7rem', padding:'2px 8px'}}>{s.name}</span>
                      ))}
                    </div>
                  </div>
                  {u.averageRating > 0 && (
                    <div className="student-rating">
                      <Star size={12} fill="currentColor" />
                      {u.averageRating.toFixed(1)}
                    </div>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Quick actions if no skills */}
      {(user?.skillsOffered?.length === 0 || user?.skillsWanted?.length === 0) && (
        <div className="setup-banner">
          <div>
            <h3>Complete Your Profile</h3>
            <p>Add your skills to get matched with the right students</p>
          </div>
          <Link to="/profile/edit" className="btn btn-primary">
            Setup Profile <ArrowRight size={16}/>
          </Link>
        </div>
      )}
    </div>
  );
}