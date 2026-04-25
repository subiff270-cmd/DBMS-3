import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, MapPin, Briefcase, GraduationCap } from 'lucide-react';
import { profileAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { CardSkeleton } from '../components/ui/LoadingSkeleton';

const AlumniDirectory = () => {
  const [alumni, setAlumni] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const navigate = useNavigate();

  const fetchAlumni = async (page = 1, searchTerm = '') => {
    setLoading(true);
    try {
      const res = await profileAPI.searchAlumni({ page, limit: 12, search: searchTerm });
      setAlumni(res.data.alumni);
      setPagination(res.data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlumni();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchAlumni(1, search);
  };

  const getInitials = (first: string, last: string) =>
    `${(first || '')[0] || ''}${(last || '')[0] || ''}`.toUpperCase();

  const avatarColors = [
    'linear-gradient(135deg, #6c5ce7, #a29bfe)',
    'linear-gradient(135deg, #00cec9, #81ecec)',
    'linear-gradient(135deg, #fd79a8, #fab1a0)',
    'linear-gradient(135deg, #ffd32a, #fdcb6e)',
    'linear-gradient(135deg, #6c5ce7, #00cec9)',
    'linear-gradient(135deg, #e17055, #fab1a0)',
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '6px' }}>Alumni Directory</h1>
          <p style={{ color: '#8888a0', fontSize: '14px' }}>{pagination.total} alumni in the network</p>
        </div>

        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '12px' }}>
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#8888a0' }} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field"
              style={{ paddingLeft: '40px', width: '280px' }}
              placeholder="Search by name, company..."
            />
          </div>
          <button type="submit" className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Filter size={14} /> Search
          </button>
        </form>
      </div>

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
          {[1, 2, 3, 4, 5, 6].map(i => <CardSkeleton key={i} />)}
        </div>
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
            {alumni.map((person, i) => (
              <motion.div
                key={person.id}
                className="glass-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => navigate(`/profile/${person.user_id}`)}
                style={{ padding: '24px', cursor: 'pointer', textAlign: 'center' }}
              >
                <div
                  className="avatar"
                  style={{
                    width: '64px', height: '64px', fontSize: '22px',
                    background: avatarColors[i % avatarColors.length],
                    margin: '0 auto 16px', borderRadius: '16px',
                  }}
                >
                  {getInitials(person.first_name, person.last_name)}
                </div>

                <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '4px' }}>
                  {person.first_name} {person.last_name}
                </h3>

                {person.headline && (
                  <p style={{ fontSize: '12px', color: '#8888a0', marginBottom: '16px', lineHeight: '1.4',
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {person.headline}
                  </p>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px', color: '#8888a0' }}>
                  {person.current_company && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'center' }}>
                      <Briefcase size={12} style={{ color: '#6c5ce7' }} />
                      {person.current_role} at {person.current_company}
                    </div>
                  )}
                  {person.location && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'center' }}>
                      <MapPin size={12} style={{ color: '#00cec9' }} />
                      {person.location}
                    </div>
                  )}
                  {person.graduation_year && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'center' }}>
                      <GraduationCap size={12} style={{ color: '#fd79a8' }} />
                      Class of {person.graduation_year} • {person.department}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '32px' }}>
              {Array.from({ length: pagination.pages }, (_, i) => (
                <button
                  key={i}
                  onClick={() => fetchAlumni(i + 1, search)}
                  className={pagination.page === i + 1 ? 'btn-primary' : 'btn-secondary'}
                  style={{ minWidth: '40px', padding: '8px 14px', fontSize: '13px' }}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </motion.div>
  );
};

export default AlumniDirectory;
