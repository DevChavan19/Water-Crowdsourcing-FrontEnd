import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Signup = () => {
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        phone: ''
    });
    const [error, setError] = useState('');
    const auth = useContext(AuthContext);
    const signup = auth?.signup;
    const navigate = useNavigate();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!signup) return;

        // Basic validation
        if (!formData.firstName || !formData.lastName || !formData.email || !formData.password || !formData.phone) {
            setError('Please fill in all fields');
            return;
        }

        const res = await signup(formData);
        if (res.success) {
            navigate('/login');
        } else {
            setError(res.message || 'Signup failed');
        }
    };

    return (
        <div className="split-auth-container fade-up">
            {/* Left Side: Artistic Panel */}
            <div className="auth-side-image">
                <img src="/auth-bg.png" alt="Water Background" />

                <div style={{ position: 'relative', zIndex: 1 }}>
                    <h2 style={{ fontSize: '2.5rem', fontWeight: 800, letterSpacing: '-0.02em', color: 'white' }}>
                        Water<span style={{ color: 'var(--secondary)' }}>Crowd</span>
                    </h2>
                </div>

                <div style={{ position: 'relative', zIndex: 1 }}>
                    <h1 style={{ fontSize: '3.5rem', lineHeight: 1.1, marginBottom: '2rem', fontWeight: 700 }}>
                        Your Actions <br /> Save Lives.
                    </h1>

                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <div style={{ width: '40px', height: '4px', background: 'rgba(255,255,255,0.2)', borderRadius: '2px' }}></div>
                        <div style={{ width: '40px', height: '4px', background: 'white', borderRadius: '2px' }}></div>
                        <div style={{ width: '40px', height: '4px', background: 'rgba(255,255,255,0.2)', borderRadius: '2px' }}></div>
                    </div>
                </div>

                <div style={{ position: 'relative', zIndex: 1 }}>
                    <Link to="/" style={{ color: 'white', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        ← Back to website
                    </Link>
                </div>
            </div>

            {/* Right Side: Form Panel */}
            <div className="auth-side-form">
                <div style={{ maxWidth: '450px', width: '100%', margin: '0 auto' }}>
                    <h2 style={{ fontSize: '2.5rem', marginBottom: '0.5rem', fontWeight: 700 }}>Join the Crowd</h2>
                    <p style={{ color: 'var(--text-dim)', marginBottom: '2.5rem' }}>
                        Already have an account? <Link to="/login" style={{ color: 'var(--secondary)', textDecoration: 'none', fontWeight: 600 }}>Log in</Link>
                    </p>

                    {error && (
                        <div style={{
                            background: 'rgba(239, 68, 68, 0.1)',
                            color: '#EF4444',
                            padding: '1rem',
                            borderRadius: 'var(--radius-md)',
                            marginBottom: '1.5rem',
                            fontSize: '0.9rem',
                            border: '1px solid rgba(239, 68, 68, 0.2)'
                        }}>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-dim)' }}>
                                    First Name
                                </label>
                                <input
                                    type="text"
                                    name="firstName"
                                    placeholder="Jane"
                                    value={formData.firstName}
                                    onChange={handleChange}
                                    className="glass-input"
                                    required
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-dim)' }}>
                                    Last Name
                                </label>
                                <input
                                    type="text"
                                    name="lastName"
                                    placeholder="Doe"
                                    value={formData.lastName}
                                    onChange={handleChange}
                                    className="glass-input"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-dim)' }}>
                                Email Address
                            </label>
                            <input
                                type="email"
                                name="email"
                                placeholder="jane@example.com"
                                value={formData.email}
                                onChange={handleChange}
                                className="glass-input"
                                required
                            />
                        </div>

                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-dim)' }}>
                                Phone Number
                            </label>
                            <input
                                type="text"
                                name="phone"
                                placeholder="9876543210"
                                value={formData.phone}
                                onChange={handleChange}
                                className="glass-input"
                                required
                            />
                        </div>

                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-dim)' }}>
                                Password
                            </label>
                            <input
                                type="password"
                                name="password"
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={handleChange}
                                className="glass-input"
                                required
                            />
                        </div>

                        <button type="submit" className="btn btn-primary" style={{ padding: '1rem', marginTop: '1rem', fontSize: '1rem' }}>
                            Create Account
                        </button>
                    </form>

                    <div style={{ margin: '2rem 0', position: 'relative', textAlign: 'center' }}>
                        <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: '1px', background: 'var(--glass-border)', zIndex: 0 }}></div>
                        <span style={{ position: 'relative', background: '#0F172A', padding: '0 1rem', color: 'var(--text-dim)', fontSize: '0.8rem', zIndex: 1 }}>
                            Or register with
                        </span>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <button className="social-button">
                            <span style={{ fontSize: '1.2rem' }}>G</span> Google
                        </button>
                        <button className="social-button">
                            <span style={{ fontSize: '1.2rem' }}>A</span> Apple
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Signup;
