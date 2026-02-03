import { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Profile = () => {
    const auth = useContext(AuthContext);
    const user = auth?.user;
    const logout = auth?.logout;
    const updateUser = auth?.updateUser;
    const navigate = useNavigate();

    const [isEditing, setIsEditing] = useState(false);
    const [editData, setEditData] = useState({ name: user?.name || '', email: user?.email || '' });
    const [statusMessage, setStatusMessage] = useState({ type: '', text: '' });

    const handleLogout = () => {
        if (logout) {
            logout();
            navigate('/login');
        }
    };

    const handleUpdate = async () => {
        if (updateUser) {
            const res = await updateUser(editData);
            if (res.success) {
                setIsEditing(false);
                setStatusMessage({ type: 'success', text: 'Profile updated successfully!' });
                setTimeout(() => setStatusMessage({ type: '', text: '' }), 3000);
            } else {
                setStatusMessage({ type: 'error', text: res.message || 'Failed to update profile' });
            }
        }
    };

    if (!user) return <div style={{ padding: '2rem', textAlign: 'center' }}>Please log in to view profile.</div>;

    return (
        <div style={{
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
            color: 'white',
            padding: '2rem 1rem'
        }}>
            <div className="container" style={{ display: 'grid', gridTemplateColumns: 'minmax(250px, 300px) 1fr', gap: '2rem', maxWidth: '1200px' }}>

                {/* Sidebar */}
                <div className="glass-card animate-fade-in" style={{
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    padding: '2.5rem 1.5rem',
                    height: 'fit-content'
                }}>
                    <div style={{
                        width: '120px',
                        height: '120px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, var(--secondary) 0%, var(--primary) 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '3rem',
                        fontWeight: 'bold',
                        marginBottom: '1.5rem',
                        border: '4px solid rgba(255,255,255,0.1)'
                    }}>
                        {user.name?.charAt(0).toUpperCase()}
                    </div>

                    <h2 style={{ color: 'white', marginBottom: '0.25rem', textAlign: 'center' }}>{user.name}</h2>
                    <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem', marginBottom: '2rem', textAlign: 'center' }}>{user.email}</p>

                    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <ProfileNavItem icon="👤" label="My Profile" active />
                        {/* Settings and Notifications removed as per user request */}
                    </div>

                    <button
                        onClick={handleLogout}
                        style={{
                            marginTop: '3rem',
                            width: '100%',
                            padding: '0.75rem',
                            borderRadius: 'var(--radius-sm)',
                            background: 'rgba(239, 68, 68, 0.1)',
                            color: 'var(--error)',
                            border: '1px solid rgba(239, 68, 68, 0.2)',
                            cursor: 'pointer',
                            fontWeight: 600,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.5rem'
                        }}
                    >
                        🚪 Logout
                    </button>
                </div>

                {/* Main Content */}
                <div className="animate-fade-in" style={{ animationDelay: '0.1s' }}>
                    {statusMessage.text && (
                        <div style={{
                            padding: '1rem',
                            borderRadius: 'var(--radius-sm)',
                            marginBottom: '1rem',
                            background: statusMessage.type === 'success' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                            color: statusMessage.type === 'success' ? 'var(--success)' : 'var(--error)',
                            border: `1px solid ${statusMessage.type === 'success' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`
                        }}>
                            {statusMessage.text}
                        </div>
                    )}

                    <div className="glass-card" style={{
                        background: 'rgba(255, 255, 255, 0.03)',
                        border: '1px solid rgba(255, 255, 255, 0.05)',
                        marginBottom: '2rem'
                    }}>
                        <h3 style={{ color: 'white', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            Personal Information
                            {!isEditing ? (
                                <button
                                    onClick={() => setIsEditing(true)}
                                    style={{
                                        background: 'transparent',
                                        border: '1px solid var(--secondary)',
                                        color: 'var(--secondary)',
                                        padding: '0.4rem 1rem',
                                        borderRadius: 'var(--radius-sm)',
                                        fontSize: '0.8rem',
                                        cursor: 'pointer'
                                    }}
                                >
                                    Edit Details
                                </button>
                            ) : (
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <button
                                        onClick={handleUpdate}
                                        style={{
                                            background: 'var(--success)',
                                            border: 'none',
                                            color: 'white',
                                            padding: '0.4rem 1rem',
                                            borderRadius: 'var(--radius-sm)',
                                            fontSize: '0.8rem',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        Save
                                    </button>
                                    <button
                                        onClick={() => { setIsEditing(false); setEditData({ name: user.name, email: user.email }); }}
                                        style={{
                                            background: 'rgba(255,255,255,0.1)',
                                            border: 'none',
                                            color: 'white',
                                            padding: '0.4rem 1rem',
                                            borderRadius: 'var(--radius-sm)',
                                            fontSize: '0.8rem',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            )}
                        </h3>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem' }}>
                            {!isEditing ? (
                                <>
                                    <InfoField label="Full Name" value={user.name} />
                                    <InfoField label="Email Address" value={user.email} />
                                </>
                            ) : (
                                <>
                                    <div>
                                        <label style={{ display: 'block', color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Full Name</label>
                                        <input
                                            type="text"
                                            value={editData.name}
                                            onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                                            style={{
                                                width: '100%',
                                                padding: '0.75rem',
                                                background: 'rgba(255,255,255,0.05)',
                                                border: '1px solid rgba(255,255,255,0.1)',
                                                borderRadius: 'var(--radius-sm)',
                                                color: 'white'
                                            }}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Email Address</label>
                                        <input
                                            type="email"
                                            value={editData.email}
                                            onChange={(e) => setEditData({ ...editData, email: e.target.value })}
                                            style={{
                                                width: '100%',
                                                padding: '0.75rem',
                                                background: 'rgba(255,255,255,0.05)',
                                                border: '1px solid rgba(255,255,255,0.1)',
                                                borderRadius: 'var(--radius-sm)',
                                                color: 'white'
                                            }}
                                        />
                                    </div>
                                </>
                            )}
                            <InfoField label="Account Role" value={user.role} badge />
                            <InfoField label="Account Status" value="Active" badgeSuccess />
                            <InfoField label="Member Since" value="February 2026" />
                            {/* Location removed as it was incorrect and hardcoded */}
                        </div>
                    </div>

                </div>

            </div>
        </div>
    );
};

const ProfileNavItem = ({ icon, label, active = false }: { icon: string, label: string, active?: boolean }) => (
    <div style={{
        padding: '0.75rem 1rem',
        borderRadius: 'var(--radius-sm)',
        background: active ? 'rgba(134, 229, 255, 0.1)' : 'transparent',
        color: active ? 'var(--secondary)' : 'rgba(255,255,255,0.7)',
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        cursor: 'pointer',
        fontWeight: active ? 600 : 400,
        transition: 'all 0.2s'
    }}>
        <span style={{ fontSize: '1.1rem' }}>{icon}</span>
        {label}
    </div>
);

const InfoField = ({ label, value, badge = false, badgeSuccess = false }: { label: string, value: string, badge?: boolean, badgeSuccess?: boolean }) => (
    <div>
        <label style={{ display: 'block', color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>{label}</label>
        <div style={{ fontSize: '1.05rem', fontWeight: 500 }}>
            {badge || badgeSuccess ? (
                <span style={{
                    padding: '0.2rem 0.6rem',
                    borderRadius: '4px',
                    fontSize: '0.8rem',
                    background: badgeSuccess ? 'rgba(16, 185, 129, 0.2)' : 'rgba(134, 229, 255, 0.1)',
                    color: badgeSuccess ? 'var(--success)' : 'var(--secondary)',
                    border: badgeSuccess ? '1px solid rgba(16, 185, 129, 0.2)' : '1px solid rgba(134, 229, 255, 0.2)'
                }}>
                    {value}
                </span>
            ) : value}
        </div>
    </div>
);

export default Profile;
