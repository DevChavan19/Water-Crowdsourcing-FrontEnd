import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import AuthImage from '../components/AuthImage';
import type { Issue } from '../types/models';

const DepartmentDashboard = () => {
    const auth = useContext(AuthContext);
    const user = auth?.user;
    const [reports, setReports] = useState<Issue[]>([]); // All issues
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('inprogress'); // 'inprogress' | 'resolved'

    // Resolution Modal State
    const [resolvingIssue, setResolvingIssue] = useState<Issue | null>(null);
    const [resolveFile, setResolveFile] = useState<File | null>(null);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (user) {
            fetchDeptReports();
        }
    }, [user]);

    const fetchDeptReports = async () => {
        if (!user || user.role !== 'DEPARTMENT') return;
        try {
            const deptId = user.departmentId;
            if (!deptId) {
                console.error('No department ID found for user');
                return;
            }
            const res = await api.get(`/issues/department/${deptId}`);
            debugger;
            console.log('Fetched Issues for Dept:', deptId, res.data);
            setReports(res.data);
        } catch (error) {
            console.error('Error fetching issues', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setResolveFile(e.target.files[0]);
        }
    };

    const handleResolveSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!resolvingIssue || !resolveFile) return;

        try {
            setSubmitting(true);

            // 1. Upload Image
            const formData = new FormData();
            formData.append('file', resolveFile);

            const imageRes = await api.post('/images', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            const imageId = imageRes.data;

            // 2. Update Issue Status
            // PUT /issues/{issueId}/status?status=RESOLVED&resolutionImageId=...
            await api.put(`/issues/${resolvingIssue.issueId}/status`, null, {
                params: {
                    status: 'RESOLVED',
                    resolutionImageId: imageId
                }
            });

            alert('Issue Resolved Successfully!');
            setResolvingIssue(null);
            setResolveFile(null);
            fetchDeptReports(); // Refresh data
        } catch (error) {
            console.error('Resolve failed', error);
            alert('Failed to resolve issue: ' + error);
        } finally {
            setSubmitting(false);
        }
    };

    // Filter Logic
    const inProgressIssues = reports.filter(r => r.status !== 'RESOLVED');
    const resolvedIssues = reports.filter(r => r.status === 'RESOLVED');

    const displayedIssues = activeTab === 'inprogress' ? inProgressIssues : resolvedIssues;

    return (
        <div className="container" style={{ padding: '3rem 1rem' }}>
            <div className="fade-up" style={{ marginBottom: '3rem' }}>
                <h1 style={{ marginBottom: '0.5rem' }}>Department Dashboard</h1>
                <p style={{ color: 'var(--text-dim)', fontSize: '1.1rem' }}>Managing and resolving active community water issues.</p>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2.5rem' }} className="fade-up">
                <button
                    onClick={() => setActiveTab('inprogress')}
                    className={`btn ${activeTab === 'inprogress' ? 'btn-primary' : 'btn-glass'}`}
                    style={{ padding: '0.75rem 2rem' }}
                >
                    In Progress ({inProgressIssues.length})
                </button>
                <button
                    onClick={() => setActiveTab('resolved')}
                    className={`btn ${activeTab === 'resolved' ? 'btn-primary' : 'btn-glass'}`}
                    style={{ padding: '0.75rem 2rem' }}
                >
                    Resolved ({resolvedIssues.length})
                </button>
            </div>

            {loading ? (
                <div style={{ display: 'flex', justifyContent: 'center', padding: '5rem' }}>
                    <div className="float" style={{ fontSize: '1.5rem', fontWeight: 600 }}>Loading department tasks...</div>
                </div>
            ) : (
                <div style={{ display: 'grid', gap: '2rem' }} className="fade-up">
                    {displayedIssues.map(issue => (
                        <div key={issue.issueId} className="glass-panel" style={{ display: 'flex', gap: '2rem', alignItems: 'center', padding: '2rem' }}>
                            {/* If Resolved and has image, show it. Otherwise maybe show placeholder or nothing */}
                            {activeTab === 'resolved' && issue.resolutionImageId && (
                                <div style={{ width: '180px', height: '180px', flexShrink: 0, borderRadius: 'var(--radius-md)', overflow: 'hidden', boxShadow: 'var(--shadow-glass)' }}>
                                    <AuthImage src={`/images/${issue.resolutionImageId}`} alt="Resolution" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                </div>
                            )}

                            <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                                    <h3 style={{ margin: 0 }}>Issue #{issue.issueId}</h3>
                                    <div style={{
                                        background: issue.status === 'RESOLVED' ? 'var(--success)' : 'var(--warning)',
                                        color: 'white', padding: '0.4rem 1rem', borderRadius: 'var(--radius-full)', fontSize: '0.8rem', fontWeight: 700,
                                        boxShadow: '0 4px 10px rgba(0,0,0,0.2)'
                                    }}>
                                        {issue.status}
                                    </div>
                                </div>
                                <p style={{ marginBottom: '1rem', fontSize: '1.1rem', fontWeight: 500 }}>{issue.issueDescription}</p>
                                <div style={{ display: 'flex', gap: '2rem', color: 'var(--text-dim)', fontSize: '0.9rem' }}>
                                    <span><strong>TYPE:</strong> {issue.issueType}</span>
                                    {issue.resolvedAt && (
                                        <span><strong>RESOLVED:</strong> {new Date(issue.resolvedAt).toLocaleDateString()}</span>
                                    )}
                                </div>

                                {activeTab === 'inprogress' && (
                                    <button
                                        onClick={() => setResolvingIssue(issue)}
                                        className="btn btn-primary"
                                        style={{ marginTop: '2rem', padding: '0.75rem 2.5rem' }}
                                    >
                                        ✓ Mark as Resolved
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                    {displayedIssues.length === 0 && (
                        <div style={{ textAlign: 'center', padding: '5rem', color: 'var(--text-dim)', border: '1px dashed rgba(255,255,255,0.1)', borderRadius: 'var(--radius-lg)' }}>
                            No {activeTab === 'inprogress' ? 'pending' : 'resolved'} issues found.
                        </div>
                    )}
                </div>
            )}

            {/* Resolution Modal */}
            {resolvingIssue && (
                <div className="modal-overlay">
                    <div className="glass-modal">
                        <h3 style={{ marginBottom: '1.5rem' }}>Resolve Issue #{resolvingIssue.issueId}</h3>
                        <p style={{ color: 'var(--text-dim)', marginBottom: '2.5rem' }}>Please upload photographic evidence that the maintenance work has been completed.</p>

                        <form onSubmit={handleResolveSubmit}>
                            <div style={{ marginBottom: '2.5rem' }}>
                                <label className="form-label">Upload Proof of Resolution</label>
                                <div
                                    style={{
                                        border: '2px dashed var(--glass-border)',
                                        borderRadius: 'var(--radius-md)',
                                        padding: '3rem',
                                        textAlign: 'center',
                                        background: 'rgba(255,255,255,0.02)',
                                        cursor: 'pointer',
                                        transition: 'var(--transition)'
                                    }}
                                    className="glass-input"
                                    onClick={() => document.getElementById('resFileInput')?.click()}
                                >
                                    <input
                                        id="resFileInput"
                                        type="file"
                                        accept="image/*"
                                        onChange={handleFileChange}
                                        required
                                        style={{ display: 'none' }}
                                    />
                                    <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>📸</div>
                                    <p style={{ color: 'var(--text-dim)', margin: 0 }}>
                                        {resolveFile ? resolveFile.name : 'Click to select resolution photo'}
                                    </p>
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'flex-end' }}>
                                <button type="button" onClick={() => {
                                    setResolvingIssue(null);
                                    setResolveFile(null);
                                }} className="btn btn-glass">Cancel</button>
                                <button type="submit" className="btn btn-primary" disabled={submitting} style={{ padding: '0.875rem 3rem' }}>
                                    {submitting ? 'Processing...' : 'Confirm Resolution'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DepartmentDashboard;
