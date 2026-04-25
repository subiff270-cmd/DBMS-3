import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

const Layout = () => {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Animated background orbs */}
      <div className="animated-bg">
        <div className="orb" />
        <div className="orb" />
        <div className="orb" />
      </div>

      <Sidebar />

      <main style={{ flex: 1, padding: '28px 32px', position: 'relative', zIndex: 1, overflow: 'auto' }}>
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
