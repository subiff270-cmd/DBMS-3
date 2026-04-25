import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link2, UserCheck, UserPlus, UserX, Briefcase, MapPin } from 'lucide-react';
import { connectionAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { PageLoader } from '../components/ui/LoadingSkeleton';

const Connections = () => {
  const [connections, setConnections] = useState<any[]>([]);
  const [pendingRequests, setPendingRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'connections' | 'pending'>('connections');
  const navigate = useNavigate();

  const fetchData = async () => {
    try {
      const [connRes, pendingRes] = await Promise.all([
        connectionAPI.getConnections(),
        connectionAPI.getPending(),
      ]);
      setConnections(connRes.data.connections);
      setPendingRequests(pendingRes.data.requests);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleRespond = async (connectionId: string, action: string) => {
    try {
      await connectionAPI.respond(connectionId, action);
      fetchData();
    } catch (err) { console.error(err); }
  };

  const handleRemove = async (connectionId: string) => {
    if (!confirm('Remove this connection?')) return;
    try {
      await connectionAPI.remove(connectionId);
      fetchData();
    } catch (err) { console.error(err); }
  };

  const getInitials = (first: string, last: string) =>
    `${(first || '')[0] || ''}${(last || '')[0] || ''}`.toUpperCase();

  if (loading) return <PageLoader />;

  const avatarColors = [
    'linear-gradient(135deg, #6c5ce7, #a29bfe)',
    'linear-gradient(135deg, #00cec9, #81ecec)',
    'linear-gradient(135deg, #fd79a8, #fab1a0)',
    'linear-gradient(135deg, #ffd32a, #fdcb6e)',
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '6px' }}>Network</h1>
        <p style={{ color: '#8888a0', fontSize: '14px' }}>Manage your professional connections</p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '4px', marginBottom: '24px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', padding: '4px', width: 'fit-content' }}>
        <button
          onClick={() => setTab('connections')}
          style={{
            padding: '10px 20px', borderRadius: '10px', border: 'none', cursor: 'pointer',
            fontSize: '13px', fontWeight: 600, transition: 'all 0.2s',
            background: tab === 'connections' ? 'rgba(108,92,231,0.2)' : 'transparent',
            color: tab === 'connections' ? '#6c5ce7' : '#8888a0',
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <UserCheck size={14} /> Connections ({connections.length})
          </span>
        </button>
        <button
          onClick={() => setTab('pending')}
          style={{
            padding: '10px 20px', borderRadius: '10px', border: 'none', cursor: 'pointer',
            fontSize: '13px', fontWeight: 600, transition: 'all 0.2s',
            background: tab === 'pending' ? 'rgba(253,121,168,0.2)' : 'transparent',
            color: tab === 'pending' ? '#fd79a8' : '#8888a0',
            position: 'relative',
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <UserPlus size={14} /> Requests ({pendingRequests.length})
          </span>
          {pendingRequests.length > 0 && (
            <div style={{
              position: 'absolute', top: '4px', right: '4px',
              width: '8px', height: '8px', borderRadius: '50%',
              background: '#fd79a8',
            }} />
          )}
        </button>
      </div>

      {/* Connections Tab */}
      {tab === 'connections' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {connections.length === 0 ? (
            <div className="glass-card" style={{ padding: '60px', textAlign: 'center' }}>
              <Link2 size={48} style={{ color: '#8888a0', opacity: 0.3, marginBottom: '16px' }} />
              <p style={{ color: '#8888a0' }}>No connections yet. Start networking!</p>
            </div>
          ) : (
            connections.map((conn, i) => (
              <motion.div
                key={conn.connection_id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="glass-card"
                style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}
              >
                <div
                  className="avatar"
                  style={{
                    width: '48px', height: '48px', fontSize: '18px',
                    background: avatarColors[i % avatarColors.length],
                    cursor: 'pointer', borderRadius: '14px',
                  }}
                  onClick={() => navigate(`/profile/${conn.connected_user_id}`)}
                >
                  {getInitials(conn.first_name, conn.last_name)}
                </div>
                <div style={{ flex: 1, cursor: 'pointer' }} onClick={() => navigate(`/profile/${conn.connected_user_id}`)}>
                  <div style={{ fontWeight: 700, fontSize: '15px' }}>{conn.first_name} {conn.last_name}</div>
                  <div style={{ fontSize: '12px', color: '#8888a0', display: 'flex', gap: '12px', marginTop: '2px' }}>
                    {conn.headline && <span>{conn.headline}</span>}
                  </div>
                  <div style={{ fontSize: '12px', color: '#8888a0', display: 'flex', gap: '12px', marginTop: '2px' }}>
                    {conn.current_company && <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Briefcase size={11} /> {conn.current_company}</span>}
                    {conn.location && <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><MapPin size={11} /> {conn.location}</span>}
                  </div>
                </div>
                <button onClick={() => handleRemove(conn.connection_id)} className="btn-danger" style={{ padding: '8px 14px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <UserX size={12} /> Remove
                </button>
              </motion.div>
            ))
          )}
        </div>
      )}

      {/* Pending Tab */}
      {tab === 'pending' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {pendingRequests.length === 0 ? (
            <div className="glass-card" style={{ padding: '60px', textAlign: 'center' }}>
              <UserPlus size={48} style={{ color: '#8888a0', opacity: 0.3, marginBottom: '16px' }} />
              <p style={{ color: '#8888a0' }}>No pending requests</p>
            </div>
          ) : (
            pendingRequests.map((req, i) => (
              <motion.div
                key={req.connection_id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="glass-card"
                style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}
              >
                <div className="avatar" style={{ width: '48px', height: '48px', fontSize: '18px', background: avatarColors[i % avatarColors.length], borderRadius: '14px' }}>
                  {getInitials(req.first_name, req.last_name)}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: '15px' }}>{req.first_name} {req.last_name}</div>
                  <div style={{ fontSize: '12px', color: '#8888a0', marginTop: '2px' }}>{req.headline}</div>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button onClick={() => handleRespond(req.connection_id, 'accept')} className="btn-primary" style={{ padding: '8px 16px', fontSize: '12px' }}>Accept</button>
                  <button onClick={() => handleRespond(req.connection_id, 'reject')} className="btn-danger" style={{ padding: '8px 16px', fontSize: '12px' }}>Decline</button>
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}
    </motion.div>
  );
};

export default Connections;
