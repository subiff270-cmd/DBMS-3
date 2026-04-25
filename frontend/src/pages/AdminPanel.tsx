import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Shield, Users, UserX, Search, ChevronDown,
  TrendingUp, Link2, Briefcase, Building, BarChart3, Download
} from 'lucide-react';
import { adminAPI } from '../services/api';
import { PageLoader } from '../components/ui/LoadingSkeleton';

const AdminPanel = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [insights, setInsights] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [tab, setTab] = useState<'users' | 'insights'>('users');

  const fetchUsers = async (page = 1, searchTerm = '') => {
    try {
      const res = await adminAPI.getUsers({ page, limit: 20, search: searchTerm });
      setUsers(res.data.users);
      setPagination(res.data.pagination);
    } catch (err) { console.error(err); }
  };

  const fetchInsights = async () => {
    try {
      const res = await adminAPI.getInsights();
      setInsights(res.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    Promise.all([fetchUsers(), fetchInsights()]).finally(() => setLoading(false));
  }, []);

  const handleToggleBlock = async (userId: string) => {
    try {
      await adminAPI.toggleBlock(userId);
      fetchUsers(pagination.page, search);
    } catch (err) { console.error(err); }
  };

  const handleDelete = async (userId: string) => {
    if (!confirm('Delete this user permanently?')) return;
    try {
      await adminAPI.deleteUser(userId);
      fetchUsers(pagination.page, search);
      fetchInsights();
    } catch (err) { console.error(err); }
  };

  const handleRoleChange = async (userId: string, role: string) => {
    try {
      await adminAPI.changeRole(userId, role);
      fetchUsers(pagination.page, search);
    } catch (err) { console.error(err); }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchUsers(1, search);
  };

  const getInitials = (first: string, last: string) =>
    `${(first || '?')[0]}${(last || '')[0] || ''}`.toUpperCase();

  const exportToCSV = () => {
    if (!users || users.length === 0) return;
    
    const headers = ['ID', 'First Name', 'Last Name', 'Email', 'Role', 'Status', 'Joined Date'];
    const csvContent = [
      headers.join(','),
      ...users.map(u => 
        [u.id, u.first_name, u.last_name, u.email, u.role, u.is_blocked ? 'Blocked' : 'Active', new Date(u.created_at).toLocaleDateString()]
        .map(field => `"${field}"`).join(',')
      )
    ].join('\\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `alumninet_users_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) return <PageLoader />;

  const insightCards = insights ? [
    { title: 'Total Users', value: insights.insights.totalUsers, icon: Users, color: '#6c5ce7' },
    { title: 'Admins', value: insights.insights.totalAdmins, icon: Shield, color: '#ffd32a' },
    { title: 'Blocked', value: insights.insights.blockedUsers, icon: UserX, color: '#ff4757' },
    { title: 'Connections', value: insights.insights.totalConnections, icon: Link2, color: '#00cec9' },
    { title: 'Career Entries', value: insights.insights.totalCareers, icon: Briefcase, color: '#fd79a8' },
    { title: 'Companies', value: insights.insights.totalCompanies, icon: Building, color: '#a29bfe' },
  ] : [];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Shield size={28} style={{ color: '#6c5ce7' }} /> Admin Panel
        </h1>
        <p style={{ color: '#8888a0', fontSize: '14px' }}>Manage users and view platform insights</p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '4px', marginBottom: '24px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', padding: '4px', width: 'fit-content' }}>
        <button onClick={() => setTab('users')} style={{
          padding: '10px 20px', borderRadius: '10px', border: 'none', cursor: 'pointer',
          fontSize: '13px', fontWeight: 600,
          background: tab === 'users' ? 'rgba(108,92,231,0.2)' : 'transparent',
          color: tab === 'users' ? '#6c5ce7' : '#8888a0',
        }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Users size={14} /> Users</span>
        </button>
        <button onClick={() => setTab('insights')} style={{
          padding: '10px 20px', borderRadius: '10px', border: 'none', cursor: 'pointer',
          fontSize: '13px', fontWeight: 600,
          background: tab === 'insights' ? 'rgba(0,206,201,0.2)' : 'transparent',
          color: tab === 'insights' ? '#00cec9' : '#8888a0',
        }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><BarChart3 size={14} /> Insights</span>
        </button>
      </div>

      {tab === 'insights' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
            {insightCards.map((card, i) => (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="kpi-card"
              >
                <div style={{
                  width: '36px', height: '36px', borderRadius: '10px',
                  background: `${card.color}20`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: '12px',
                }}>
                  <card.icon size={18} style={{ color: card.color }} />
                </div>
                <div style={{ fontSize: '24px', fontWeight: 800, marginBottom: '4px' }}>{card.value}</div>
                <div style={{ fontSize: '12px', color: '#8888a0' }}>{card.title}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {tab === 'users' && (
        <div>
          {/* Search Bar & Export */}
          <form onSubmit={handleSearch} style={{ marginBottom: '20px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: 1, maxWidth: '400px', minWidth: '250px' }}>
              <Search size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#8888a0' }} />
              <input value={search} onChange={(e) => setSearch(e.target.value)} className="input-field" style={{ paddingLeft: '40px' }} placeholder="Search users by name or email..." />
            </div>
            <button type="submit" className="btn-primary">Search</button>
            <button type="button" onClick={exportToCSV} className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Download size={15} /> Export CSV
            </button>
          </form>

          {/* Users Table */}
          <div className="glass-card" style={{ overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  {['User', 'Email', 'Role', 'Status', 'Joined', 'Actions'].map(h => (
                    <th key={h} style={{ padding: '14px 16px', textAlign: 'left', fontSize: '12px', fontWeight: 600, color: '#8888a0', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map((user, i) => (
                  <motion.tr
                    key={user.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.03 }}
                    style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', transition: 'background 0.2s' }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.02)')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div className="avatar" style={{
                          width: '32px', height: '32px', fontSize: '12px', borderRadius: '8px',
                          background: `linear-gradient(135deg, ${['#6c5ce7', '#00cec9', '#fd79a8', '#ffd32a'][i % 4]}, ${['#a29bfe', '#81ecec', '#fab1a0', '#fdcb6e'][i % 4]})`,
                        }}>
                          {getInitials(user.first_name, user.last_name)}
                        </div>
                        <span style={{ fontWeight: 600, fontSize: '14px' }}>{user.first_name} {user.last_name}</span>
                      </div>
                    </td>
                    <td style={{ padding: '14px 16px', fontSize: '13px', color: '#8888a0' }}>{user.email}</td>
                    <td style={{ padding: '14px 16px' }}>
                      <select
                        value={user.role}
                        onChange={(e) => handleRoleChange(user.id, e.target.value)}
                        style={{
                          background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
                          borderRadius: '6px', padding: '4px 8px', color: user.role === 'admin' ? '#ffd32a' : '#6c5ce7',
                          fontSize: '12px', fontWeight: 600, cursor: 'pointer', outline: 'none',
                        }}
                      >
                        <option value="alumni">Alumni</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <span className={`badge ${user.is_blocked ? 'badge-red' : 'badge-green'}`}>
                        {user.is_blocked ? 'Blocked' : 'Active'}
                      </span>
                    </td>
                    <td style={{ padding: '14px 16px', fontSize: '13px', color: '#8888a0' }}>
                      {new Date(user.created_at).toLocaleDateString()}
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                          onClick={() => handleToggleBlock(user.id)}
                          style={{
                            padding: '6px 12px', borderRadius: '6px', border: 'none', cursor: 'pointer',
                            fontSize: '11px', fontWeight: 600,
                            background: user.is_blocked ? 'rgba(0,184,148,0.1)' : 'rgba(255,165,0,0.1)',
                            color: user.is_blocked ? '#00b894' : '#ffa500',
                          }}
                        >
                          {user.is_blocked ? 'Unblock' : 'Block'}
                        </button>
                        <button
                          onClick={() => handleDelete(user.id)}
                          style={{
                            padding: '6px 12px', borderRadius: '6px', border: 'none', cursor: 'pointer',
                            fontSize: '11px', fontWeight: 600,
                            background: 'rgba(255,71,87,0.1)', color: '#ff4757',
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '24px' }}>
              {Array.from({ length: pagination.pages }, (_, i) => (
                <button key={i} onClick={() => fetchUsers(i + 1, search)} className={pagination.page === i + 1 ? 'btn-primary' : 'btn-secondary'} style={{ minWidth: '40px', padding: '8px 14px', fontSize: '13px' }}>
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

export default AdminPanel;
