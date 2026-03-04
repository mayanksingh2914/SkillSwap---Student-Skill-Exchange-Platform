import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Search, Filter, Star, GraduationCap, ArrowRight, X } from 'lucide-react';
import './Marketplace.css';

const CATEGORIES = ['All','Programming','Design','Music','Languages','Mathematics','Science','Writing','Business','Arts & Crafts','Sports','Cooking','Photography','Video Editing','Public Speaking'];

export default function Marketplace() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12 };
      if (search) params.search = search;
      if (category !== 'All') params.category = category;
      const { data } = await axios.get('/api/users', { params });
      setUsers(data.users);
      setTotalPages(data.pages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, category, page]);

  useEffect(() => {
    const timer = setTimeout(fetchUsers, 400);
    return () => clearTimeout(timer);
  }, [fetchUsers]);

  useEffect(() => { setPage(1); }, [search, category]);

  const getInitials = (name) => name?.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2) || '?';

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Skill Marketplace</h1>
        <p className="page-subtitle">Discover students and find your perfect skill exchange partner</p>
      </div>

      {/* Search & Filters */}
      <div className="market-filters">
        <div className="search-wrap">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search by name, university, or skill..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && (
            <button className="search-clear" onClick={() => setSearch('')}><X size={14}/></button>
          )}
        </div>
        <div className="filter-btn-wrap">
          <Filter size={16}/>
          <span>Filters</span>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="category-scroll">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            className={`cat-btn ${category === cat ? 'active' : ''}`}
            onClick={() => setCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="market-loading">
          {[...Array(8)].map((_, i) => <div key={i} className="user-card skeleton" />)}
        </div>
      ) : users.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🔍</div>
          <h3>No students found</h3>
          <p>Try a different search or category</p>
        </div>
      ) : (
        <>
          <div className="market-grid">
            {users.map(u => (
              <Link key={u._id} to={`/profile/${u._id}`} className="user-card">
                <div className="user-card-header">
                  <div className="avatar avatar-lg">
                    {u.profilePhoto
                      ? <img src={u.profilePhoto} alt={u.name} className="avatar avatar-lg" />
                      : getInitials(u.name)
                    }
                  </div>
                  {u.averageRating > 0 && (
                    <div className="user-rating">
                      <Star size={12} fill="currentColor" />
                      {u.averageRating.toFixed(1)}
                    </div>
                  )}
                </div>
                <h3 className="user-name">{u.name}</h3>
                {u.university && (
                  <div className="user-uni">
                    <GraduationCap size={12}/> {u.university}
                    {u.year ? ` · ${u.year}` : ''}
                  </div>
                )}
                {u.bio && <p className="user-bio">{u.bio}</p>}

                {u.skillsOffered?.length > 0 && (
                  <div className="user-skills-section">
                    <div className="skills-label">Teaches</div>
                    <div className="skills-row">
                      {u.skillsOffered.slice(0,3).map(s => (
                        <span key={s.name} className="skill-tag offered">{s.name}</span>
                      ))}
                      {u.skillsOffered.length > 3 && (
                        <span className="skill-tag">+{u.skillsOffered.length - 3}</span>
                      )}
                    </div>
                  </div>
                )}
                {u.skillsWanted?.length > 0 && (
                  <div className="user-skills-section">
                    <div className="skills-label">Wants to learn</div>
                    <div className="skills-row">
                      {u.skillsWanted.slice(0,3).map(s => (
                        <span key={s.name} className="skill-tag wanted">{s.name}</span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="user-card-footer">
                  <span className="exchanges-badge">{u.completedExchanges} exchanges</span>
                  <span className="view-profile">View Profile <ArrowRight size={12}/></span>
                </div>
              </Link>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pagination">
              <button className="btn btn-secondary btn-sm" onClick={() => setPage(p => p-1)} disabled={page === 1}>
                Previous
              </button>
              <span className="page-info">{page} / {totalPages}</span>
              <button className="btn btn-secondary btn-sm" onClick={() => setPage(p => p+1)} disabled={page === totalPages}>
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
