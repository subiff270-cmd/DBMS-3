import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Users, TrendingUp, DollarSign, Award, Briefcase,
  ArrowUpRight, Clock, UserPlus, Zap
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { dashboardAPI } from '../services/api';
import { CardSkeleton } from '../components/ui/LoadingSkeleton';

const COLORS = ['#6c5ce7', '#00cec9', '#fd79a8', '#a29bfe', '#81ecec', '#fab1a0', '#74b9ff', '#ffeaa7'];

const Dashboard = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await dashboardAPI.getStats();
        setData(res.data);
      } catch (err) {
        console.error('Failed to load dashboard:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.08 } },
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
  };

  if (loading) {
    return (
      <div>
        <div style={{ marginBottom: '32px' }}>
          <div className="skeleton" style={{ width: '200px', height: '28px', marginBottom: '8px' }} />
          <div className="skeleton" style={{ width: '320px', height: '16px' }} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '28px' }}>
          {[1, 2, 3, 4].map(i => <CardSkeleton key={i} />)}
        </div>
      </div>
    );
  }

  const kpiCards = [
    {
      title: 'Total Alumni',
      value: data?.stats?.totalAlumni || 0,
      icon: Users,
      color: '#6c5ce7',
      glow: 'rgba(108,92,231,0.15)',
      change: '+12%',
    },
    {
      title: 'Active Users',
      value: data?.stats?.activeUsers || 0,
      icon: TrendingUp,
      color: '#00cec9',
      glow: 'rgba(0,206,201,0.15)',
      change: '+8%',
    },
    {
      title: 'Avg Salary',
      value: `$${((data?.stats?.avgSalary || 0) / 1000).toFixed(0)}K`,
      icon: DollarSign,
      color: '#ffd32a',
      glow: 'rgba(255,211,42,0.15)',
      change: '+5%',
    },
    {
      title: 'Placement Rate',
      value: `${data?.stats?.placementRate || 0}%`,
      icon: Award,
      color: '#fd79a8',
      glow: 'rgba(253,121,168,0.15)',
      change: '+3%',
    },
  ];

  const getActivityIcon = (action: string) => {
    switch (action) {
      case 'register': return <UserPlus size={14} />;
      case 'profile_update': return <Users size={14} />;
      case 'career_add': return <Briefcase size={14} />;
      case 'connection_request': return <Zap size={14} />;
      default: return <Clock size={14} />;
    }
  };

  const getActivityColor = (action: string) => {
    switch (action) {
      case 'register': return '#00cec9';
      case 'profile_update': return '#6c5ce7';
      case 'career_add': return '#ffd32a';
      case 'connection_request': return '#fd79a8';
      default: return '#8888a0';
    }
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div style={{
          background: 'rgba(12,12,20,0.95)', border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '10px', padding: '12px 16px', boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
        }}>
          <p style={{ color: '#fff', fontWeight: 600, fontSize: '13px', marginBottom: '4px' }}>{label}</p>
          {payload.map((p: any, i: number) => (
            <p key={i} style={{ color: p.color, fontSize: '12px' }}>
              {p.name}: {p.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <motion.div variants={container} initial="hidden" animate="show">
      {/* Header */}
      <motion.div variants={item} style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '6px' }}>
          Dashboard
        </h1>
        <p style={{ color: '#8888a0', fontSize: '14px' }}>
          Welcome back — here's what's happening in your alumni network
        </p>
      </motion.div>

      {/* KPI Cards */}
      <motion.div
        variants={item}
        style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '28px' }}
      >
        {kpiCards.map((card, i) => (
          <motion.div
            key={card.title}
            className="kpi-card"
            whileHover={{ scale: 1.02 }}
            transition={{ type: 'spring', stiffness: 300 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
              <div style={{
                width: '42px', height: '42px', borderRadius: '12px',
                background: card.glow,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <card.icon size={20} style={{ color: card.color }} />
              </div>
              <span style={{
                fontSize: '11px', fontWeight: 600, color: '#00b894',
                display: 'flex', alignItems: 'center', gap: '2px',
              }}>
                {card.change} <ArrowUpRight size={12} />
              </span>
            </div>
            <div style={{ fontSize: '28px', fontWeight: 800, marginBottom: '4px', color: '#fff' }}>
              {card.value}
            </div>
            <div style={{ fontSize: '13px', color: '#8888a0' }}>{card.title}</div>
          </motion.div>
        ))}
      </motion.div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px', marginBottom: '28px' }}>
        {/* Alumni Growth */}
        <motion.div variants={item} className="chart-container">
          <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '20px' }}>Alumni Growth Over Years</h3>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={data?.charts?.alumniGrowth || []}>
              <defs>
                <linearGradient id="gradientArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6c5ce7" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#6c5ce7" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="year" tick={{ fill: '#8888a0', fontSize: 12 }} />
              <YAxis tick={{ fill: '#8888a0', fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="count" name="Alumni" stroke="#6c5ce7" strokeWidth={2.5} fill="url(#gradientArea)" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Salary Distribution */}
        <motion.div variants={item} className="chart-container">
          <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '20px' }}>Salary Distribution</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={data?.charts?.salaryDistribution || []}
                dataKey="count"
                nameKey="range"
                cx="50%"
                cy="50%"
                outerRadius={90}
                innerRadius={50}
                strokeWidth={2}
                stroke="rgba(10,10,15,0.8)"
              >
                {(data?.charts?.salaryDistribution || []).map((_: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend
                wrapperStyle={{ fontSize: '11px', color: '#8888a0' }}
                formatter={(value: string) => <span style={{ color: '#8888a0', fontSize: '11px' }}>{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Second Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '28px' }}>
        {/* Top Hiring Companies */}
        <motion.div variants={item} className="chart-container">
          <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '20px' }}>Top Hiring Companies</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={(data?.charts?.topCompanies || []).slice(0, 8)} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis type="number" tick={{ fill: '#8888a0', fontSize: 12 }} />
              <YAxis dataKey="company_name" type="category" width={100} tick={{ fill: '#8888a0', fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="hires" name="Hires" fill="#00cec9" radius={[0, 6, 6, 0]} barSize={18} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Top Skills */}
        <motion.div variants={item} className="chart-container">
          <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '20px' }}>Top Skills</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {(data?.charts?.topSkills || []).slice(0, 8).map((skill: any, i: number) => {
              const maxCount = Math.max(...(data?.charts?.topSkills || []).map((s: any) => parseInt(s.count)));
              const percentage = (parseInt(skill.count) / maxCount) * 100;
              return (
                <motion.div
                  key={skill.name}
                  initial={{ width: 0 }}
                  animate={{ width: '100%' }}
                  transition={{ delay: i * 0.05, duration: 0.4 }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontSize: '13px', fontWeight: 500 }}>{skill.name}</span>
                    <span style={{ fontSize: '12px', color: '#8888a0' }}>{skill.count}</span>
                  </div>
                  <div style={{
                    height: '6px', borderRadius: '3px',
                    background: 'rgba(255,255,255,0.04)',
                    overflow: 'hidden',
                  }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{ delay: i * 0.05 + 0.3, duration: 0.6 }}
                      style={{
                        height: '100%', borderRadius: '3px',
                        background: `linear-gradient(90deg, ${COLORS[i % COLORS.length]}, ${COLORS[(i + 1) % COLORS.length]})`,
                      }}
                    />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* Activity Feed */}
      <motion.div variants={item} className="chart-container">
        <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '20px' }}>Recent Activity</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          {(data?.recentActivity || []).slice(0, 10).map((activity: any, i: number) => (
            <motion.div
              key={activity.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                padding: '12px 16px', borderRadius: '10px',
                transition: 'background 0.2s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.02)')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
            >
              <div style={{
                width: '32px', height: '32px', borderRadius: '8px',
                background: `${getActivityColor(activity.action)}20`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: getActivityColor(activity.action),
                flexShrink: 0,
              }}>
                {getActivityIcon(activity.action)}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '13px', fontWeight: 500 }}>
                  {activity.first_name && `${activity.first_name} ${activity.last_name}`}
                </div>
                <div style={{ fontSize: '12px', color: '#8888a0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {activity.description}
                </div>
              </div>
              <div style={{ fontSize: '11px', color: '#555', flexShrink: 0 }}>
                {new Date(activity.created_at).toLocaleDateString()}
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default Dashboard;
