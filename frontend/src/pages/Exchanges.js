import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { ArrowRight, Clock, CheckCircle, XCircle, ArrowLeftRight, Star } from 'lucide-react';
import './Exchanges.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
const getPhotoUrl = (photo) => {
  if (!photo) return null;
  if (photo.startsWith('http')) return photo;
  return `${API_URL}${photo}`;
};

const STATUS_TABS = ['all','pending','accepted','completed','rejected'];

function StatusBadge({ status }) {
  const map = {
    pending: ['badge-yellow', <Clock size={10}/>],
    accepted: ['badge-green', <CheckCircle size={10}/>],
    rejected: ['badge-red', <XCircle size={10}/>],
    completed: ['badge-cyan', <CheckCircle size={10}/>],
    cancelled: ['badge-gray', <XCircle size={10}/>],
  };
  const [cls, icon] = map[status] || ['badge-gray', null];
  return <span className={`badge ${cls}`} style={{display:'flex',alignItems:'center',gap:4}}>{icon}{status}</span>;
}

export default function Exchanges() {
  const { user } = useAuth();
  const [exchanges, setExchanges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  const fetchExchanges = async () => {
    setLoading(true);
    try {
      const params = {};
      if (activeTab !== 'all') params.status = activeTab;
      if (typeFilter !== 'all') params.type = typeFilter;
      const { data } = await axios.get('/api/exchanges', { params });
      setExchanges(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchExchanges(); }, [activeTab, typeFilter]);

  const handleStatusUpdate = async (id, status) => {
    try {
      await axios.put(`/api/exchanges/${id}/status`, { status });
      fetchExchanges();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update');
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Exchanges</h1>
        <p className="page-subtitle">Manage your skill exchange requests and ongoing sessions</p>
      </div>

      {/* Filters */}
      <div className="exchanges-filters">
        <div className="tabs">
          {STATUS_TABS.map(t => (
            <button key={t} className={`tab ${activeTab === t ? 'active' : ''}`}
              onClick={() => setActiveTab(t)}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
        <div className="type-filter">
          {['all','sent','received'].map(t => (
            <button key={t} className={`type-btn ${typeFilter === t ? 'active' : ''}`}
              onClick={() => setTypeFilter(t)}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div style={{textAlign:'center',padding:'60px', color:'var(--text-secondary)'}}>
          <div className="spinner" style={{margin:'0 auto'}}></div>
        </div>
      ) : exchanges.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><ArrowLeftRight size={40} opacity={0.3}/></div>
          <h3>No exchanges found</h3>
          <p>Browse the marketplace to find skill exchange partners</p>
          <Link to="/marketplace" className="btn btn-primary" style={{marginTop:16}}>
            Browse Marketplace <ArrowRight size={16}/>
          </Link>
        </div>
      ) : (
        <div className="exchanges-list">
          {exchanges.map(ex => {
            const isRequester = ex.requester?._id?.toString() === user?._id?.toString();
            const other = isRequester ? ex.recipient : ex.requester;
            const otherInitials = other?.name?.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2) || '?';
            const canAccept = !isRequester && ex.status === 'pending';
            const canComplete = ex.status === 'accepted';
            const canCancel = isRequester && ex.status === 'pending';

            return (
              <div key={ex._id} className="exchange-card">
                <div className="exchange-card-header">
                  <div className="exchange-user-wrap">
                    <div className="avatar avatar-md">
                      {other?.profilePhoto
                        ? <img src={getPhotoUrl(other.profilePhoto)} alt={other.name} className="avatar avatar-md"/>
                        : otherInitials
                      }
                    </div>
                    <div>
                      <div className="exchange-partner-name">{other?.name}</div>
                      <div className="exchange-partner-uni">{other?.university}</div>
                    </div>
                  </div>
                  <div className="exchange-card-right">
                    <StatusBadge status={ex.status} />
                    <span className="exchange-dir-badge">{isRequester ? 'Sent' : 'Received'}</span>
                  </div>
                </div>

                <div className="exchange-skills-wrap">
                  <div className="exchange-skill-block offered">
                    <div className="exchange-block-label">You offer</div>
                    <div className="exchange-block-skill">{ex.skillOffered?.name}</div>
                    {ex.skillOffered?.description && (
                      <div className="exchange-block-desc">{ex.skillOffered.description}</div>
                    )}
                  </div>
                  <div className="exchange-swap-icon">⇄</div>
                  <div className="exchange-skill-block wanted">
                    <div className="exchange-block-label">You learn</div>
                    <div className="exchange-block-skill">{ex.skillWanted?.name}</div>
                    {ex.skillWanted?.description && (
                      <div className="exchange-block-desc">{ex.skillWanted.description}</div>
                    )}
                  </div>
                </div>

                {ex.message && (
                  <div className="exchange-message">
                    <span className="exchange-message-label">Message:</span> {ex.message}
                  </div>
                )}

                <div className="exchange-card-footer">
                  <span className="exchange-date">
                    {new Date(ex.createdAt).toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' })}
                  </span>
                  <div className="exchange-actions">
                    <Link to={`/exchanges/${ex._id}`} className="btn btn-ghost btn-sm">
                      Details <ArrowRight size={12}/>
                    </Link>
                    {canAccept && (
                      <>
                        <button className="btn btn-success btn-sm"
                          onClick={() => handleStatusUpdate(ex._id, 'accepted')}>Accept</button>
                        <button className="btn btn-danger btn-sm"
                          onClick={() => handleStatusUpdate(ex._id, 'rejected')}>Reject</button>
                      </>
                    )}
                    {canComplete && (
                      <button className="btn btn-primary btn-sm"
                        onClick={() => handleStatusUpdate(ex._id, 'completed')}>
                        <CheckCircle size={14}/> Mark Complete
                      </button>
                    )}
                    {canCancel && (
                      <button className="btn btn-danger btn-sm"
                        onClick={() => handleStatusUpdate(ex._id, 'cancelled')}>Cancel</button>
                    )}
                    {ex.status === 'completed' && (
                      <Link to={`/exchanges/${ex._id}`} className="btn btn-secondary btn-sm">
                        <Star size={14}/> Rate
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
