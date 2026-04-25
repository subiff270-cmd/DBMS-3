import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Briefcase, Plus, Calendar, MapPin, DollarSign, Trash2, Edit3, Save, X } from 'lucide-react';
import { careerAPI } from '../services/api';
import { PageLoader } from '../components/ui/LoadingSkeleton';

const Careers = () => {
  const [careers, setCareers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    company_name: '', role: '', salary: '', start_date: '',
    end_date: '', is_current: false, description: '', location: '',
  });

  const fetchCareers = async () => {
    try {
      const res = await careerAPI.getMyCareers();
      setCareers(res.data.careers);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchCareers(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        salary: formData.salary ? parseFloat(formData.salary) : null,
        end_date: formData.is_current ? null : formData.end_date || null,
      };

      if (editingId) {
        await careerAPI.updateCareer(editingId, payload);
      } else {
        await careerAPI.addCareer(payload);
      }

      setShowForm(false);
      setEditingId(null);
      setFormData({ company_name: '', role: '', salary: '', start_date: '', end_date: '', is_current: false, description: '', location: '' });
      fetchCareers();
    } catch (err) { console.error(err); }
  };

  const handleEdit = (career: any) => {
    setFormData({
      company_name: career.company_name,
      role: career.role,
      salary: career.salary?.toString() || '',
      start_date: career.start_date?.split('T')[0] || '',
      end_date: career.end_date?.split('T')[0] || '',
      is_current: career.is_current,
      description: career.description || '',
      location: career.location || '',
    });
    setEditingId(career.id);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this career entry?')) return;
    try {
      await careerAPI.deleteCareer(id);
      fetchCareers();
    } catch (err) { console.error(err); }
  };

  if (loading) return <PageLoader />;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '6px' }}>Career Tracker</h1>
          <p style={{ color: '#8888a0', fontSize: '14px' }}>Track your professional journey</p>
        </div>
        <button onClick={() => { setShowForm(true); setEditingId(null); setFormData({ company_name: '', role: '', salary: '', start_date: '', end_date: '', is_current: false, description: '', location: '' }); }} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Plus size={16} /> Add Position
        </button>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card"
          style={{ padding: '24px', marginBottom: '24px' }}
        >
          <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '20px' }}>
            {editingId ? 'Edit Position' : 'Add New Position'}
          </h3>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '12px', color: '#8888a0', fontWeight: 500, display: 'block', marginBottom: '4px' }}>Company *</label>
                <input value={formData.company_name} onChange={(e) => setFormData({ ...formData, company_name: e.target.value })} className="input-field" placeholder="Google" required />
              </div>
              <div>
                <label style={{ fontSize: '12px', color: '#8888a0', fontWeight: 500, display: 'block', marginBottom: '4px' }}>Role *</label>
                <input value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })} className="input-field" placeholder="Software Engineer" required />
              </div>
              <div>
                <label style={{ fontSize: '12px', color: '#8888a0', fontWeight: 500, display: 'block', marginBottom: '4px' }}>Salary (USD/year)</label>
                <input type="number" value={formData.salary} onChange={(e) => setFormData({ ...formData, salary: e.target.value })} className="input-field" placeholder="120000" />
              </div>
              <div>
                <label style={{ fontSize: '12px', color: '#8888a0', fontWeight: 500, display: 'block', marginBottom: '4px' }}>Location</label>
                <input value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} className="input-field" placeholder="San Francisco, CA" />
              </div>
              <div>
                <label style={{ fontSize: '12px', color: '#8888a0', fontWeight: 500, display: 'block', marginBottom: '4px' }}>Start Date *</label>
                <input type="date" value={formData.start_date} onChange={(e) => setFormData({ ...formData, start_date: e.target.value })} className="input-field" required />
              </div>
              <div>
                <label style={{ fontSize: '12px', color: '#8888a0', fontWeight: 500, display: 'block', marginBottom: '4px' }}>End Date</label>
                <input type="date" value={formData.end_date} onChange={(e) => setFormData({ ...formData, end_date: e.target.value })} className="input-field" disabled={formData.is_current} />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#8888a0', cursor: 'pointer' }}>
                  <input type="checkbox" checked={formData.is_current} onChange={(e) => setFormData({ ...formData, is_current: e.target.checked, end_date: '' })} style={{ accentColor: '#6c5ce7' }} />
                  This is my current position
                </label>
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ fontSize: '12px', color: '#8888a0', fontWeight: 500, display: 'block', marginBottom: '4px' }}>Description</label>
                <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="input-field" style={{ minHeight: '80px', resize: 'vertical' }} placeholder="Describe your role..." />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
              <button type="submit" className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Save size={14} /> {editingId ? 'Update' : 'Add Position'}
              </button>
              <button type="button" onClick={() => { setShowForm(false); setEditingId(null); }} className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <X size={14} /> Cancel
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Career Timeline */}
      {careers.length === 0 ? (
        <div className="glass-card" style={{ padding: '60px', textAlign: 'center' }}>
          <Briefcase size={48} style={{ color: '#8888a0', opacity: 0.3, marginBottom: '16px' }} />
          <p style={{ color: '#8888a0', fontSize: '15px' }}>No career entries yet. Add your first position!</p>
        </div>
      ) : (
        <div style={{ position: 'relative', paddingLeft: '32px' }}>
          {/* Timeline line */}
          <div style={{ position: 'absolute', left: '11px', top: '12px', bottom: '12px', width: '2px', background: 'linear-gradient(180deg, #6c5ce7, #00cec9)' }} />

          {careers.map((career, i) => (
            <motion.div
              key={career.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass-card"
              style={{ padding: '24px', marginBottom: '16px', position: 'relative' }}
            >
              {/* Timeline dot */}
              <div style={{
                position: 'absolute', left: '-29px', top: '28px',
                width: '16px', height: '16px', borderRadius: '50%',
                background: career.is_current ? 'linear-gradient(135deg, #6c5ce7, #00cec9)' : 'rgba(108,92,231,0.3)',
                border: '3px solid #0a0a0f',
                boxShadow: career.is_current ? '0 0 12px rgba(108,92,231,0.5)' : 'none',
              }} />

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <h3 style={{ fontSize: '17px', fontWeight: 700 }}>{career.role}</h3>
                    {career.is_current && <span className="badge badge-green">Current</span>}
                  </div>
                  <p style={{ fontSize: '14px', color: '#6c5ce7', fontWeight: 600, marginBottom: '8px' }}>
                    {career.company_name}
                  </p>
                  <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', fontSize: '13px', color: '#8888a0' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Calendar size={13} />
                      {new Date(career.start_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })} —{' '}
                      {career.is_current ? 'Present' : career.end_date ? new Date(career.end_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : ''}
                    </span>
                    {career.location && <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><MapPin size={13} /> {career.location}</span>}
                    {career.salary && <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><DollarSign size={13} /> ${Number(career.salary).toLocaleString()}/yr</span>}
                  </div>
                  {career.description && (
                    <p style={{ fontSize: '13px', color: '#8888a0', marginTop: '10px', lineHeight: '1.5' }}>{career.description}</p>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                  <button onClick={() => handleEdit(career)} style={{ background: 'rgba(108,92,231,0.1)', border: 'none', borderRadius: '8px', padding: '8px', cursor: 'pointer', color: '#6c5ce7' }}>
                    <Edit3 size={14} />
                  </button>
                  <button onClick={() => handleDelete(career.id)} style={{ background: 'rgba(255,71,87,0.1)', border: 'none', borderRadius: '8px', padding: '8px', cursor: 'pointer', color: '#ff4757' }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
};

export default Careers;
