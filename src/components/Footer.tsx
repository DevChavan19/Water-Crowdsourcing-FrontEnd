import { Link } from 'react-router-dom';

const Footer = () => {
    return (
        <footer className="fade-up" style={{
            background: 'rgba(8, 12, 20, 0.8)',
            backdropFilter: 'blur(12px)',
            borderTop: '1px solid var(--glass-border)',
            padding: '4rem 0 2rem',
            marginTop: 'auto',
            position: 'relative',
            zIndex: 10
        }}>
            <div className="container">
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                    gap: '3rem',
                    marginBottom: '4rem'
                }}>
                    {/* Brand Section */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div style={{
                                width: '35px',
                                height: '35px',
                                background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                                borderRadius: '8px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 800,
                                color: 'white'
                            }}>W</div>
                            <h3 style={{ margin: 0, letterSpacing: '-0.02em', background: 'linear-gradient(to right, #fff, var(--text-dim))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                                WaterCrowd
                            </h3>
                        </div>
                        <p style={{ color: 'var(--text-dim)', fontSize: '0.95rem', lineHeight: '1.7', maxWidth: '300px' }}>
                            Empowering communities through transparent water management and real-time crowdsourced reporting.
                        </p>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h4 style={{ color: 'white', marginBottom: '1.5rem', fontSize: '1rem', letterSpacing: '0.05em' }}>PLATFORM</h4>
                        <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            <li><Link to="/" style={{ color: 'var(--text-dim)', textDecoration: 'none', transition: 'var(--transition)', fontSize: '0.9rem' }} onMouseEnter={(e) => e.currentTarget.style.color = 'var(--primary-light)'} onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-dim)'}>Home Feed</Link></li>
                            <li><Link to="/about" style={{ color: 'var(--text-dim)', textDecoration: 'none', transition: 'var(--transition)', fontSize: '0.9rem' }} onMouseEnter={(e) => e.currentTarget.style.color = 'var(--primary-light)'} onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-dim)'}>About Project</Link></li>
                            <li><Link to="/dashboard" style={{ color: 'var(--text-dim)', textDecoration: 'none', transition: 'var(--transition)', fontSize: '0.9rem' }} onMouseEnter={(e) => e.currentTarget.style.color = 'var(--primary-light)'} onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-dim)'}>User Dashboard</Link></li>
                        </ul>
                    </div>

                    {/* Community Section */}
                    <div>
                        <h4 style={{ color: 'white', marginBottom: '1.5rem', fontSize: '1rem', letterSpacing: '0.05em' }}>COMMUNITY</h4>
                        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
                            {/* Static icons for now */}
                            {[
                                {
                                    name: 'Twitter', icon: (
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z" /></svg>
                                    )
                                },
                                {
                                    name: 'Instagram', icon: (
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
                                    )
                                },
                                {
                                    name: 'LinkedIn', icon: (
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>
                                    )
                                }
                            ].map(social => (
                                <a key={social.name} href="#" style={{
                                    width: '40px',
                                    height: '40px',
                                    borderRadius: '50%',
                                    background: 'rgba(255,255,255,0.05)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: 'var(--text-dim)',
                                    transition: 'var(--transition)',
                                    border: '1px solid var(--glass-border)'
                                }} onMouseEnter={(e) => {
                                    e.currentTarget.style.color = 'var(--secondary)';
                                    e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
                                    e.currentTarget.style.borderColor = 'var(--secondary)';
                                }} onMouseLeave={(e) => {
                                    e.currentTarget.style.color = 'var(--text-dim)';
                                    e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                                    e.currentTarget.style.borderColor = 'var(--glass-border)';
                                }}>
                                    {social.icon}
                                </a>
                            ))}
                        </div>
                        <p style={{ color: 'var(--text-dim)', fontSize: '0.85rem' }}>Join the movement for clean water.</p>
                    </div>

                    {/* Contact Section */}
                    <div>
                        <h4 style={{ color: 'white', marginBottom: '1.5rem', fontSize: '1rem', letterSpacing: '0.05em' }}>CONTACT US</h4>
                        <div className="glass-panel" style={{ padding: '1.25rem', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.02)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div>
                                <p style={{ color: 'var(--text-dim)', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                                    HEAD OFFICE
                                </p>
                                <p style={{ color: 'white', fontSize: '0.85rem', lineHeight: '1.5', margin: 0 }}>
                                    f-12, Water Ministry,<br />
                                    Ravet Road, Pimpri Chinchwad,<br />
                                    Pune, Maharashtra - 474022
                                </p>
                            </div>
                            <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '0.75rem' }}>
                                <p style={{ color: 'var(--text-dim)', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.25rem' }}>HELP DESK</p>
                                <a href="mailto:support@watercrowd.com" style={{ color: 'var(--secondary)', textDecoration: 'none', fontWeight: 600, fontSize: '0.85rem' }}>support@watercrowd.com</a>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div style={{
                    borderTop: '1px solid var(--glass-border)',
                    paddingTop: '2rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '1rem'
                }}>
                    <div style={{ color: 'var(--text-dim)', fontSize: '0.85rem' }}>
                        &copy; {new Date().getFullYear()} WaterCrowd Platform. Built with ❤️ for the community.
                    </div>
                    <div style={{ display: 'flex', gap: '2rem' }}>
                        <a href="#" style={{ color: 'var(--text-dim)', textDecoration: 'none', fontSize: '0.8rem' }}>Privacy Policy</a>
                        <a href="#" style={{ color: 'var(--text-dim)', textDecoration: 'none', fontSize: '0.8rem' }}>Terms of Service</a>
                    </div>
                </div>
            </div>

            {/* Subtle background glow for footer */}
            <div style={{
                position: 'absolute',
                bottom: 0,
                right: '10%',
                width: '300px',
                height: '300px',
                background: 'radial-gradient(circle, rgba(134, 229, 255, 0.05) 0%, rgba(255,255,255,0) 70%)',
                borderRadius: '50%',
                zIndex: -1,
                pointerEvents: 'none'
            }}></div>
        </footer>
    );
};

export default Footer;
