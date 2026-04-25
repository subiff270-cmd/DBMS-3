import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  User, Mail, MapPin, Briefcase, GraduationCap, Calendar,
  Link as LinkIcon, Code, Globe, Edit3, Save, X, Plus, Sparkles
} from 'lucide-react';
import { profileAPI, connectionAPI } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { PageLoader } from '../components/ui/LoadingSkeleton';

const Profile = () => {
  const { userId } = useParams();
  const { user: currentUser } = useAuthStore();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState<any>({});
  const [connectionStatus, setConnectionStatus] = useState<any>({ status: 'none' });
  const [saving, setSaving] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [aiInsight, setAiInsight] = useState('');

  const isOwnProfile = !userId || userId === currentUser?.id;

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = isOwnProfile
          ? await profileAPI.getMyProfile()
          : await profileAPI.getProfile(userId!);
        setProfile(res.data.profile);
        setEditData(res.data.profile);

        if (!isOwnProfile) {
          const statusRes = await connectionAPI.getStatus(userId!);
          setConnectionStatus(statusRes.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [userId]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const skillNames = typeof editData.skills === 'string'
        ? editData.skills.split(',').map((s: string) => s.trim()).filter(Boolean)
        : (editData.skills || []).map((s: any) => s.name || s);

      await profileAPI.updateProfile({ ...editData, skills: skillNames });
      const res = await profileAPI.getMyProfile();
      setProfile(res.data.profile);
      setEditing(false);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleConnect = async () => {
    try {
      if (connectionStatus.status === 'none') {
        await connectionAPI.sendRequest(userId!);
        setConnectionStatus({ status: 'pending', isRequester: true });
      } else if (connectionStatus.status === 'pending' && !connectionStatus.isRequester) {
        await connectionAPI.respond(connectionStatus.connectionId, 'accept');
        setConnectionStatus({ status: 'accepted' });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAIAnalysis = () => {
    setAnalyzing(true);
    setAiInsight('');
    // Simulate AI delay
    setTimeout(() => {
      const insights = [
        "Based on your profile, your combination of technical skills is highly sought after in the current market. Consider adding more recent projects to highlight your tech stack.",
        "Your career progression shows strong leadership potential! Highlighting your specific achievements with metrics would make your profile stand out more.",
        "Networking with alumni in similar senior roles could significantly accelerate your career growth. We recommend visiting the Network tab.",
        "Your background in your field is solid, but adding certifications or specialized courses to your skills list could increase your visibility to top-tier companies by 34%."
      ];
      setAiInsight(insights[Math.floor(Math.random() * insights.length)]);
      setAnalyzing(false);
    }, 2000);
  };

  if (loading) return <PageLoader />;
  if (!profile) return <div style={{ textAlign: 'center', padding: '60px', color: '#8888a0' }}>Profile not found</div>;

  const initials = `${(profile.first_name || '')[0]}${(profile.last_name || '')[0]}`.toUpperCase();

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ maxWidth: '900px', margin: '0 auto' }}>
      {/* Profile Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card"
        style={{ padding: '32px', marginBottom: '24px', position: 'relative', overflow: 'hidden' }}
      >
        {/* Gradient stripe */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '4px', background: 'linear-gradient(90deg, #6c5ce7, #00cec9, #fd79a8)' }} />

        <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <div
            className="avatar"
            style={{
              width: '96px', height: '96px', fontSize: '36px', borderRadius: '20px',
              background: 'linear-gradient(135deg, #6c5ce7, #00cec9)',
            }}
          >
            {initials}
          </div>

          <div style={{ flex: 1, minWidth: '200px' }}>
            {editing ? (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <input value={editData.first_name || ''} onChange={(e) => setEditData({ ...editData, first_name: e.target.value })} className="input-field" placeholder="First name" />
                <input value={editData.last_name || ''} onChange={(e) => setEditData({ ...editData, last_name: e.target.value })} className="input-field" placeholder="Last name" />
                <input value={editData.headline || ''} onChange={(e) => setEditData({ ...editData, headline: e.target.value })} className="input-field" placeholder="Headline" style={{ gridColumn: '1 / -1' }} />
              </div>
            ) : (
              <>
                <h1 style={{ fontSize: '26px', fontWeight: 800, marginBottom: '4px' }}>
                  {profile.first_name} {profile.last_name}
                </h1>
                {profile.headline && (
                  <p style={{ fontSize: '15px', color: '#8888a0', marginBottom: '12px' }}>{profile.headline}</p>
                )}
              </>
            )}

            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', fontSize: '13px', color: '#8888a0' }}>
              {profile.email && (
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Mail size={14} color="#6c5ce7" /> {profile.email}</span>
              )}
              {profile.location && (
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><MapPin size={14} color="#00cec9" /> {editing ? <input value={editData.location || ''} onChange={(e) => setEditData({ ...editData, location: e.target.value })} className="input-field" style={{ width: '160px', padding: '4px 8px' }} /> : profile.location}</span>
              )}
              {profile.graduation_year && (
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><GraduationCap size={14} color="#fd79a8" /> {profile.degree} • {profile.department} • {profile.graduation_year}</span>
              )}
            </div>

            {/* Social Links */}
            <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
              {editing ? (
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', width: '100%' }}>
                  <input value={editData.linkedin_url || ''} onChange={(e) => setEditData({ ...editData, linkedin_url: e.target.value })} className="input-field" placeholder="LinkedIn URL" style={{ flex: 1, minWidth: '200px', padding: '6px 10px', fontSize: '12px' }} />
                  <input value={editData.github_url || ''} onChange={(e) => setEditData({ ...editData, github_url: e.target.value })} className="input-field" placeholder="GitHub URL" style={{ flex: 1, minWidth: '200px', padding: '6px 10px', fontSize: '12px' }} />
                </div>
              ) : (
                <>
                  {profile.linkedin_url && <a href={profile.linkedin_url} target="_blank" rel="noreferrer" style={{ color: '#6c5ce7' }}><LinkIcon size={18} /></a>}
                  {profile.github_url && <a href={profile.github_url} target="_blank" rel="noreferrer" style={{ color: '#8888a0' }}><Code size={18} /></a>}
                  {profile.website_url && <a href={profile.website_url} target="_blank" rel="noreferrer" style={{ color: '#00cec9' }}><Globe size={18} /></a>}
                </>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '8px' }}>
            {isOwnProfile ? (
              editing ? (
                <>
                  <button onClick={handleSave} className="btn-primary" disabled={saving} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Save size={14} /> {saving ? 'Saving...' : 'Save'}
                  </button>
                  <button onClick={() => { setEditing(false); setEditData(profile); }} className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <X size={14} /> Cancel
                  </button>
                </>
              ) : (
                <button onClick={() => setEditing(true)} className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Edit3 size={14} /> Edit Profile
                </button>
              )
            ) : (
              <button onClick={handleConnect} className="btn-primary" disabled={connectionStatus.status === 'accepted' || (connectionStatus.status === 'pending' && connectionStatus.isRequester)}>
                {connectionStatus.status === 'accepted' ? '✓ Connected' :
                  connectionStatus.status === 'pending' && connectionStatus.isRequester ? 'Request Sent' :
                  connectionStatus.status === 'pending' ? 'Accept Request' : 'Connect'}
              </button>
            )}
          </div>
        </div>
      </motion.div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* Bio / About */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '12px' }}>About</h3>
          {editing ? (
            <textarea
              value={editData.bio || ''}
              onChange={(e) => setEditData({ ...editData, bio: e.target.value })}
              className="input-field"
              style={{ minHeight: '120px', resize: 'vertical' }}
              placeholder="Write about yourself..."
            />
          ) : (
            <p style={{ fontSize: '14px', color: '#8888a0', lineHeight: '1.6' }}>
              {profile.bio || 'No bio added yet.'}
            </p>
          )}
        </motion.div>

        {/* Skills */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="glass-card" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '12px' }}>Skills</h3>
          {editing ? (
            <input
              value={typeof editData.skills === 'string' ? editData.skills : (editData.skills || []).map((s: any) => s.name || s).join(', ')}
              onChange={(e) => setEditData({ ...editData, skills: e.target.value })}
              className="input-field"
              placeholder="React, Node.js, Python..."
            />
          ) : (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {(profile.skills || []).map((skill: any) => (
                <span key={skill.id || skill.name} className="badge badge-purple">{skill.name}</span>
              ))}
              {(!profile.skills || profile.skills.length === 0) && (
                <span style={{ fontSize: '13px', color: '#8888a0' }}>No skills added</span>
              )}
            </div>
          )}
        </motion.div>

        {/* AI Career Insights */}
        {isOwnProfile && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }} className="glass-card" style={{ padding: '24px', gridColumn: '1 / -1', background: 'rgba(108, 92, 231, 0.05)', border: '1px solid rgba(108, 92, 231, 0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', color: '#a29bfe' }}>
                <Sparkles size={18} /> AI Career Analyzer
              </h3>
              <button onClick={handleAIAnalysis} disabled={analyzing} className="btn-primary" style={{ padding: '8px 16px', fontSize: '12px', background: 'linear-gradient(135deg, #6c5ce7, #a29bfe)' }}>
                {analyzing ? 'Analyzing Profile...' : 'Generate Insights'}
              </button>
            </div>
            {analyzing && (
              <div style={{ padding: '20px', textAlign: 'center', color: '#a29bfe' }}>
                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: "linear" }} style={{ display: 'inline-block', marginBottom: '10px' }}>
                  <Sparkles size={24} />
                </motion.div>
                <p style={{ fontSize: '13px' }}>Our AI is analyzing your career trajectory and skills...</p>
              </div>
            )}
            {aiInsight && !analyzing && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ padding: '16px', background: 'rgba(0,0,0,0.2)', borderRadius: '8px', borderLeft: '3px solid #a29bfe' }}>
                <p style={{ fontSize: '14px', color: '#e2e8f0', lineHeight: 1.6 }}>{aiInsight}</p>
              </motion.div>
            )}
            {!aiInsight && !analyzing && (
              <p style={{ fontSize: '13px', color: '#8888a0' }}>Get personalized, AI-driven recommendations based on your current profile data.</p>
            )}
          </motion.div>
        )}
      </div>

      {/* Career Timeline */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card" style={{ padding: '24px', marginTop: '24px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Briefcase size={18} /> Career History
        </h3>
        {(profile.careers || []).length === 0 ? (
          <p style={{ fontSize: '13px', color: '#8888a0' }}>No career entries yet.</p>
        ) : (
          <div style={{ position: 'relative', paddingLeft: '24px' }}>
            {/* Timeline line */}
            <div style={{ position: 'absolute', left: '7px', top: '8px', bottom: '8px', width: '2px', background: 'rgba(108,92,231,0.2)' }} />

            {profile.careers.map((career: any, i: number) => (
              <motion.div
                key={career.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                style={{ marginBottom: '20px', position: 'relative' }}
              >
                {/* Timeline dot */}
                <div style={{
                  position: 'absolute', left: '-21px', top: '6px',
                  width: '12px', height: '12px', borderRadius: '50%',
                  background: career.is_current ? '#6c5ce7' : 'rgba(108,92,231,0.3)',
                  border: '2px solid #0a0a0f',
                }} />

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '15px' }}>{career.role}</div>
                    <div style={{ fontSize: '13px', color: '#6c5ce7', fontWeight: 500 }}>{career.company_name}</div>
                    <div style={{ fontSize: '12px', color: '#8888a0', marginTop: '4px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Calendar size={12} />
                        {new Date(career.start_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })} —{' '}
                        {career.is_current ? 'Present' : career.end_date ? new Date(career.end_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : ''}
                      </span>
                      {career.location && <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><MapPin size={12} /> {career.location}</span>}
                    </div>
                  </div>
                  {career.is_current && <span className="badge badge-green">Current</span>}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default Profile;
