import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const About = () => {
    const auth = useContext(AuthContext);
    const user = auth?.user;

    return (
        <div className="container" style={{ padding: '4rem 1rem' }}>
            <div className="animate-fade-in">
                <div className="glass-card" style={{ marginBottom: '4rem', textAlign: 'center', background: 'linear-gradient(rgba(255,255,255,0.9), rgba(134, 229, 255, 0.1))' }}>
                    <h1 style={{ fontSize: '3.5rem', marginBottom: '1.5rem', color: 'var(--primary)' }}>Our Mission</h1>
                    <p style={{ fontSize: '1.3rem', maxWidth: '900px', margin: '0 auto', color: 'var(--text-main)', lineHeight: '1.8' }}>
                        WaterCrowd is a transparent, community-driven platform designed to bridge the gap between citizens and water management authorities.
                        We believe that every citizen should have a voice in the infrastructure of their city, and that transparency leads to faster, better resolutions.
                    </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '3rem', marginBottom: '4rem' }}>
                    <div className="glass-card">
                        <h2 style={{ marginBottom: '1.5rem' }}>The Problem</h2>
                        <p style={{ color: 'var(--text-muted)' }}>
                            Traditional reporting methods for water leaks, shortages, and contamination are often slow, opaque, and frustrating.
                            Reports get lost in bureaucracy, and citizens are left wondering if their concerns are even being heard.
                        </p>
                    </div>
                    <div className="glass-card">
                        <h2 style={{ marginBottom: '1.5rem' }}>Our Solution</h2>
                        <p style={{ color: 'var(--text-muted)' }}>
                            A high-tech, real-time crowdsourcing system. We use GPS, instant imaging, and automated dispatching to ensure that your
                            report reaches the right desk in seconds, not weeks.
                        </p>
                    </div>
                </div>

                <div className="glass-card" style={{ padding: '3rem' }}>
                    <h2 style={{ textAlign: 'center', marginBottom: '3rem' }}>How it Works for You</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem' }}>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>📱</div>
                            <h4 style={{ marginBottom: '0.5rem' }}>Report</h4>
                            <p style={{ fontSize: '0.9rem' }}>Citizens upload photos and descriptions of issues.</p>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🔍</div>
                            <h4 style={{ marginBottom: '0.5rem' }}>Verify</h4>
                            <p style={{ fontSize: '0.9rem' }}>Admins verify the reports and assign them to departments.</p>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🛠️</div>
                            <h4 style={{ marginBottom: '0.5rem' }}>Resolve</h4>
                            <p style={{ fontSize: '0.9rem' }}>Departments perform the repairs and upload proof.</p>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🎉</div>
                            <h4 style={{ marginBottom: '0.5rem' }}>Feedback</h4>
                            <p style={{ fontSize: '0.9rem' }}>The community is notified and water service is restored.</p>
                        </div>
                    </div>
                </div>

                <div style={{ marginTop: '5rem', textAlign: 'center' }}>
                    {!user && (
                        <div>
                            <h3 style={{ marginBottom: '1.5rem' }}>Ready to join the movement?</h3>
                            <Link to="/signup" className="btn btn-primary" style={{ padding: '1rem 3rem' }}>Create an Account</Link>
                        </div>
                    )}
                    {user && (
                        <Link to={
                            user.role === 'ADMIN' ? '/admin' :
                                user.role === 'SUPER_ADMIN' ? '/super-admin' :
                                    user.role === 'DEPARTMENT' ? '/department' :
                                        '/dashboard'
                        } className="btn btn-primary" style={{ padding: '1rem 3rem' }}>Back to My Workspace</Link>
                    )}
                </div>
            </div>
        </div>
    );
};

export default About;
