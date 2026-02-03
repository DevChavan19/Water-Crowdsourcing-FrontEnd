import { useState, useEffect } from 'react';
import api from '../services/api';
import AuthImage from '../components/AuthImage';
import type { Report, Department, User } from '../types/models';

const SuperAdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('admins'); // 'admins', 'reports', 'departments'

    // Admin/User Management State
    const [users, setUsers] = useState<User[]>([]);
    const [loadingUsers, setLoadingUsers] = useState(false);
    const [showCreateModal, setShowCreateModal] = useState(false);

    // Create Admin Form
    const [newAdmin, setNewAdmin] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        password: ''
    });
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

    // Report Management State
    const [reports, setReports] = useState<Report[]>([]);
    const [departments, setDepartments] = useState<Department[]>([]);
    const [loadingReports, setLoadingReports] = useState(false);
    const [statusFilter, setStatusFilter] = useState('SUBMITTED');
    const [selectedReport, setSelectedReport] = useState<Report | null>(null);
    const [assignDeptId, setAssignDeptId] = useState<string>('');
    const [newIssueDescription, setNewIssueDescription] = useState('');
    const [newIssueType, setNewIssueType] = useState('Safety');
    const [actionMsg, setActionMsg] = useState('');

    // Department Management State
    const [showCreateDeptModal, setShowCreateDeptModal] = useState(false);
    const [newDeptName, setNewDeptName] = useState('');
    const [newDeptDescription, setNewDeptDescription] = useState('');
    const [editingDept, setEditingDept] = useState<Department | null>(null);

    useEffect(() => {
        if (activeTab === 'admins') {
            fetchUsers();
            fetchDepartments();
        } else if (activeTab === 'reports') {
            fetchReportsByStatus(statusFilter);
            fetchDepartments();
        } else if (activeTab === 'departments') {
            fetchDepartments();
        }
    }, [activeTab, statusFilter]);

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

    const handleCreateAdmin = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('/users/signup-admin', newAdmin);
            alert('Admin created successfully!');
            setShowCreateModal(false);
            setNewAdmin({ firstName: '', lastName: '', email: '', phone: '', password: '' });
            fetchUsers();
        } catch (error: any) {
            alert('Failed to create admin: ' + (error.response?.data?.message || error.message));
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
            alert('Department user created successfully!');
            setShowCreateDeptUserModal(false);
            setNewDeptUser({ firstName: '', lastName: '', email: '', phone: '', password: '', departmentId: 0 });
            fetchUsers();
        } catch (error: any) {
            alert('Failed to create department user: ' + (error.response?.data?.message || error.message));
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
            alert('Delete failed: ' + (error.response?.data?.message || error.message));
        }
    };

    const filteredUsers = users.filter(u => u.role === 'ADMIN' || u.role === 'DEPARTMENT');

    const fetchReportsByStatus = async (status: string) => {
        try {
            setLoadingReports(true);
            const res = await api.get(`/reports/status/${status}`);
            setReports(res.data);
        } catch (error) {
            console.error('Error fetching reports', error);
            setReports([]);
        } finally {
            setLoadingReports(false);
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

    const handleVerify = async (reportId: number, status: string) => {
        try {
            await api.put(`/reports/${reportId}/verify`, { status: status });
            fetchReportsByStatus(statusFilter);
            alert(`Report ${status}!`);
        } catch (error: any) {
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
            setActionMsg('Assignment failed: ' + (error.response?.data?.message || error.message));
        }
    };

    const handleCreateDepartment = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('/departments', { name: newDeptName, description: newDeptDescription });
            alert('Department created successfully!');
            setShowCreateDeptModal(false);
            setNewDeptName('');
            setNewDeptDescription('');
            fetchDepartments();
        } catch (error: any) {
            alert('Failed to create department: ' + (error.response?.data?.message || error.message));
        }
    };

    const handleDeleteDepartment = async (deptId: number) => {
        if (!window.confirm('Are you sure you want to delete this department?')) return;
        try {
            await api.delete(`/departments/${deptId}`);
            alert('Department deleted successfully!');
            fetchDepartments();
        } catch (error: any) {
            alert('Failed to delete department: ' + (error.response?.data?.message || error.message));
        }
    };

    const handleUpdateDepartment = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingDept) return;
        try {
            await api.put(`/departments/${editingDept.departmentId}`, { name: newDeptName, description: newDeptDescription });
            alert('Department updated successfully!');
            setEditingDept(null);
            setShowCreateDeptModal(false);
            setNewDeptName('');
            setNewDeptDescription('');
            fetchDepartments();
        } catch (error: any) {
            alert('Failed to update department: ' + (error.response?.data?.message || error.message));
        }
    };

    const openEditModal = (dept: Department) => {
        setEditingDept(dept);
        setNewDeptName(dept.name);
        setNewDeptDescription(dept.description || '');
        setShowCreateDeptModal(true);
    };

    const closeDeptModal = () => {
        setShowCreateDeptModal(false);
        setEditingDept(null);
        setNewDeptName('');
        setNewDeptDescription('');
    };

    return (
        <div className="container" style={{ padding: '3rem 1rem' }}>
            <div className="fade-up" style={{ marginBottom: '3rem' }}>
                <h1 style={{ marginBottom: '0.5rem' }}>Super Admin Control</h1>
                <p style={{ color: 'var(--text-dim)', fontSize: '1.1rem' }}>Global system oversight and administrative management.</p>
            </div>

            <div className="fade-up" style={{ display: 'flex', gap: '0.5rem', marginBottom: '3rem', background: 'rgba(255,255,255,0.03)', padding: '0.5rem', borderRadius: 'var(--radius-lg)', width: 'fit-content' }}>
                <button
                    onClick={() => setActiveTab('admins')}
                    className={`btn ${activeTab === 'admins' ? 'btn-primary' : 'btn-glass'}`}
                    style={{ padding: '0.75rem 1.5rem', fontSize: '0.9rem' }}
                >
                    🛡️ Staff
                </button>
                <button
                    onClick={() => setActiveTab('reports')}
                    className={`btn ${activeTab === 'reports' ? 'btn-primary' : 'btn-glass'}`}
                    style={{ padding: '0.75rem 1.5rem', fontSize: '0.9rem' }}
                >
                    📝 Reports
                </button>
                <button
                    onClick={() => setActiveTab('departments')}
                    className={`btn ${activeTab === 'departments' ? 'btn-primary' : 'btn-glass'}`}
                    style={{ padding: '0.75rem 1.5rem', fontSize: '0.9rem' }}
                >
                    🏢 Departments
                </button>
            </div>

            {activeTab === 'admins' && (
                <div className="fade-up">
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', gap: '1rem', flexWrap: 'wrap' }}>
                        <h3 style={{ margin: 0 }}>System Staff</h3>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <button className="btn btn-glass" onClick={() => setShowCreateDeptUserModal(true)} style={{ fontSize: '0.85rem' }}>+ Create Representative</button>
                            <button className="btn btn-primary" onClick={() => setShowCreateModal(true)} style={{ fontSize: '0.85rem' }}>+ Create Admin</button>
                        </div>
                    </div>

                    {loadingUsers ? <p>Loading users...</p> : (
                        <div className="glass-panel" style={{ overflowX: 'auto', padding: 0 }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                <thead>
                                    <tr style={{ background: 'rgba(255,255,255,0.03)' }}>
                                        <th style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--glass-border)', color: 'var(--text-dim)', fontSize: '0.8rem', textTransform: 'uppercase' }}>Name</th>
                                        <th style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--glass-border)', color: 'var(--text-dim)', fontSize: '0.8rem', textTransform: 'uppercase' }}>Role</th>
                                        <th style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--glass-border)', color: 'var(--text-dim)', fontSize: '0.8rem', textTransform: 'uppercase' }}>Email</th>
                                        <th style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--glass-border)', color: 'var(--text-dim)', fontSize: '0.8rem', textTransform: 'uppercase' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredUsers.map(user => (
                                        <tr key={user.userId}>
                                            <td style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>{user.firstName} {user.lastName}</td>
                                            <td style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                                <span style={{
                                                    background: user.role === 'SUPER_ADMIN' ? 'rgba(255, 215, 0, 0.1)' : 'rgba(59, 130, 246, 0.1)',
                                                    color: user.role === 'SUPER_ADMIN' ? '#ffd700' : 'var(--primary-light)',
                                                    padding: '0.2rem 0.6rem', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 700
                                                }}>{user.role}</span>
                                            </td>
                                            <td style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>{user.email}</td>
                                            <td style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                                <button onClick={() => handleDeleteUser(user.userId)} className="btn btn-glass" style={{ padding: '0.4rem 1rem', fontSize: '0.8rem', color: '#ff4444' }}>Delete</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {activeTab === 'reports' && (
                <div className="fade-up">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                        <h3>Community Reports</h3>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="glass-input"
                            style={{ width: '200px', paddingTop: '0.5rem', paddingBottom: '0.5rem' }}
                        >
                            <option value="SUBMITTED">Submitted</option>
                            <option value="VERIFIED">Verified</option>
                            <option value="IN_PROGRESS">In Progress</option>
                            <option value="RESOLVED">Resolved</option>
                            <option value="REJECTED">Rejected</option>
                        </select>
                    </div>

                    {loadingReports ? <p>Loading reports...</p> : (
                        <div style={{ display: 'grid', gap: '1.5rem' }}>
                            {reports.map(report => (
                                <div key={report.reportId} className="glass-panel" style={{ display: 'flex', gap: '2rem', alignItems: 'center', padding: '1.5rem' }}>
                                    <div style={{ width: '150px', height: '150px', borderRadius: 'var(--radius-md)', overflow: 'hidden', flexShrink: 0 }}>
                                        {report.imageIds && report.imageIds.length > 0 ? (
                                            <AuthImage src={`/images/${report.imageIds[0]}`} alt="Report" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        ) : (
                                            <div style={{ background: 'rgba(255,255,255,0.05)', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-dim)' }}>No Image</div>
                                        )}
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                            <h3 style={{ margin: 0 }}>Report #{report.reportId}</h3>
                                            <span style={{ background: 'var(--primary)', color: 'white', padding: '0.4rem 1rem', borderRadius: 'var(--radius-full)', fontSize: '0.8rem', fontWeight: 700 }}>{report.status}</span>
                                        </div>
                                        <p style={{ marginBottom: '1rem' }}>{report.description}</p>
                                        <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1.5rem' }}>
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
                        </div>
                    )}
                </div>
            )}

            {activeTab === 'departments' && (
                <div className="fade-up">
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
                        <h3 style={{ margin: 0 }}>Departments</h3>
                        <button className="btn btn-primary" onClick={() => setShowCreateDeptModal(true)}>+ Create Department</button>
                    </div>

                    <div className="glass-panel" style={{ overflowX: 'auto', padding: 0 }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ background: 'rgba(255,255,255,0.03)' }}>
                                    <th style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--glass-border)', color: 'var(--text-dim)', fontSize: '0.8rem', textTransform: 'uppercase' }}>Name</th>
                                    <th style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--glass-border)', color: 'var(--text-dim)', fontSize: '0.8rem', textTransform: 'uppercase' }}>Description</th>
                                    <th style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--glass-border)', color: 'var(--text-dim)', fontSize: '0.8rem', textTransform: 'uppercase' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {departments.map(dept => (
                                    <tr key={dept.departmentId}>
                                        <td style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>{dept.name}</td>
                                        <td style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>{dept.description}</td>
                                        <td style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)', whiteSpace: 'nowrap' }}>
                                            <button onClick={() => openEditModal(dept)} className="btn btn-glass" style={{ padding: '0.4rem 1rem', fontSize: '0.8rem', marginRight: '0.5rem' }}>Edit</button>
                                            <button onClick={() => handleDeleteDepartment(dept.departmentId)} className="btn btn-glass" style={{ padding: '0.4rem 1rem', fontSize: '0.8rem', color: '#ff4444' }}>Delete</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Modals */}
            {showCreateModal && (
                <div className="modal-overlay">
                    <div className="glass-modal">
                        <h3 style={{ marginBottom: '2rem' }}>Create New Administrator</h3>
                        <form onSubmit={handleCreateAdmin}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                                <div><label className="form-label">First Name</label><input type="text" value={newAdmin.firstName} onChange={e => setNewAdmin({ ...newAdmin, firstName: e.target.value })} required className="glass-input" /></div>
                                <div><label className="form-label">Last Name</label><input type="text" value={newAdmin.lastName} onChange={e => setNewAdmin({ ...newAdmin, lastName: e.target.value })} required className="glass-input" /></div>
                            </div>
                            <div style={{ marginBottom: '1.5rem' }}><label className="form-label">Email Address</label><input type="email" value={newAdmin.email} onChange={e => setNewAdmin({ ...newAdmin, email: e.target.value })} required className="glass-input" /></div>
                            <div style={{ marginBottom: '1.5rem' }}><label className="form-label">Phone</label><input type="text" value={newAdmin.phone} onChange={e => setNewAdmin({ ...newAdmin, phone: e.target.value })} className="glass-input" /></div>
                            <div style={{ marginBottom: '2.5rem' }}><label className="form-label">Password</label><input type="password" value={newAdmin.password} onChange={e => setNewAdmin({ ...newAdmin, password: e.target.value })} required className="glass-input" /></div>
                            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                                <button type="button" onClick={() => setShowCreateModal(false)} className="btn btn-glass">Cancel</button>
                                <button type="submit" className="btn btn-primary">Create Admin</button>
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
                                <div><label className="form-label">First Name</label><input type="text" value={newDeptUser.firstName} onChange={e => setNewDeptUser({ ...newDeptUser, firstName: e.target.value })} required className="glass-input" /></div>
                                <div><label className="form-label">Last Name</label><input type="text" value={newDeptUser.lastName} onChange={e => setNewDeptUser({ ...newDeptUser, lastName: e.target.value })} required className="glass-input" /></div>
                            </div>
                            <div style={{ marginBottom: '1.5rem' }}><label className="form-label">Email</label><input type="email" value={newDeptUser.email} onChange={e => setNewDeptUser({ ...newDeptUser, email: e.target.value })} required className="glass-input" /></div>
                            <div style={{ marginBottom: '1.5rem' }}><label className="form-label">Phone</label><input type="text" value={newDeptUser.phone} onChange={e => setNewDeptUser({ ...newDeptUser, phone: e.target.value })} className="glass-input" /></div>
                            <div style={{ marginBottom: '1.5rem' }}><label className="form-label">Password</label><input type="password" value={newDeptUser.password} onChange={e => setNewDeptUser({ ...newDeptUser, password: e.target.value })} required className="glass-input" /></div>
                            <div style={{ marginBottom: '2.5rem' }}>
                                <label className="form-label">Department</label>
                                <select value={newDeptUser.departmentId} onChange={e => setNewDeptUser({ ...newDeptUser, departmentId: parseInt(e.target.value, 10) })} required className="glass-input">
                                    <option value={0}>Select Department</option>
                                    {departments.map(dept => (<option key={dept.departmentId} value={dept.departmentId}>{dept.name}</option>))}
                                </select>
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                                <button type="button" onClick={() => setShowCreateDeptUserModal(false)} className="btn btn-glass">Cancel</button>
                                <button type="submit" className="btn btn-primary" disabled={loadingDeptUsers}>{loadingDeptUsers ? 'Creating...' : 'Create'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showCreateDeptModal && (
                <div className="modal-overlay">
                    <div className="glass-modal">
                        <h3 style={{ marginBottom: '2rem' }}>{editingDept ? 'Edit' : 'Create'} Department</h3>
                        <form onSubmit={editingDept ? handleUpdateDepartment : handleCreateDepartment}>
                            <div style={{ marginBottom: '1.5rem' }}><label className="form-label">Name</label><input type="text" value={newDeptName} onChange={e => setNewDeptName(e.target.value)} required className="glass-input" /></div>
                            <div style={{ marginBottom: '2.5rem' }}><label className="form-label">Description</label><textarea value={newDeptDescription} onChange={e => setNewDeptDescription(e.target.value)} required className="glass-input" style={{ minHeight: '120px' }} /></div>
                            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                                <button type="button" onClick={closeDeptModal} className="btn btn-glass">Cancel</button>
                                <button type="submit" className="btn btn-primary">{editingDept ? 'Update' : 'Create'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {selectedReport && (
                <div className="modal-overlay">
                    <div className="glass-modal">
                        <h3 style={{ marginBottom: '2rem' }}>Assign Report #{selectedReport.reportId}</h3>
                        {actionMsg && <div style={{ padding: '1rem', background: 'rgba(59,130,246,0.1)', color: 'var(--primary-light)', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem' }}>{actionMsg}</div>}
                        <form onSubmit={handleAssign}>
                            <div style={{ marginBottom: '1.5rem' }}>
                                <label className="form-label">Department</label>
                                <select value={assignDeptId} onChange={(e) => setAssignDeptId(e.target.value)} className="glass-input" required>
                                    <option value="">Select Department</option>
                                    {departments.map(dept => (<option key={dept.departmentId} value={dept.departmentId}>{dept.name}</option>))}
                                </select>
                            </div>
                            <div style={{ marginBottom: '1.5rem' }}>
                                <label className="form-label">Issue Type</label>
                                <select value={newIssueType} onChange={(e) => setNewIssueType(e.target.value)} className="glass-input">
                                    <option value="Safety">Safety</option><option value="Utility">Utility</option><option value="Environment">Environment</option><option value="Other">Other</option>
                                </select>
                            </div>
                            <div style={{ marginBottom: '2rem' }}>
                                <label className="form-label">Description</label>
                                <textarea value={newIssueDescription} onChange={(e) => setNewIssueDescription(e.target.value)} className="glass-input" style={{ minHeight: '100px' }} />
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                                <button type="button" onClick={() => { setSelectedReport(null); setAssignDeptId(''); setNewIssueDescription(''); setActionMsg(''); }} className="btn btn-glass">Cancel</button>
                                <button type="submit" className="btn btn-primary">Assign</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SuperAdminDashboard;
