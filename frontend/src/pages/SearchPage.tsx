import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search as SearchIcon, Users, Building, Code, MapPin, Briefcase, GraduationCap } from 'lucide-react';
import { profileAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';

const SearchPage = () => {
  const [query, setQuery] = useState('');
  const [company, setCompany] = useState('');
  const [skill, setSkill] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const navigate = useNavigate();

  const handleSearch = async (page = 1) => {
    setLoading(true);
    setSearched(true);
    try {
      const params: any = { page, limit: 12 };
      if (query) params.search = query;
      if (company) params.company = company;
      if (skill) params.skill = skill;

      const res = await profileAPI.searchAlumni(params);
      setResults(res.data.alumni);
      setPagination(res.data.pagination);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const getInitials = (first: string, last: string) =>
    `${(first || '')[0] || ''}${(last || '')[0] || ''}`.toUpperCase();

  const avatarColors = [
    'linear-gradient(135deg, #6c5ce7, #a29bfe)',
    'linear-gradient(135deg, #00cec9, #81ecec)',
    'linear-gradient(135deg, #fd79a8, #fab1a0)',
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '6px' }}>Search & Discover</h1>
        <p style={{ color: '#8888a0', fontSize: '14px' }}>Find alumni by name, company, or skills</p>
      </div>

      {/* Search Form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card"
        style={{ padding: '24px', marginBottom: '28px' }}
      >
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '16px' }}>
          <div>
            <label style={{ fontSize: '12px', color: '#8888a0', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '6px' }}>
              <Users size={12} /> Name
            </label>
            <input value={query} onChange={(e) => setQuery(e.target.value)} className="input-field" placeholder="Search by name..." />
          </div>
          <div>
            <label style={{ fontSize: '12px', color: '#8888a0', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '6px' }}>
              <Building size={12} /> Company
            </label>
            <input value={company} onChange={(e) => setCompany(e.target.value)} className="input-field" placeholder="Filter by company..." />
          </div>
          <div>
            <label style={{ fontSize: '12px', color: '#8888a0', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '6px' }}>
              <Code size={12} /> Skill
            </label>
            <input value={skill} onChange={(e) => setSkill(e.target.value)} className="input-field" placeholder="Filter by skill..." />
          </div>
        </div>
        <button
          onClick={() => handleSearch(1)}
          className="btn-primary"
          disabled={loading}
          style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
        >
          <SearchIcon size={14} /> {loading ? 'Searching...' : 'Search Alumni'}
        </button>
      </motion.div>

      {/* Results */}
      {searched && (
        <div>
          <p style={{ color: '#8888a0', fontSize: '13px', marginBottom: '16px' }}>
            {pagination.total} result{pagination.total !== 1 ? 's' : ''} found
          </p>

          {results.length === 0 ? (
            <div className="glass-card" style={{ padding: '60px', textAlign: 'center' }}>
              <SearchIcon size={48} style={{ color: '#8888a0', opacity: 0.3, marginBottom: '16px' }} />
              <p style={{ color: '#8888a0' }}>No alumni found matching your criteria</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {results.map((person, i) => (
                <motion.div
                  key={person.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="glass-card"
                  onClick={() => navigate(`/profile/${person.user_id}`)}
                  style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px', cursor: 'pointer' }}
                >
                  <div className="avatar" style={{
                    width: '52px', height: '52px', fontSize: '20px',
                    background: avatarColors[i % avatarColors.length],
                    borderRadius: '14px',
                  }}>
                    {getInitials(person.first_name, person.last_name)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: '16px' }}>{person.first_name} {person.last_name}</div>
                    {person.headline && <div style={{ fontSize: '13px', color: '#8888a0', marginTop: '2px' }}>{person.headline}</div>}
                    <div style={{ display: 'flex', gap: '16px', marginTop: '6px', fontSize: '12px', color: '#8888a0', flexWrap: 'wrap' }}>
                      {person.current_company && <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Briefcase size={11} color="#6c5ce7" /> {person.current_role} at {person.current_company}</span>}
                      {person.location && <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><MapPin size={11} color="#00cec9" /> {person.location}</span>}
                      {person.graduation_year && <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><GraduationCap size={11} color="#fd79a8" /> Class of {person.graduation_year}</span>}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {pagination.pages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '28px' }}>
              {Array.from({ length: pagination.pages }, (_, i) => (
                <button key={i} onClick={() => handleSearch(i + 1)} className={pagination.page === i + 1 ? 'btn-primary' : 'btn-secondary'} style={{ minWidth: '40px', padding: '8px 14px', fontSize: '13px' }}>
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
};

export default SearchPage;
