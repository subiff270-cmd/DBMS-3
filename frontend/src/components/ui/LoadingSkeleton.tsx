import { motion } from 'framer-motion';

const LoadingSkeleton = ({ lines = 3, height = '16px' }: { lines?: number; height?: string }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
    {Array.from({ length: lines }).map((_, i) => (
      <motion.div
        key={i}
        className="skeleton"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: i * 0.1 }}
        style={{
          height,
          width: i === lines - 1 ? '60%' : '100%',
        }}
      />
    ))}
  </div>
);

export const CardSkeleton = () => (
  <div className="glass-card" style={{ padding: '24px' }}>
    <div className="skeleton" style={{ width: '40px', height: '40px', borderRadius: '10px', marginBottom: '16px' }} />
    <div className="skeleton" style={{ width: '60%', height: '14px', marginBottom: '8px' }} />
    <div className="skeleton" style={{ width: '40%', height: '24px', marginBottom: '8px' }} />
    <div className="skeleton" style={{ width: '80%', height: '12px' }} />
  </div>
);

export const PageLoader = () => (
  <div style={{
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    minHeight: '60vh', flexDirection: 'column', gap: '16px',
  }}>
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
      style={{
        width: '40px', height: '40px', borderRadius: '50%',
        border: '3px solid rgba(108, 92, 231, 0.2)',
        borderTopColor: '#6c5ce7',
      }}
    />
    <span style={{ color: '#8888a0', fontSize: '14px' }}>Loading...</span>
  </div>
);

export default LoadingSkeleton;
