import React from 'react';

interface AnalyticCardProps {
    title: string;
    value: string | number;
    trend: string;
    icon: string;
    color?: string;
}

const AnalyticCard: React.FC<AnalyticCardProps> = ({ title, value, trend, icon, color = 'var(--primary)' }) => {
    return (
        <div className="glass-panel" style={{
            padding: '1.5rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
            position: 'relative',
            overflow: 'hidden',
            background: `linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)`,
            transition: 'var(--transition)',
            cursor: 'default'
        }}
            onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translateY(-5px)';
                e.currentTarget.style.borderColor = color;
            }}
            onMouseOut={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.borderColor = 'var(--glass-border)';
            }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '10px',
                    background: color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.2rem',
                    boxShadow: `0 4px 15px ${color}44`
                }}>
                    {icon}
                </div>
                <div style={{
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    color: trend.startsWith('+') ? 'var(--success)' : '#EF4444',
                    background: trend.startsWith('+') ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                    padding: '0.25rem 0.5rem',
                    borderRadius: '6px'
                }}>
                    {trend}
                </div>
            </div>

            <div>
                <h4 style={{ fontSize: '0.85rem', color: 'var(--text-dim)', marginBottom: '0.25rem', letterSpacing: '0.05em' }}>
                    {title.toUpperCase()}
                </h4>
                <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'white' }}>
                    {value}
                </div>
            </div>

            {/* Simple Sparkline SVG for visual flair */}
            <div style={{ height: '40px', marginTop: '0.5rem' }}>
                <svg width="100%" height="100%" viewBox="0 0 100 40" preserveAspectRatio="none">
                    <path
                        d="M0 35 Q 25 35, 35 20 T 60 15 T 85 25 T 100 5"
                        fill="none"
                        stroke={color}
                        strokeWidth="2"
                        strokeLinecap="round"
                        style={{ opacity: 0.6 }}
                    />
                    <path
                        d="M0 35 Q 25 35, 35 20 T 60 15 T 85 25 T 100 5 L 100 40 L 0 40 Z"
                        fill={color}
                        style={{ opacity: 0.1 }}
                    />
                </svg>
            </div>
        </div>
    );
};

export default AnalyticCard;
