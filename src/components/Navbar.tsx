import { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
    const [showDropdown, setShowDropdown] = useState(false);
    const navigate = useNavigate();
    const auth = useContext(AuthContext);
    const user = auth?.user;
    const logout = auth?.logout;

    const handleLogout = () => {
        if (logout) {
            logout();
            setShowDropdown(false);
            navigate('/login');
        }
    };

    return (
        <nav style={{
            padding: '1.25rem 0',
            position: 'sticky',
            top: 0,
            zIndex: 1000,
            background: 'rgba(8, 12, 20, 0.7)',
            backdropFilter: 'blur(12px)',
            borderBottom: '1px solid rgba(255, 255, 255, 0.05)'
        }}>
            <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <h2 style={{ fontSize: '1.75rem', margin: 0, fontWeight: 800 }}>
                        Water<span style={{ color: 'var(--secondary)' }}>Crowd</span>
                    </h2>
                </Link>

                {/* Desktop Menu */}
                <div style={{ display: 'flex', gap: '2.5rem', alignItems: 'center' }}>
                    <Link to="/" style={{ color: 'var(--text-main)', textDecoration: 'none', fontWeight: 600, fontSize: '0.95rem', transition: 'var(--transition)' }}>Home</Link>
                    <Link to="/about" style={{ color: 'var(--text-main)', textDecoration: 'none', fontWeight: 600, fontSize: '0.95rem', transition: 'var(--transition)' }}>About</Link>

                    {user ? (
                        <>
                            <Link to={
                                user.role === 'ADMIN' ? '/admin' :
                                    user.role === 'SUPER_ADMIN' ? '/super-admin' :
                                        user.role === 'DEPARTMENT' ? '/department' :
                                            '/dashboard'
                            } style={{ color: 'var(--text-main)', textDecoration: 'none', fontWeight: 600, fontSize: '0.95rem' }}>Dashboard</Link>

                            <div style={{ position: 'relative' }}>
                                <div
                                    onClick={() => setShowDropdown(!showDropdown)}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.75rem',
                                        cursor: 'pointer',
                                        padding: '0.5rem 1rem',
                                        borderRadius: 'var(--radius-full)',
                                        background: 'rgba(255, 255, 255, 0.05)',
                                        border: '1px solid rgba(255, 255, 255, 0.1)',
                                        transition: 'var(--transition)'
                                    }}
                                    onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'}
                                    onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'}
                                >
                                    <div style={{
                                        width: '32px',
                                        height: '32px',
                                        borderRadius: '50%',
                                        background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                                        color: 'white',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontWeight: 800,
                                        fontSize: '0.8rem'
                                    }}>
                                        {user.name?.charAt(0).toUpperCase() || 'U'}
                                    </div>
                                    <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{user.name}</span>
                                    <span style={{ fontSize: '0.6rem', opacity: 0.5 }}>{showDropdown ? '▲' : '▼'}</span>
                                </div>

                                {showDropdown && (
                                    <div className="glass-panel fade-up" style={{
                                        position: 'absolute',
                                        top: 'calc(100% + 12px)',
                                        right: 0,
                                        width: '220px',
                                        padding: '0.75rem',
                                        zIndex: 1000,
                                        background: 'rgba(15, 23, 42, 0.95)',
                                        borderRadius: 'var(--radius-md)'
                                    }}>
                                        <Link
                                            to="/profile"
                                            onClick={() => setShowDropdown(false)}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '0.75rem',
                                                padding: '0.875rem 1rem',
                                                color: 'var(--text-main)',
                                                textDecoration: 'none',
                                                borderRadius: 'var(--radius-sm)',
                                                fontSize: '0.9rem',
                                                fontWeight: 500,
                                                transition: 'var(--transition)'
                                            }}
                                            onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'}
                                            onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                                        >
                                            <span style={{ opacity: 0.7 }}>👤</span> Profile
                                        </Link>
                                        <div style={{ height: '1px', background: 'rgba(255, 255, 255, 0.05)', margin: '0.5rem 0' }}></div>
                                        <button
                                            onClick={handleLogout}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '0.75rem',
                                                width: '100%',
                                                textAlign: 'left',
                                                padding: '0.875rem 1rem',
                                                color: '#EF4444',
                                                background: 'none',
                                                border: 'none',
                                                cursor: 'pointer',
                                                borderRadius: 'var(--radius-sm)',
                                                fontSize: '0.9rem',
                                                fontWeight: 600,
                                                transition: 'var(--transition)'
                                            }}
                                            onMouseOver={(e) => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.05)'}
                                            onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                                        >
                                            <span style={{ opacity: 0.7 }}>🚪</span> Logout
                                        </button>
                                    </div>
                                )}
                            </div>
                        </>
                    ) : (
                        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                            <Link to="/login" style={{ textDecoration: 'none', color: 'var(--text-main)', fontWeight: 700, fontSize: '0.95rem' }}>Login</Link>
                            <Link to="/signup" className="btn btn-primary" style={{ padding: '0.6rem 1.75rem', fontSize: '0.85rem' }}>Join the Crowd</Link>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
