import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, Mail, Lock, User, GraduationCap, Building, ArrowRight } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

const Register = () => {
  const [formData, setFormData] = useState({
    email: '', password: '', first_name: '', last_name: '',
    graduation_year: '', degree: '', department: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const { register, isLoading, error, clearError } = useAuthStore();
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    clearError();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await register(formData);
      navigate('/dashboard');
    } catch (err) {
      // error is set in store
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: '#0a0a0f', position: 'relative', overflow: 'hidden', padding: '40px 20px',
    }}>
      <div className="animated-bg">
        <div className="orb" /><div className="orb" /><div className="orb" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        style={{ width: '100%', maxWidth: '460px', position: 'relative', zIndex: 1 }}
      >
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            width: '56px', height: '56px', borderRadius: '16px',
            background: 'linear-gradient(135deg, #6c5ce7, #00cec9)',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: '16px', boxShadow: '0 8px 32px rgba(108, 92, 231, 0.3)',
          }}>
            <Zap size={28} color="white" />
          </div>
          <h1 className="gradient-text" style={{ fontSize: '28px', fontWeight: 800, marginBottom: '8px' }}>
            Join AlumniNet
          </h1>
          <p style={{ color: '#8888a0', fontSize: '14px' }}>Create your alumni profile</p>
        </div>

        <motion.div
          className="glass-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          style={{ padding: '32px' }}
        >
          {error && (
            <div style={{
              background: 'rgba(255, 71, 87, 0.1)',
              border: '1px solid rgba(255, 71, 87, 0.2)',
              borderRadius: '10px', padding: '12px 16px', marginBottom: '20px',
              color: '#ff4757', fontSize: '13px',
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label style={{ fontSize: '13px', color: '#8888a0', fontWeight: 500, display: 'block', marginBottom: '6px' }}>First Name</label>
                <div style={{ position: 'relative' }}>
                  <User size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#8888a0' }} />
                  <input name="first_name" value={formData.first_name} onChange={handleChange} className="input-field" style={{ paddingLeft: '40px' }} placeholder="First" required />
                </div>
              </div>
              <div>
                <label style={{ fontSize: '13px', color: '#8888a0', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Last Name</label>
                <input name="last_name" value={formData.last_name} onChange={handleChange} className="input-field" placeholder="Last" required />
              </div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ fontSize: '13px', color: '#8888a0', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Email</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#8888a0' }} />
                <input name="email" type="email" value={formData.email} onChange={handleChange} className="input-field" style={{ paddingLeft: '40px' }} placeholder="you@example.com" required />
              </div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ fontSize: '13px', color: '#8888a0', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#8888a0' }} />
                <input name="password" type={showPassword ? 'text' : 'password'} value={formData.password} onChange={handleChange} className="input-field" style={{ paddingLeft: '40px' }} placeholder="Min 6 characters" required minLength={6} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label style={{ fontSize: '13px', color: '#8888a0', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Graduation Year</label>
                <div style={{ position: 'relative' }}>
                  <GraduationCap size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#8888a0' }} />
                  <input name="graduation_year" type="number" value={formData.graduation_year} onChange={handleChange} className="input-field" style={{ paddingLeft: '40px' }} placeholder="2024" min="1950" max="2030" />
                </div>
              </div>
              <div>
                <label style={{ fontSize: '13px', color: '#8888a0', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Degree</label>
                <input name="degree" value={formData.degree} onChange={handleChange} className="input-field" placeholder="B.Tech" />
              </div>
            </div>

            <div style={{ marginBottom: '28px' }}>
              <label style={{ fontSize: '13px', color: '#8888a0', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Department</label>
              <div style={{ position: 'relative' }}>
                <Building size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#8888a0' }} />
                <input name="department" value={formData.department} onChange={handleChange} className="input-field" style={{ paddingLeft: '40px' }} placeholder="Computer Science" />
              </div>
            </div>

            <motion.button
              type="submit"
              className="btn-primary"
              disabled={isLoading}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              style={{ width: '100%', padding: '14px', fontSize: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              {isLoading ? 'Creating account...' : <>Create Account <ArrowRight size={16} /></>}
            </motion.button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '13px', color: '#8888a0' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: '#6c5ce7', fontWeight: 600, textDecoration: 'none' }}>Sign in</Link>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Register;
