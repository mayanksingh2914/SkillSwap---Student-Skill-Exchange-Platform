import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { ArrowLeft, Star, CheckCircle, MessageSquare } from 'lucide-react';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
const getPhotoUrl = (photo) => {
  if (!photo) return null;
  if (photo.startsWith('http')) return photo;
  return `${API_URL}${photo}`;
};

function StarPicker({ value, onChange }) {
  const [hover, setHover] = useState(0);
  return (
    <div style={{ display: 'flex', gap: 4, cursor: 'pointer' }}>
      {[1,2,3,4,5].map(i => (
        <Star
          key={i}
          size={28}
          fill={(hover || value) >= i ? 'currentColor' : 'none'}
          color={(hover || value) >= i ? 'var(--warning)' : 'var(--border)'}
          onMouseEnter={() => setHover(i)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange(i)}
        />
      ))}
    </div>
  );
}

export default function ExchangeDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [exchange, setExchange] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState({ score: 0, feedback: '', categories: { communication: 0, skillLevel: 0, reliability: 0 } });
  const [ratingSubmitting, setRatingSubmitting] = useState(false);
  const [ratingDone, setRatingDone] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchExchange = async () => {
      try {
        const { data } = await axios.get(`/api/exchanges/${id}`);
        setExchange(data);
      } catch { navigate('/exchanges'); }
      finally { setLoading(false); }
    };
    fetchExchange();
  }, [id]);

  const handleStatusUpdate = async (status) => {
    try {
      const { data } = await axios.put(`/api/exchanges/${id}/status`, { status });
      setExchange(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update');
    }
  };

  const handleRating = async (e) => {
    e.preventDefault();
    if (rating.score === 0) { setError('Please select a rating'); return; }
    setRatingSubmitting(true);
    try {
      await axios.post('/api/ratings', { exchangeId: id, ...rating });
      setRatingDone(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit rating');
    } finally {
      setRatingSubmitting(false);
    }
  };

  if (loading) return <div className="page"><div className="loading-screen"><div className="spinner"></div></div></div>;
  if (!exchange) return null;

  const isRequester = exchange.requester?._id?.toString() === user?._id?.toString();
  const other = isRequester ? exchange.recipient : exchange.requester;
  const otherInitials = other?.name?.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2) || '?';

  const canAccept = !isRequester && exchange.status === 'pending';
  const canComplete = exchange.status === 'accepted';
  const canCancel = isRequester && exchange.status === 'pending';
  const alreadyRated = (isRequester && exchange.requesterRated) || (!isRequester && exchange.recipientRated);
  const canRate = exchange.status === 'completed' && !alreadyRated;

  const statusColors = {
    pending: 'var(--warning)', accepted: 'var(--success)',
    rejected: 'var(--danger)', completed: 'var(--accent3)', cancelled: 'var(--text-secondary)'
  };

  return (
    <div className="page">
      <Link to="/exchanges" className="btn btn-ghost" style={{marginBottom:24, paddingLeft:0}}>
        <ArrowLeft size={16}/> Back to Exchanges
      </Link>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Status Header */}
      <div className="card" style={{marginBottom:20}}>
        <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:12}}>
          <div>
            <div style={{display:'flex', alignItems:'center', gap:10, marginBottom:8}}>
              <div style={{width:10, height:10, borderRadius:'50%', background: statusColors[exchange.status]}}></div>
              <span style={{fontFamily:'Syne', fontWeight:700, textTransform:'capitalize', fontSize:'1rem'}}>
                {exchange.status}
              </span>
            </div>
            <div style={{color:'var(--text-secondary)', fontSize:'0.85rem'}}>
              Created {new Date(exchange.createdAt).toLocaleDateString('en-US', {month:'long', day:'numeric', year:'numeric'})}
            </div>
          </div>
          <div style={{display:'flex', gap:10}}>
            {canAccept && (
              <>
                <button className="btn btn-success" onClick={() => handleStatusUpdate('accepted')}>
                  <CheckCircle size={16}/> Accept
                </button>
                <button className="btn btn-danger" onClick={() => handleStatusUpdate('rejected')}>
                  Reject
                </button>
              </>
            )}
            {canComplete && (
              <button className="btn btn-primary" onClick={() => handleStatusUpdate('completed')}>
                <CheckCircle size={16}/> Mark Complete
              </button>
            )}
            {canCancel && (
              <button className="btn btn-danger" onClick={() => handleStatusUpdate('cancelled')}>Cancel Request</button>
            )}
            <Link to={`/chat/${other?._id}`} className="btn btn-secondary">
              <MessageSquare size={16}/> Message
            </Link>
          </div>
        </div>
      </div>

      <div className="grid-2">
        {/* Exchange Details */}
        <div>
          <div className="card" style={{marginBottom:20}}>
            <h3 className="card-section-title">Exchange Details</h3>
            <div style={{display:'grid', gridTemplateColumns:'1fr auto 1fr', gap:16, alignItems:'center'}}>
              <div style={{padding:'16px', background:'rgba(124,58,237,0.08)', border:'1px solid rgba(124,58,237,0.2)', borderRadius:'var(--radius-sm)'}}>
                <div style={{fontSize:'0.7rem', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.06em', color:'var(--text-secondary)', marginBottom:6}}>
                  {isRequester ? 'You Teach' : `${other?.name?.split(' ')[0]} Teaches`}
                </div>
                <div style={{fontFamily:'Syne', fontWeight:700, fontSize:'1rem', marginBottom:4}}>{exchange.skillOffered?.name}</div>
                {exchange.skillOffered?.description && (
                  <div style={{fontSize:'0.8rem', color:'var(--text-secondary)'}}>{exchange.skillOffered.description}</div>
                )}
              </div>
              <div style={{fontSize:'1.5rem', color:'var(--accent2)', textAlign:'center'}}>⇄</div>
              <div style={{padding:'16px', background:'rgba(6,182,212,0.08)', border:'1px solid rgba(6,182,212,0.2)', borderRadius:'var(--radius-sm)'}}>
                <div style={{fontSize:'0.7rem', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.06em', color:'var(--text-secondary)', marginBottom:6}}>
                  {isRequester ? 'You Learn' : `${other?.name?.split(' ')[0]} Learns`}
                </div>
                <div style={{fontFamily:'Syne', fontWeight:700, fontSize:'1rem', marginBottom:4}}>{exchange.skillWanted?.name}</div>
                {exchange.skillWanted?.description && (
                  <div style={{fontSize:'0.8rem', color:'var(--text-secondary)'}}>{exchange.skillWanted.description}</div>
                )}
              </div>
            </div>
            {exchange.message && (
              <div style={{marginTop:16, padding:'12px 16px', background:'var(--bg-card2)', borderLeft:'3px solid var(--accent)', borderRadius:'0 var(--radius-sm) var(--radius-sm) 0', fontSize:'0.9rem', fontStyle:'italic', color:'var(--text-secondary)'}}>
                "{exchange.message}"
              </div>
            )}
          </div>

          {/* Rating Section */}
          {canRate && !ratingDone && (
            <div className="card">
              <h3 className="card-section-title">Rate This Exchange</h3>
              <form onSubmit={handleRating}>
                <div className="form-group">
                  <label className="form-label">Overall Rating</label>
                  <StarPicker value={rating.score} onChange={v => setRating({...rating, score: v})} />
                </div>
                <div style={{display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:12, marginBottom:20}}>
                  {[['communication','Communication'],['skillLevel','Skill Level'],['reliability','Reliability']].map(([key, label]) => (
                    <div key={key}>
                      <label className="form-label" style={{marginBottom:6}}>{label}</label>
                      <StarPicker value={rating.categories[key]}
                        onChange={v => setRating({...rating, categories: {...rating.categories, [key]: v}})} />
                    </div>
                  ))}
                </div>
                <div className="form-group">
                  <label className="form-label">Feedback (optional)</label>
                  <textarea className="form-textarea" rows={3} placeholder="Share your experience..."
                    value={rating.feedback} onChange={e => setRating({...rating, feedback: e.target.value})} />
                </div>
                <button type="submit" className="btn btn-primary" disabled={ratingSubmitting}>
                  <Star size={16}/> {ratingSubmitting ? 'Submitting...' : 'Submit Rating'}
                </button>
              </form>
            </div>
          )}

          {(alreadyRated || ratingDone) && exchange.status === 'completed' && (
            <div className="card" style={{background:'rgba(16,185,129,0.08)', border:'1px solid rgba(16,185,129,0.2)'}}>
              <div style={{display:'flex', alignItems:'center', gap:10, color:'var(--success)'}}>
                <CheckCircle size={20}/>
                <span style={{fontWeight:600}}>You've rated this exchange!</span>
              </div>
            </div>
          )}
        </div>

        {/* Partner Info */}
        <div className="card" style={{height:'fit-content'}}>
          <h3 className="card-section-title">Exchange Partner</h3>
          <Link to={`/profile/${other?._id}`} style={{display:'flex', alignItems:'center', gap:14, textDecoration:'none', color:'var(--text-primary)', padding:'14px', background:'var(--bg-card2)', borderRadius:'var(--radius-sm)', border:'1px solid var(--border)', transition:'all 0.2s', marginBottom:16}}
            onMouseEnter={e => e.currentTarget.style.borderColor='var(--border-hover)'}
            onMouseLeave={e => e.currentTarget.style.borderColor='var(--border)'}
          >
            <div className="avatar avatar-lg">
              {other?.profilePhoto
                ? <img src={getPhotoUrl(other.profilePhoto)} alt={other.name} className="avatar avatar-lg" />
                : otherInitials
              }
            </div>
            <div>
              <div style={{fontFamily:'Syne', fontWeight:700, fontSize:'1rem', marginBottom:4}}>{other?.name}</div>
              {other?.university && <div style={{fontSize:'0.8rem', color:'var(--text-secondary)'}}>{other.university}</div>}
            </div>
          </Link>
          <div style={{display:'flex', flexDirection:'column', gap:6}}>
            <div style={{fontSize:'0.8rem', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.06em', color:'var(--text-secondary)', marginBottom:4}}>Their Skills</div>
            {other?.skillsOffered?.slice(0,5).map(s => (
              <span key={s.name} className="skill-tag offered">{s.name}</span>
            ))}
          </div>
          <Link to={`/chat/${other?._id}`} className="btn btn-secondary w-full" style={{marginTop:16, justifyContent:'center'}}>
            <MessageSquare size={16}/> Message {other?.name?.split(' ')[0]}
          </Link>
        </div>
      </div>
    </div>
  );
}
