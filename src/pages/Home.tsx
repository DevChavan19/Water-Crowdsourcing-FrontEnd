import { useContext, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import AnimatedBackground from '../components/AnimatedBackground';
import FeedbackCarousel from '../components/FeedbackCarousel';
import AnalyticCard from '../components/AnalyticCard';
import DashboardMap from '../components/DashboardMap';

const MOCK_FEEDBACKS = [
    { feedbackId: 1, userId: 101, issueId: 1, rating: 5, comment: "The response was incredibly fast. A leak in my street was fixed within 4 hours of reporting!", userName: "Sarah Jenkins" },
    { feedbackId: 2, userId: 102, issueId: 2, rating: 5, comment: "Finally a platform that gives power back to the citizens. I love tracking the resolution progress in real-time.", userName: "Michael Chen" },
    { feedbackId: 3, userId: 103, issueId: 3, rating: 4, comment: "Very useful app. It helped our neighborhood get a water shortage resolved during a critical heatwave.", userName: "Elena Rodriguez" },
    { feedbackId: 4, userId: 104, issueId: 4, rating: 5, comment: "Sleek, modern, and actually functional. This is how governance should work in the digital age.", userName: "David Thompson" }
];

const Home = () => {
    const auth = useContext(AuthContext);
    const user = auth?.user;
    const [feedbacks, setFeedbacks] = useState<any[]>([]);
    const [loadingFeedbacks, setLoadingFeedbacks] = useState(true);

    useEffect(() => {
        const fetchFeedbacks = async () => {
            try {
                const response = await api.get('/feedback');
                if (response.data && response.data.length > 0) {
                    // Enrich feedback with a generic name since database doesn't have it
                    const enriched = response.data.map((f: any) => ({
                        ...f,
                        userName: `Verified Citizen #${f.userId}`
                    }));
                    setFeedbacks(enriched);
                } else {
                    setFeedbacks(MOCK_FEEDBACKS);
                }
            } catch (error) {
                console.error('Error fetching dynamic feedback, using mocks', error);
                setFeedbacks(MOCK_FEEDBACKS);
            } finally {
                setLoadingFeedbacks(false);
            }
        };

        fetchFeedbacks();
    }, []);

    const renderRoleContent = () => {
        if (!user) {
            return (
                <div className="fade-up">
                    {/* Hero Section */}
                    <section style={{
                        minHeight: '80vh',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        alignItems: 'center',
                        textAlign: 'center',
                        gap: '2rem'
                    }}>
                        <div className="glass-panel fade-up" style={{ padding: '4rem', maxWidth: '900px', background: 'rgba(255,255,255,0.02)' }}>
                            <h1 style={{ fontSize: '4.5rem', marginBottom: '1.5rem', lineHeight: 1 }}>
                                Every Drop <span style={{ color: 'var(--secondary)' }}>Counts.</span>
                            </h1>
                            <p style={{ fontSize: '1.4rem', color: 'var(--text-dim)', maxWidth: '700px', margin: '0 auto 3rem' }}>
                                Join the global movement to crowdsource water solutions. Report issues, track resolutions, and protect our most precious resource.
                            </p>
                            <div style={{ display: 'flex', gap: '2rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                                <Link to="/signup" className="btn btn-primary" style={{ padding: '1.25rem 3rem', fontSize: '1.1rem' }}>
                                    Join the Crowd
                                </Link>
                                <Link to="/about" className="btn btn-glass" style={{ padding: '1.25rem 3rem', fontSize: '1.1rem' }}>
                                    Learn More
                                </Link>
                            </div>
                        </div>
                    </section>

                    {/* Features Grid */}
                    <section style={{ padding: '5rem 0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
                        <FeatureCard
                            emoji="💧"
                            title="Real-time Reporting"
                            description="Spotted a leak? Snap a photo and pinpoint the location. Your report alerts the community instantly."
                        />
                        <FeatureCard
                            emoji="🏙️"
                            title="City-wide Impact"
                            description="Help municipalities and departments prioritize repairs based on crowd-sourced urgency data."
                        />
                        <FeatureCard
                            emoji="🛡️"
                            title="Quality Assurance"
                            description="Contribute to a safe water future by reporting contamination or infrastructure decay in your area."
                        />
                    </section>

                    {/* Testimonials Section */}
                    {!loadingFeedbacks && feedbacks.length > 0 && (
                        <section style={{ padding: '8rem 0', textAlign: 'center' }}>
                            <h4 style={{ color: 'var(--secondary)', letterSpacing: '0.3em', marginBottom: '1.5rem' }}>COMMUNITY VOICES</h4>
                            <h2 style={{ fontSize: '3.5rem', marginBottom: '4.5rem', fontWeight: 700 }}>What the Crowd Says</h2>
                            <FeedbackCarousel feedbacks={feedbacks} />
                        </section>
                    )}
                </div>
            );
        }

        switch (user.role) {
            case 'ADMIN':
                return <AdminHome user={user} />;
            case 'SUPER_ADMIN':
                return <SuperAdminHome user={user} />;
            case 'DEPARTMENT':
                return <DepartmentHome user={user} />;
            default:
                return <UserHome user={user} />;
        }
    };

    return (
        <>
            <AnimatedBackground />
            <div className="container" style={{ position: 'relative', zIndex: 1 }}>
                {renderRoleContent()}
            </div>
        </>
    );
};

const FeatureCard = ({ emoji, title, description }: { emoji: string, title: string, description: string }) => (
    <div className="glass-panel" style={{
        padding: '3rem 2rem',
        textAlign: 'center',
        transition: 'var(--transition)',
        cursor: 'default',
        background: 'rgba(255,255,255,0.03)'
    }}
        onMouseOver={(e) => {
            e.currentTarget.style.transform = 'translateY(-15px)';
            e.currentTarget.style.borderColor = 'var(--secondary)';
            e.currentTarget.style.boxShadow = 'var(--shadow-glow)';
        }}
        onMouseOut={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.borderColor = 'var(--glass-border)';
            e.currentTarget.style.boxShadow = 'var(--shadow-glass)';
        }}>
        <div style={{ fontSize: '4rem', marginBottom: '1.5rem' }}>{emoji}</div>
        <h3 style={{ marginBottom: '1rem', fontSize: '1.5rem' }}>{title}</h3>
        <p style={{ color: 'var(--text-dim)', lineHeight: 1.8 }}>{description}</p>
    </div>
);

const UserHome = ({ user }: { user: any }) => (
    <div className="fade-up" style={{ minHeight: '80vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div className="glass-panel" style={{
            padding: '4rem',
            background: 'linear-gradient(135deg, rgba(26, 95, 122, 0.1), rgba(255, 255, 255, 0.05))',
            textAlign: 'center'
        }}>
            <h1 style={{ fontSize: '3rem', marginBottom: '1.5rem' }}>Welcome back, {user.name}!</h1>
            <p style={{ fontSize: '1.25rem', color: 'var(--text-dim)', maxWidth: '600px', margin: '0 auto 3rem' }}>
                Your contributions have already saved thousands of gallons. Ready to report something new?
            </p>
            <div style={{ display: 'flex', gap: '2rem', justifyContent: 'center' }}>
                <Link to="/dashboard?tab=create" className="btn btn-primary" style={{ padding: '1.25rem 3rem' }}>
                    + Report New Issue
                </Link>
                <Link to="/dashboard" className="btn btn-glass" style={{ padding: '1.25rem 3rem' }}>
                    View My Dashboard
                </Link>
            </div>
        </div>

        <div style={{ marginTop: '4rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2.5rem' }}>
            <div className="glass-panel" style={{ padding: '2rem', borderLeft: '4px solid var(--primary)' }}>
                <h4 style={{ color: 'var(--secondary)', marginBottom: '0.5rem', letterSpacing: '0.1em' }}>LIVE UPDATES</h4>
                <p style={{ color: 'var(--text-main)', fontSize: '1.1rem' }}>Track your active reports as they move through the resolution pipeline.</p>
            </div>
            <div className="glass-panel" style={{ padding: '2rem', borderLeft: '4px solid var(--success)' }}>
                <h4 style={{ color: 'var(--success)', marginBottom: '0.5rem', letterSpacing: '0.1em' }}>COMMUNITY WIN</h4>
                <p style={{ color: 'var(--text-main)', fontSize: '1.1rem' }}>See the impact of resolved issues on local water sustainability.</p>
            </div>
        </div>
    </div>
);

const AdminHome = ({ user }: { user: any }) => {
    const [stats, setStats] = useState({ total: 0, resolved: 0, active: 0, priority: 0 });
    const [allReports, setAllReports] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const statuses = ['SUBMITTED', 'VERIFIED', 'IN_PROGRESS', 'RESOLVED'];
                const responses = await Promise.all(
                    statuses.map(s => api.get(`/reports/status/${s}`).catch(() => ({ data: [] })))
                );

                const reportsByStatus: Record<string, any[]> = {};
                statuses.forEach((s, i) => {
                    reportsByStatus[s] = responses[i].data;
                });

                const combined = Object.values(reportsByStatus).flat();
                setAllReports(combined);

                setStats({
                    total: combined.length,
                    resolved: reportsByStatus['RESOLVED'].length,
                    active: reportsByStatus['SUBMITTED'].length + reportsByStatus['VERIFIED'].length + reportsByStatus['IN_PROGRESS'].length,
                    priority: reportsByStatus['SUBMITTED'].length
                });
            } catch (error) {
                console.error('Error fetching admin stats', error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    return (
        <div className="fade-up" style={{ minHeight: '90vh', padding: '2rem 1rem 4rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Welcome, {user.name.split(' ')[0]}</h1>
                    <p style={{ color: 'var(--text-dim)', fontSize: '1.1rem' }}>Administrator Real-time Operational Map</p>
                </div>
                <Link to="/admin" className="btn btn-primary" style={{ padding: '0.9rem 2.2rem' }}>
                    Open Command Queue
                </Link>
            </div>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                gap: '2rem',
                alignItems: 'start'
            }}>
                {/* Sidebar Analytics */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <AnalyticCard
                        title="Total Reports"
                        value={loading ? '...' : stats.total}
                        trend="Database Actual"
                        icon="📋"
                        color="#3B82F6"
                    />
                    <AnalyticCard
                        title="Leaks Resolved"
                        value={loading ? '...' : stats.resolved}
                        trend="Community Goal"
                        icon="💧"
                        color="#10B981"
                    />
                    <AnalyticCard
                        title="Active Alerts"
                        value={loading ? '...' : stats.active}
                        trend="Requires Action"
                        icon="⚠️"
                        color="#EF4444"
                    />

                    <div className="glass-panel" style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.02)' }}>
                        <h4 style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginBottom: '1rem', letterSpacing: '0.1em' }}>OPERATIONAL STATUS</h4>
                        <div style={{ fontSize: '0.9rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ color: 'var(--text-dim)' }}>Verification Queue</span>
                                <span style={{ color: 'var(--primary)', fontWeight: 600 }}>{stats.priority} pending</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ color: 'var(--text-dim)' }}>In-Field Resolution</span>
                                <span style={{ color: 'var(--secondary)', fontWeight: 600 }}>{allReports.filter(r => r.status === 'IN_PROGRESS').length} active</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Map Area */}
                <div style={{
                    height: '650px',
                    flex: 1,
                    borderRadius: 'var(--radius-lg)',
                    overflow: 'hidden',
                    boxShadow: '0 20px 50px rgba(0,0,0,0.3)',
                    border: '1px solid rgba(255,255,255,0.05)'
                }}>
                    <DashboardMap reports={allReports} />
                </div>
            </div>
        </div>
    );
};

const SuperAdminHome = ({ user }: { user: any }) => {
    const [stats, setStats] = useState({ users: 0, healthy: '99.9%', activeReports: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSystemStats = async () => {
            try {
                const [userRes, reportRes] = await Promise.all([
                    api.get('/users').catch(() => ({ data: [] })),
                    api.get('/reports/status/SUBMITTED').catch(() => ({ data: [] }))
                ]);
                setStats({
                    users: userRes.data.length,
                    healthy: '99.9%',
                    activeReports: reportRes.data.length
                });
            } catch (error) {
                console.error('Error fetching system stats', error);
            } finally {
                setLoading(false);
            }
        };
        fetchSystemStats();
    }, []);

    return (
        <div className="fade-up" style={{ minHeight: '90vh', padding: '2rem 1rem 4rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Ecosystem Console</h1>
                    <p style={{ color: 'var(--text-dim)', fontSize: '1.1rem' }}>Global Oversight & Infrastructure Health</p>
                </div>
                <Link to="/super-admin" className="btn btn-primary" style={{ padding: '1rem 2.5rem', background: 'var(--secondary)' }}>
                    System Power Console
                </Link>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem', alignItems: 'start' }}>
                {/* Sidebar Stats */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <AnalyticCard
                        title="Total Registered Users"
                        value={loading ? '...' : stats.users}
                        trend="DB Profile Count"
                        icon="👥"
                        color="var(--secondary)"
                    />
                    <AnalyticCard
                        title="System Uptime"
                        value={stats.healthy}
                        trend="Operational"
                        icon="⚡"
                        color="#10B981"
                    />
                    <AnalyticCard
                        title="Incoming Load"
                        value={loading ? '...' : stats.activeReports}
                        trend="Reports Pending"
                        icon="🌊"
                        color="#3B82F6"
                    />

                    <div className="glass-panel" style={{ padding: '2.5rem', marginTop: '1rem', border: '1px solid var(--secondary-dim)' }}>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '0.8rem', color: 'var(--secondary)', letterSpacing: '0.2em', marginBottom: '0.5rem' }}>SECURITY CLEARANCE</div>
                            <div style={{ fontSize: '1.1rem', fontWeight: 600 }}>{user.role} ACCESS</div>
                        </div>
                    </div>
                </div>

                {/* Map Area */}
                <div style={{
                    height: '650px',
                    borderRadius: 'var(--radius-lg)',
                    overflow: 'hidden',
                    boxShadow: '0 20px 50px rgba(0,0,0,0.3)',
                    border: '1px solid rgba(255,255,255,0.05)'
                }}>
                    <DashboardMap />
                </div>
            </div>
        </div>
    );
};

const DepartmentHome = ({ user }: { user: any }) => (
    <div className="fade-up" style={{ minHeight: '80vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div className="glass-panel" style={{ padding: '4rem', borderLeft: '8px solid var(--success)' }}>
            <h1 style={{ fontSize: '3.5rem', marginBottom: '1.5rem' }}>Operations Hub</h1>
            <p style={{ fontSize: '1.25rem', color: 'var(--text-dim)', marginBottom: '3rem' }}>Technical dispatch for {user.name}. View and resolve assigned infrastructure issues.</p>
            <Link to="/department" className="btn btn-primary" style={{ background: 'var(--success)' }}>View Active Tasks</Link>
        </div>
    </div>
);

export default Home;
