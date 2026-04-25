import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, Users, User, Briefcase, Link2, Search,
  Shield, LogOut, ChevronLeft, ChevronRight, Zap,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useState } from 'react';

const Sidebar = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const menuItems = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/alumni', icon: Users, label: 'Alumni Directory' },
    { to: '/profile', icon: User, label: 'My Profile' },
    { to: '/careers', icon: Briefcase, label: 'Career Tracker' },
    { to: '/connections', icon: Link2, label: 'Network' },
    { to: '/search', icon: Search, label: 'Search' },
  ];

  if (user?.role === 'admin') {
    menuItems.push({ to: '/admin', icon: Shield, label: 'Admin Panel' });
  }

  const initials = user ? `${(user.first_name || user.email)?.[0] || ''}`.toUpperCase() : 'U';

  return (
    <motion.aside
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.3 }}
      style={{
        width: collapsed ? '72px' : '260px',
        minHeight: '100vh',
        background: 'rgba(12, 12, 20, 0.95)',
        borderRight: '1px solid rgba(255,255,255,0.06)',
        display: 'flex',
        flexDirection: 'column',
        padding: collapsed ? '20px 10px' : '20px',
        transition: 'width 0.3s ease',
        position: 'sticky',
        top: 0,
        flexShrink: 0,
        zIndex: 40,
      }}
    >
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '40px', padding: '0 4px' }}>
        <div style={{
          width: '36px', height: '36px', borderRadius: '10px',
          background: 'linear-gradient(135deg, #6c5ce7, #00cec9)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          <Zap size={18} color="white" />
        </div>
        {!collapsed && (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ fontWeight: 800, fontSize: '16px', background: 'linear-gradient(135deg, #6c5ce7, #00cec9)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}
          >
            AlumniNet
          </motion.span>
        )}
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {menuItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            title={item.label}
            style={{ justifyContent: collapsed ? 'center' : 'flex-start' }}
          >
            <item.icon size={20} />
            {!collapsed && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Collapse button */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        style={{
          background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)',
          borderRadius: '8px', padding: '8px', cursor: 'pointer', color: '#8888a0',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginBottom: '12px', transition: 'all 0.2s',
        }}
      >
        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>

      {/* User section */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: '10px',
        padding: '12px', borderRadius: '12px',
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.06)',
      }}>
        <div className="avatar" style={{ background: 'linear-gradient(135deg, #6c5ce7, #a29bfe)', width: '34px', height: '34px', fontSize: '13px' }}>
          {initials}
        </div>
        {!collapsed && (
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: '13px', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user?.first_name || user?.email?.split('@')[0]}
            </div>
            <div style={{ fontSize: '11px', color: '#8888a0' }}>{user?.role}</div>
          </div>
        )}
        <button
          onClick={handleLogout}
          title="Logout"
          style={{
            background: 'none', border: 'none', color: '#8888a0',
            cursor: 'pointer', padding: '4px', borderRadius: '6px',
            transition: 'color 0.2s',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = '#ff4757')}
          onMouseLeave={(e) => (e.currentTarget.style.color = '#8888a0')}
        >
          <LogOut size={16} />
        </button>
      </div>
    </motion.aside>
  );
};

export default Sidebar;
