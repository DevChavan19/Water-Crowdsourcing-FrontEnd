import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import AuthImage from '../components/AuthImage';
import AnimatedBackground from '../components/AnimatedBackground';

import type { Report } from '../types/models';

const UserDashboard = () => {
    const auth = useContext(AuthContext);
    const user = auth?.user;
    const [reports, setReports] = useState<Report[]>([]);
    const [loading, setLoading] = useState(true);

    // Read tab from URL if present
    const queryParams = new URLSearchParams(window.location.search);
    const initialTab = queryParams.get('tab') === 'create' ? 'create' : 'view';
    const [activeTab, setActiveTab] = useState(initialTab);

    // Form State
    const [description, setDescription] = useState('');
    const [file, setFile] = useState<File | null>(null);
    const [lat, setLat] = useState('');
    const [lng, setLng] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [msg, setMsg] = useState('');

    const [showFeedbackModal, setShowFeedbackModal] = useState(false);
    const [feedbackReport, setFeedbackReport] = useState<Report | null>(null);
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');
    const [feedbackSubmitting, setFeedbackSubmitting] = useState(false);
    const [userFeedbacks, setUserFeedbacks] = useState<any[]>([]);
    const [feedbackServiceAvailable, setFeedbackServiceAvailable] = useState(true);

    const [showReportDetail, setShowReportDetail] = useState(false);
    const [selectedReport, setSelectedReport] = useState<Report | null>(null);

    useEffect(() => {
        if (user) {
            fetchReports();
            fetchUserFeedbacks();
        }
    }, [user]);

    const fetchReports = async () => {
        if (!user) return;
        try {
            const response = await api.get(`/reports/user/${user.id}`);
            setReports(response.data);
        } catch (error) {
            console.error('Error fetching reports', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchUserFeedbacks = async () => {
        if (!user) return;
        try {
            const res = await api.get(`/feedback/user/${user.id}`);
            setUserFeedbacks(res.data);
            setFeedbackServiceAvailable(true);
        } catch (error: any) {
            console.error('Error fetching feedbacks', error);
            if (error.response?.status === 503 || error.code === 'ERR_NETWORK') {
                setFeedbackServiceAvailable(false);
            }
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setFile(e.target.files[0]);
        }
    };

    const handleCreateReport = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setMsg('');

        if (!user) return;

        try {
            if (!file) {
                setMsg('Please select an image');
                setSubmitting(false);
                return;
            }

            const formData = new FormData();
            formData.append('file', file);

            const imageRes = await api.post('/images', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            const imageId = imageRes.data;

            await api.post('/reports', {
                description,
                latitude: parseFloat(lat),
                longitude: parseFloat(lng),
                imageIds: [imageId]
            }, {
                headers: { 'X-User-Id': user.id }
            });

            setMsg('Report submitted successfully!');
            setDescription('');
            setFile(null);
            setLat('');
            setLng('');
            fetchReports();
            setActiveTab('view');

        } catch (error: any) {
            console.error('Error creating report', error);
            setMsg('Failed to submit report.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleFeedbackSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!feedbackReport || !feedbackReport.issueId) return;

        try {
            setFeedbackSubmitting(true);
            await api.post('/feedback', {
                issueId: feedbackReport.issueId,
                rating,
                comment
            });
            setMsg('Thank you for your feedback!');
            setShowFeedbackModal(false);
            setRating(5);
            setComment('');
            fetchUserFeedbacks();
        } catch (error: any) {
            console.error('Feedback failed', error);
            setMsg('Failed to submit feedback.');
        } finally {
            setFeedbackSubmitting(false);
        }
    };

    const getLocation = () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition((position) => {
                setLat(position.coords.latitude.toString());
                setLng(position.coords.longitude.toString());
            }, (error) => {
                console.error("Error getting location", error);
                setMsg("Could not get location. Please enter manually.");
            });
        }
    }

    const getFeedbackForIssue = (issueId: number) => {
        return userFeedbacks.find(f => f.issueId === issueId);
    };

    const handleReportClick = (report: Report) => {
        setSelectedReport(report);
        setShowReportDetail(true);
    };

    const formatDate = (dateInput: any) => {
        if (!dateInput) return 'N/A';
        try {
            if (Array.isArray(dateInput)) {
                const [year, month, day, hour, minute] = dateInput;
                return new Date(year, month - 1, day, hour || 0, minute || 0).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
            }
            return new Date(dateInput).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
        } catch (e) {
            return 'Invalid Date';
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'RESOLVED': return '#10B981';
            case 'SUBMITTED': return '#F59E0B';
            case 'IN_PROGRESS': return '#3B82F6';
            case 'VERIFIED': return '#8B5CF6';
            default: return '#94A3B8';
        }
    };

    return (
        <>
            <AnimatedBackground />
            <div className="container" style={{ padding: '3rem 1rem', minHeight: '100vh', position: 'relative' }}>

                {/* Dashboard Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '3rem' }}>
                    <div className="fade-up">
                        <h1 style={{ marginBottom: '0.5rem' }}>Community Water Reports</h1>
                        <p style={{ color: 'var(--text-dim)', fontSize: '1.1rem' }}>Welcome back, {user?.name}. Here's your impact overview.</p>
                    </div>
                    <button
                        onClick={() => setActiveTab(activeTab === 'view' ? 'create' : 'view')}
                        className="btn btn-primary float fade-up"
                        style={{ padding: '1rem 2.5rem' }}
                    >
                        <span style={{ fontSize: '1.5rem', lineHeight: 1 }}>+</span>
                        {activeTab === 'view' ? 'Report Issue' : 'View Dashboard'}
                    </button>
                </div>

                {activeTab === 'view' && (
                    <div className="grid-cols-dashboard">
                        {/* Sidebar Stats */}
                        <aside className="fade-up" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            <div className="glass-panel" style={{ padding: '1.5rem', background: 'linear-gradient(135deg, rgba(26, 95, 122, 0.2), rgba(255, 255, 255, 0.05))' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                    <span style={{ color: 'var(--text-dim)', fontSize: '0.9rem', fontWeight: 600 }}>TOTAL REPORTS</span>
                                    <div style={{ width: '40px', height: '20px', background: 'rgba(255,255,255,0.1)', borderRadius: '10px' }}></div>
                                </div>
                                <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{reports.length}</h2>
                                <div style={{ height: '30px', borderBottom: '2px solid var(--primary)', position: 'relative' }}>
                                    <div style={{ position: 'absolute', bottom: 0, left: '20%', height: '60%', width: '2px', background: 'var(--primary)' }}></div>
                                    <div style={{ position: 'absolute', bottom: 0, left: '40%', height: '40%', width: '2px', background: 'var(--primary)' }}></div>
                                    <div style={{ position: 'absolute', bottom: 0, left: '60%', height: '90%', width: '2px', background: 'var(--primary)' }}></div>
                                    <div style={{ position: 'absolute', bottom: 0, left: '80%', height: '70%', width: '2px', background: 'var(--primary)' }}></div>
                                </div>
                            </div>

                            <div className="glass-panel" style={{ padding: '1.5rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                    <span style={{ color: 'var(--text-dim)', fontSize: '0.9rem', fontWeight: 600 }}>RESOLVED ISSUES</span>
                                </div>
                                <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem', color: 'var(--success)' }}>
                                    {reports.filter(r => r.status === 'RESOLVED').length}
                                </h2>
                                <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>Making the community safer</p>
                            </div>

                            <div className="glass-panel" style={{ padding: '1.5rem', background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1), transparent)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                    <span style={{ color: 'var(--text-dim)', fontSize: '0.9rem', fontWeight: 600 }}>WATER SAVED</span>
                                </div>
                                <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>12.4k gal</h2>
                                <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>Estimated impact this year</p>
                            </div>

                            <div className="glass-panel" style={{ padding: '1.5rem' }}>
                                <h4 style={{ marginBottom: '1rem', fontSize: '0.9rem', color: 'var(--text-dim)', letterSpacing: '0.1em' }}>QUICK ACTIONS</h4>
                                <button
                                    onClick={() => setActiveTab('create')}
                                    className="btn btn-primary"
                                    style={{ width: '100%', marginBottom: '0.75rem', padding: '0.75rem', fontSize: '0.9rem' }}
                                >
                                    Report New Issue
                                </button>
                                <button
                                    onClick={() => setActiveTab('view')}
                                    className="btn btn-glass"
                                    style={{ width: '100%', padding: '0.75rem', fontSize: '0.9rem' }}
                                >
                                    Refresh Feed
                                </button>
                            </div>
                        </aside>

                        {/* Main Feed */}
                        <main className="fade-up" style={{ animationDelay: '0.2s' }}>
                            <div className="glass-panel" style={{ padding: '2rem', minHeight: '600px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                                    <h3 style={{ margin: 0 }}>My Reports</h3>
                                    <div style={{ display: 'flex', gap: '1rem' }}>
                                        <div style={{ padding: '0.5rem 1rem', background: 'rgba(255,255,255,0.05)', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem' }}>
                                            Filter: All Reports
                                        </div>
                                    </div>
                                </div>

                                {loading ? (
                                    <div style={{ display: 'flex', justifyContent: 'center', padding: '5rem' }}>
                                        <div className="float" style={{ fontSize: '1.5rem', fontWeight: 600 }}>Loading your data...</div>
                                    </div>
                                ) : (
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2rem' }}>
                                        {reports.map((report) => (
                                            <div
                                                key={report.reportId}
                                                className="glass-panel"
                                                style={{
                                                    padding: '1.25rem',
                                                    cursor: 'pointer',
                                                    transition: 'var(--transition)',
                                                    border: '1px solid rgba(255,255,255,0.05)',
                                                    background: 'rgba(255,255,255,0.02)'
                                                }}
                                                onClick={() => handleReportClick(report)}
                                                onMouseEnter={(e) => {
                                                    e.currentTarget.style.transform = 'translateY(-8px)';
                                                    e.currentTarget.style.borderColor = 'var(--secondary)';
                                                    e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                                                }}
                                                onMouseLeave={(e) => {
                                                    e.currentTarget.style.transform = 'translateY(0)';
                                                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)';
                                                    e.currentTarget.style.background = 'rgba(255,255,255,0.02)';
                                                }}
                                            >
                                                <div style={{ position: 'relative', height: '220px', borderRadius: 'var(--radius-md)', overflow: 'hidden', marginBottom: '1.25rem' }}>
                                                    {report.imageIds && report.imageIds.length > 0 ? (
                                                        <AuthImage src={`/images/${report.imageIds[0]}`} alt="Issue" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                    ) : (
                                                        <div style={{ width: '100%', height: '100%', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>No Image</div>
                                                    )}
                                                    <div style={{
                                                        position: 'absolute', top: '12px', right: '12px',
                                                        background: getStatusColor(report.status),
                                                        color: 'white', padding: '0.4rem 0.8rem', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 700,
                                                        backdropFilter: 'blur(4px)', boxShadow: '0 4px 10px rgba(0,0,0,0.2)'
                                                    }}>
                                                        {report.status}
                                                    </div>
                                                </div>

                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                                                    <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)', fontWeight: 600 }}>REPORT #{report.reportId}</span>
                                                    <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>{formatDate(report.createdAt)}</span>
                                                </div>

                                                <p style={{ fontWeight: 600, fontSize: '1.1rem', marginBottom: '1rem', height: '2.8rem', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                                                    {report.description}
                                                </p>

                                                {report.status === 'RESOLVED' && report.issueId && (
                                                    <div style={{ marginTop: 'auto' }}>
                                                        {getFeedbackForIssue(report.issueId) ? (
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--success)', fontWeight: 600, fontSize: '0.9rem' }}>
                                                                <span style={{ fontSize: '1.2rem' }}>✓</span> Feedback Provided
                                                            </div>
                                                        ) : (
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    setFeedbackReport(report);
                                                                    setShowFeedbackModal(true);
                                                                }}
                                                                className="btn btn-glass"
                                                                style={{ width: '100%', padding: '0.6rem', fontSize: '0.85rem' }}
                                                                disabled={!feedbackServiceAvailable}
                                                            >
                                                                {feedbackServiceAvailable ? '⭐ Rate Resolution' : 'Service Busy'}
                                                            </button>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                        {reports.length === 0 && (
                                            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '5rem', color: 'var(--text-dim)' }}>
                                                No reports yet. Click "Report Issue" to start.
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </main>
                    </div>
                )}

                {activeTab === 'create' && (
                    <div className="fade-up" style={{ maxWidth: '800px', margin: '0 auto' }}>
                        <div className="glass-panel" style={{ padding: '3rem' }}>
                            <h2 style={{ marginBottom: '1rem' }}>Submit New Report</h2>
                            <p style={{ color: 'var(--text-dim)', marginBottom: '2.5rem' }}>Provide details and a photo of the water issue you've identified.</p>

                            {msg && (
                                <div style={{
                                    background: msg.includes('success') ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                                    color: msg.includes('success') ? 'var(--success)' : 'var(--error)',
                                    padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '2rem', border: '1px solid currentColor'
                                }}>
                                    {msg}
                                </div>
                            )}

                            <form onSubmit={handleCreateReport}>
                                <div style={{ marginBottom: '2rem' }}>
                                    <label style={{ display: 'block', marginBottom: '0.75rem', fontWeight: 600 }}>Description</label>
                                    <textarea
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        className="glass-input"
                                        style={{ minHeight: '150px', resize: 'vertical' }}
                                        required
                                        placeholder="E.g. Significant pipe leak detected near main entrance..."
                                    />
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.75rem', fontWeight: 600 }}>Latitude</label>
                                        <input
                                            type="number" step="any"
                                            value={lat} onChange={(e) => setLat(e.target.value)}
                                            className="glass-input"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.75rem', fontWeight: 600 }}>Longitude</label>
                                        <input
                                            type="number" step="any"
                                            value={lng} onChange={(e) => setLng(e.target.value)}
                                            className="glass-input"
                                            required
                                        />
                                    </div>
                                </div>

                                <button type="button" onClick={getLocation} className="btn btn-glass" style={{ marginBottom: '2rem' }}>
                                    📍 Use Current Location
                                </button>

                                <div style={{ marginBottom: '3rem' }}>
                                    <label style={{ display: 'block', marginBottom: '1rem', fontWeight: 600 }}>Attach Photo</label>
                                    <div style={{
                                        border: '2px dashed var(--glass-border)',
                                        borderRadius: 'var(--radius-md)',
                                        padding: '2rem',
                                        textAlign: 'center',
                                        background: 'rgba(255,255,255,0.02)',
                                        cursor: 'pointer'
                                    }} onClick={() => document.getElementById('fileInput')?.click()}>
                                        <input
                                            id="fileInput"
                                            type="file"
                                            accept="image/*"
                                            onChange={handleFileChange}
                                            style={{ display: 'none' }}
                                        />
                                        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📷</div>
                                        <p style={{ color: 'var(--text-dim)' }}>
                                            {file ? file.name : 'Click to upload or drag and drop'}
                                        </p>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', gap: '1.5rem' }}>
                                    <button type="submit" className="btn btn-primary" style={{ flex: 1, padding: '1.25rem' }} disabled={submitting}>
                                        {submitting ? 'Processing...' : 'Submit Report'}
                                    </button>
                                    <button type="button" onClick={() => setActiveTab('view')} className="btn btn-glass" style={{ padding: '1.25rem' }}>
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Detail Modal */}
                {showReportDetail && selectedReport && (
                    <div className="modal-overlay" onClick={() => setShowReportDetail(false)}>
                        <div className="glass-modal fade-up" style={{ maxWidth: '900px' }} onClick={(e) => e.stopPropagation()}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2.5rem' }}>
                                <div>
                                    <span style={{ color: 'var(--secondary)', fontWeight: 800, letterSpacing: '0.1em', fontSize: '0.8rem' }}>CASE OVERVIEW</span>
                                    <h2 style={{ marginTop: '0.5rem' }}>Report #{selectedReport.reportId}</h2>
                                </div>
                                <button onClick={() => setShowReportDetail(false)} style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', fontSize: '1.5rem', cursor: 'pointer', width: '40px', height: '40px', borderRadius: '50%' }}>&times;</button>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '3rem' }}>
                                <div>
                                    <div style={{ borderRadius: 'var(--radius-md)', overflow: 'hidden', height: '300px', marginBottom: '2rem', boxShadow: 'var(--shadow-glass)' }}>
                                        {selectedReport.imageIds && selectedReport.imageIds.length > 0 && (
                                            <AuthImage src={`/images/${selectedReport.imageIds[0]}`} alt="Issue" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        )}
                                    </div>
                                    <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1.5rem', borderRadius: 'var(--radius-md)' }}>
                                        <label style={{ display: 'block', color: 'var(--text-dim)', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.5rem' }}>DESCRIPTION</label>
                                        <p style={{ fontSize: '1.1rem' }}>{selectedReport.description}</p>
                                    </div>
                                </div>

                                <div>
                                    <div style={{ marginBottom: '2rem' }}>
                                        <label style={{ display: 'block', color: 'var(--text-dim)', fontSize: '0.8rem', fontWeight: 600, marginBottom: '1rem' }}>STATUS TIMELINE</label>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: 'var(--radius-md)' }}>
                                            <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: getStatusColor(selectedReport.status) }}></div>
                                            <span style={{ fontWeight: 700 }}>{selectedReport.status}</span>
                                            <span style={{ marginLeft: 'auto', color: 'var(--text-dim)', fontSize: '0.9rem' }}>Reported {formatDate(selectedReport.createdAt)}</span>
                                        </div>
                                    </div>

                                    {selectedReport.status === 'RESOLVED' && (
                                        <div className="fade-up">
                                            <label style={{ display: 'block', color: 'var(--success)', fontSize: '0.8rem', fontWeight: 800, marginBottom: '1rem' }}>RESOLUTION EVIDENCE</label>
                                            <div style={{ height: '220px', borderRadius: 'var(--radius-md)', overflow: 'hidden', marginBottom: '1.5rem', border: '2px solid var(--success)' }}>
                                                {selectedReport.resolutionImageId ? (
                                                    <AuthImage src={`/images/${selectedReport.resolutionImageId}`} alt="Resolution" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                ) : (
                                                    <div style={{ width: '100%', height: '100%', background: 'rgba(16, 185, 129, 0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontStyle: 'italic' }}>Verified by official</div>
                                                )}
                                            </div>

                                            {getFeedbackForIssue(selectedReport.issueId!) && (
                                                <div style={{ background: 'rgba(56, 189, 248, 0.1)', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid rgba(56, 189, 248, 0.2)' }}>
                                                    <label style={{ display: 'block', color: 'var(--secondary)', fontSize: '0.75rem', fontWeight: 800, marginBottom: '0.5rem' }}>USER SATISFACTION</label>
                                                    <div style={{ color: '#FFD166', fontSize: '1.4rem', marginBottom: '0.5rem' }}>
                                                        {'★'.repeat(getFeedbackForIssue(selectedReport.issueId!)!.rating)}
                                                        <span style={{ opacity: 0.2 }}>{'★'.repeat(5 - getFeedbackForIssue(selectedReport.issueId!)!.rating)}</span>
                                                    </div>
                                                    <p style={{ margin: 0, fontStyle: 'italic', color: 'var(--text-main)' }}>"{getFeedbackForIssue(selectedReport.issueId!)!.comment}"</p>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Feedback Modal */}
                {showFeedbackModal && (
                    <div className="modal-overlay">
                        <div className="glass-modal fade-up" style={{ maxWidth: '500px' }}>
                            <h2 style={{ marginBottom: '1rem' }}>How was the service?</h2>
                            <p style={{ marginBottom: '2.5rem', color: 'var(--text-dim)' }}>Your feedback helps us improve water management for everyone.</p>

                            <form onSubmit={handleFeedbackSubmit}>
                                <div style={{ marginBottom: '2.5rem', textAlign: 'center' }}>
                                    <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem' }}>
                                        {[1, 2, 3, 4, 5].map(num => (
                                            <button
                                                key={num}
                                                type="button"
                                                onClick={() => setRating(num)}
                                                style={{
                                                    width: '50px', height: '50px', borderRadius: '12px',
                                                    background: rating >= num ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                                                    color: rating >= num ? 'white' : 'var(--text-dim)',
                                                    border: '1px solid currentColor', cursor: 'pointer', fontSize: '1.5rem',
                                                    transition: 'var(--transition)'
                                                }}
                                            >
                                                ★
                                            </button>
                                        ))}
                                    </div>
                                    <div style={{ marginTop: '1rem', fontWeight: 700, color: 'var(--accent)' }}>
                                        {rating === 5 ? 'Excellent' : rating === 4 ? 'Great' : rating === 3 ? 'Good' : rating === 2 ? 'Fair' : 'Poor'}
                                    </div>
                                </div>

                                <div style={{ marginBottom: '2.5rem' }}>
                                    <label style={{ display: 'block', marginBottom: '0.75rem', fontWeight: 600 }}>Message (Optional)</label>
                                    <textarea
                                        value={comment}
                                        onChange={(e) => setComment(e.target.value)}
                                        placeholder="Add a comment about the resolution..."
                                        className="glass-input"
                                        style={{ minHeight: '100px' }}
                                    />
                                </div>

                                <div style={{ display: 'flex', gap: '1.5rem' }}>
                                    <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={feedbackSubmitting}>
                                        {feedbackSubmitting ? 'Sending...' : 'Post Feedback'}
                                    </button>
                                    <button type="button" onClick={() => setShowFeedbackModal(false)} className="btn btn-glass">
                                        Skip
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
};

export default UserDashboard;
