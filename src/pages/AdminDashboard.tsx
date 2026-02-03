import { useState, useEffect } from 'react';
import api from '../services/api';
import AuthImage from '../components/AuthImage';
import type { Report, Department } from '../types/models';

const AdminDashboard = () => {
    const [reports, setReports] = useState<Report[]>([]);
    const [departments, setDepartments] = useState<Department[]>([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('SUBMITTED');
    const [activeTab, setActiveTab] = useState('reports'); // 'reports', 'staff'

    // Modal State
    const [selectedReport, setSelectedReport] = useState<Report | null>(null);
    const [assignDeptId, setAssignDeptId] = useState<string>('');
    const [users, setUsers] = useState<any[]>([]);
    const [loadingUsers, setLoadingUsers] = useState(false);
    const [showCreateDeptUserModal, setShowCreateDeptUserModal] = useState(false);
    const [newDeptUser, setNewDeptUser] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        password: '',
        departmentId: 0
    });
    const [loadingDeptUsers, setLoadingDeptUsers] = useState(false);
    const [newIssueDescription, setNewIssueDescription] = useState('');
    const [newIssueType, setNewIssueType] = useState('Safety');
    const [actionMsg, setActionMsg] = useState('');

    useEffect(() => {
        if (activeTab === 'reports') {
            fetchReportsByStatus(statusFilter);
            fetchDepartments();
        } else if (activeTab === 'staff') {
            fetchUsers();
            fetchDepartments();
        }
    }, [statusFilter, activeTab]);

    const fetchReportsByStatus = async (status: string) => {
        try {
            setLoading(true);
            const res = await api.get(`/reports/status/${status}`);
            setReports(res.data);
        } catch (error) {
            console.error('Error fetching reports', error);
            setReports([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchDepartments = async () => {
        try {
            const res = await api.get('/departments');
            setDepartments(res.data);
        } catch (error) {
            console.error('Error fetching departments', error);
        }
    };

    const fetchUsers = async () => {
        try {
            setLoadingUsers(true);
            const res = await api.get('/users');
            setUsers(res.data);
        } catch (error) {
            console.error('Error fetching users', error);
        } finally {
            setLoadingUsers(false);
        }
    };

    const handleCreateDeptUser = async (e: React.FormEvent) => {
        e.preventDefault();
        if (newDeptUser.departmentId === 0) {
            alert('Please select a department');
            return;
        }
        try {
            setLoadingDeptUsers(true);
            await api.post('/users/signup-department', newDeptUser);
            alert('Department Representative created successfully!');
            setShowCreateDeptUserModal(false);
            setNewDeptUser({ firstName: '', lastName: '', email: '', phone: '', password: '', departmentId: 0 });
            fetchUsers();
        } catch (error: any) {
            console.error('Create representative failed', error.response?.data || error.message);
            alert('Failed to create representative: ' + (error.response?.data?.message || error.message));
        } finally {
            setLoadingDeptUsers(false);
        }
    };

    const handleDeleteUser = async (userId: number) => {
        if (!window.confirm('Are you sure you want to delete this user?')) return;
        try {
            await api.delete(`/users/${userId}`);
            fetchUsers();
            alert('User deleted.');
        } catch (error: any) {
            console.error('Delete user failed', error.response?.data || error.message);
            alert('Delete failed: ' + (error.response?.data?.message || error.message));
        }
    };

    const filteredUsers = users.filter(u => u.role === 'DEPARTMENT');

    const handleVerify = async (reportId: number, status: string) => {
        try {
            await api.put(`/reports/${reportId}/verify`, { status: status });
            fetchReportsByStatus(statusFilter);
            alert(`Report ${status}!`);
        } catch (error: any) {
            console.error('[Admin] Verify failed', error);
            alert('Action failed: ' + (error.response?.data?.message || error.message));
        }
    };

    const handleAssign = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedReport || !assignDeptId) return;

        try {
            const issueRes = await api.post('/issues', {
                issueDescription: newIssueDescription || selectedReport.description,
                issueType: newIssueType,
                issueStatus: 'OPEN',
                reportId: selectedReport.reportId,
                departmentId: parseInt(assignDeptId, 10)
            });

            await api.put(`/reports/${selectedReport.reportId}/assign`, {
                departmentId: parseInt(assignDeptId, 10),
                issueId: issueRes.data.issueId
            });

            setActionMsg(`Assigned! Issue #${issueRes.data.issueId} created.`);
            setTimeout(() => {
                setSelectedReport(null);
                setActionMsg('');
                setNewIssueDescription('');
                setAssignDeptId('');
                fetchReportsByStatus(statusFilter);
            }, 1500);

        } catch (error: any) {
            console.error('[Admin] Assign failed', error);
            const errMsg = error.response?.data?.message || error.message;
            setActionMsg(`Assignment failed: ${errMsg}`);
            alert(`Assignment failed: ${errMsg}`);
        }
    };

    return (
        <div className="container" style={{ padding: '3rem 1rem' }}>
            <div className="fade-up" style={{ marginBottom: '3rem' }}>
                <h1 style={{ marginBottom: '0.5rem' }}>Admin Dashboard</h1>
                <p style={{ color: 'var(--text-dim)', fontSize: '1.1rem' }}>Verification and assignment of submitted reports.</p>
            </div>

            <div className="fade-up" style={{ display: 'flex', gap: '0.5rem', marginBottom: '3rem', background: 'rgba(255,255,255,0.03)', padding: '0.5rem', borderRadius: 'var(--radius-lg)', width: 'fit-content' }}>
                <button
                    onClick={() => setActiveTab('reports')}
                    className={`btn ${activeTab === 'reports' ? 'btn-primary' : 'btn-glass'}`}
                    style={{ padding: '0.75rem 1.5rem', fontSize: '0.9rem' }}
                >
                    📝 Reports
                </button>
                <button
                    onClick={() => setActiveTab('staff')}
                    className={`btn ${activeTab === 'staff' ? 'btn-primary' : 'btn-glass'}`}
                    style={{ padding: '0.75rem 1.5rem', fontSize: '0.9rem' }}
                >
                    👥 Staff
                </button>
            </div>

            {activeTab === 'reports' && (
                <div className="fade-up">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem', flexWrap: 'wrap', gap: '2rem' }}>
                        <h3 style={{ margin: 0 }}>Community Reports</h3>

                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                            <span style={{ color: 'var(--text-dim)', fontWeight: 600, fontSize: '0.9rem' }}>FILTER:</span>
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="glass-input"
                                style={{ width: '200px', paddingTop: '0.6rem', paddingBottom: '0.6rem' }}
                            >
                                <option value="SUBMITTED">Submitted</option>
                                <option value="VERIFIED">Verified</option>
                                <option value="IN_PROGRESS">In Progress</option>
                                <option value="RESOLVED">Resolved</option>
                                <option value="REJECTED">Rejected</option>
                            </select>
                        </div>
                    </div>

                    {loading ? (
                        <div style={{ textAlign: 'center', padding: '5rem' }}>
                            <div className="float" style={{ fontSize: '1.2rem', color: 'var(--text-dim)' }}>Loading reports...</div>
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gap: '1.5rem' }}>
                            {reports.map(report => (
                                <div key={report.reportId} className="glass-panel" style={{ display: 'flex', gap: '2rem', alignItems: 'center', padding: '1.5rem' }}>
                                    <div style={{ width: '150px', height: '150px', borderRadius: 'var(--radius-md)', overflow: 'hidden', flexShrink: 0, boxShadow: 'var(--shadow-glass)' }}>
                                        {report.imageIds && report.imageIds.length > 0 ? (
                                            <AuthImage src={`/images/${report.imageIds[0]}`} alt="Report" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        ) : (
                                            <div style={{ background: 'rgba(255,255,255,0.05)', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-dim)' }}>No Image</div>
                                        )}
                                    </div>

                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                            <h3 style={{ margin: 0 }}>Report #{report.reportId}</h3>
                                            <span style={{ background: 'var(--primary)', color: 'white', padding: '0.4rem 1rem', borderRadius: 'var(--radius-full)', fontSize: '0.8rem', fontWeight: 700 }}>
                                                {report.status}
                                            </span>
                                        </div>
                                        <p style={{ marginBottom: '1rem', fontSize: '1.05rem' }}>{report.description}</p>
                                        <div style={{ display: 'flex', gap: '2rem', color: 'var(--text-dim)', fontSize: '0.9rem' }}>
                                            <span><strong>LOCATION:</strong> {report.latitude}, {report.longitude}</span>
                                            <span><strong>SUBMITTED:</strong> {new Date(report.createdAt).toLocaleDateString()}</span>
                                        </div>

                                        <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                                            {report.status === 'SUBMITTED' && (
                                                <>
                                                    <button onClick={() => handleVerify(report.reportId, 'VERIFIED')} className="btn btn-primary" style={{ padding: '0.6rem 1.5rem' }}>Verify</button>
                                                    <button onClick={() => handleVerify(report.reportId, 'REJECTED')} className="btn btn-glass" style={{ padding: '0.6rem 1.5rem', color: '#ff4444' }}>Reject</button>
                                                </>
                                            )}
                                            {report.status === 'VERIFIED' && (
                                                <button onClick={() => setSelectedReport(report)} className="btn btn-primary" style={{ padding: '0.6rem 1.5rem' }}>Assign Department</button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {reports.length === 0 && (
                                <div style={{ textAlign: 'center', padding: '5rem', color: 'var(--text-dim)', border: '1px dashed rgba(255,255,255,0.1)', borderRadius: 'var(--radius-lg)' }}>
                                    No reports found with status {statusFilter}.
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}

            {activeTab === 'staff' && (
                <div className="fade-up">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
                        <h3 style={{ margin: 0 }}>Department Staff</h3>
                        <button className="btn btn-primary" onClick={() => setShowCreateDeptUserModal(true)}>+ Add Representative</button>
                    </div>

                    {loadingUsers ? <p>Loading staff...</p> : (
                        <div className="glass-panel" style={{ overflowX: 'auto', padding: 0 }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                <thead>
                                    <tr style={{ background: 'rgba(255,255,255,0.03)' }}>
                                        <th style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--glass-border)', color: 'var(--text-dim)', fontSize: '0.8rem', textTransform: 'uppercase' }}>Name</th>
                                        <th style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--glass-border)', color: 'var(--text-dim)', fontSize: '0.8rem', textTransform: 'uppercase' }}>Email</th>
                                        <th style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--glass-border)', color: 'var(--text-dim)', fontSize: '0.8rem', textTransform: 'uppercase' }}>Phone</th>
                                        <th style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--glass-border)', color: 'var(--text-dim)', fontSize: '0.8rem', textTransform: 'uppercase' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredUsers.map(user => (
                                        <tr key={user.userId}>
                                            <td style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>{user.firstName} {user.lastName}</td>
                                            <td style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>{user.email}</td>
                                            <td style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>{user.phone || 'N/A'}</td>
                                            <td style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                                <button onClick={() => handleDeleteUser(user.userId)} className="btn btn-glass" style={{ padding: '0.4rem 1rem', fontSize: '0.8rem', color: '#ff4444' }}>Remove</button>
                                            </td>
                                        </tr>
                                    ))}
                                    {filteredUsers.length === 0 && (
                                        <tr><td colSpan={4} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-dim)' }}>No representatives found.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {/* Modals */}
            {selectedReport && (
                <div className="modal-overlay">
                    <div className="glass-modal">
                        <h3 style={{ marginBottom: '2rem' }}>Assign Report #{selectedReport.reportId}</h3>
                        {actionMsg && (
                            <div style={{ padding: '1rem', background: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary-light)', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem' }}>
                                {actionMsg}
                            </div>
                        )}
                        <form onSubmit={handleAssign}>
                            <div style={{ marginBottom: '1.5rem' }}>
                                <label className="form-label">Department</label>
                                <select value={assignDeptId} onChange={(e) => setAssignDeptId(e.target.value)} className="glass-input" required>
                                    <option value="">Select Department</option>
                                    {departments.map(dept => (
                                        <option key={dept.departmentId} value={dept.departmentId}>{dept.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div style={{ marginBottom: '1.5rem' }}>
                                <label className="form-label">Issue Type</label>
                                <select value={newIssueType} onChange={(e) => setNewIssueType(e.target.value)} className="glass-input">
                                    <option value="Safety">Safety</option>
                                    <option value="Utility">Utility</option>
                                    <option value="Environment">Environment</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                            <div style={{ marginBottom: '2rem' }}>
                                <label className="form-label">Issue Description</label>
                                <textarea value={newIssueDescription} onChange={(e) => setNewIssueDescription(e.target.value)} placeholder="Describe technical issue" className="glass-input" style={{ minHeight: '100px' }} />
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                                <button type="button" onClick={() => { setSelectedReport(null); setAssignDeptId(''); setNewIssueDescription(''); setActionMsg(''); }} className="btn btn-glass">Cancel</button>
                                <button type="submit" className="btn btn-primary">Assign Case</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showCreateDeptUserModal && (
                <div className="modal-overlay">
                    <div className="glass-modal">
                        <h3 style={{ marginBottom: '2rem' }}>Create Department Representative</h3>
                        <form onSubmit={handleCreateDeptUser}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                                <div>
                                    <label className="form-label">First Name</label>
                                    <input type="text" value={newDeptUser.firstName} onChange={e => setNewDeptUser({ ...newDeptUser, firstName: e.target.value })} required className="glass-input" />
                                </div>
                                <div>
                                    <label className="form-label">Last Name</label>
                                    <input type="text" value={newDeptUser.lastName} onChange={e => setNewDeptUser({ ...newDeptUser, lastName: e.target.value })} required className="glass-input" />
                                </div>
                            </div>
                            <div style={{ marginBottom: '1.5rem' }}>
                                <label className="form-label">Email Address</label>
                                <input type="email" value={newDeptUser.email} onChange={e => setNewDeptUser({ ...newDeptUser, email: e.target.value })} required className="glass-input" />
                            </div>
                            <div style={{ marginBottom: '1.5rem' }}>
                                <label className="form-label">Phone Number</label>
                                <input type="text" value={newDeptUser.phone} onChange={e => setNewDeptUser({ ...newDeptUser, phone: e.target.value })} className="glass-input" />
                            </div>
                            <div style={{ marginBottom: '1.5rem' }}>
                                <label className="form-label">Secure Password</label>
                                <input type="password" value={newDeptUser.password} onChange={e => setNewDeptUser({ ...newDeptUser, password: e.target.value })} required className="glass-input" />
                            </div>
                            <div style={{ marginBottom: '2.5rem' }}>
                                <label className="form-label">Assign Department</label>
                                <select value={newDeptUser.departmentId} onChange={e => setNewDeptUser({ ...newDeptUser, departmentId: parseInt(e.target.value, 10) })} required className="glass-input">
                                    <option value={0}>Select Department</option>
                                    {departments.map(dept => (
                                        <option key={dept.departmentId} value={dept.departmentId}>{dept.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                                <button type="button" onClick={() => setShowCreateDeptUserModal(false)} className="btn btn-glass" disabled={loadingDeptUsers}>Cancel</button>
                                <button type="submit" className="btn btn-primary" disabled={loadingDeptUsers}>{loadingDeptUsers ? 'Creating...' : 'Create Representative'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
