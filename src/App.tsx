import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { useContext } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import About from './pages/About';
import Login from './pages/Login';
import Signup from './pages/Signup';
import UserDashboard from './pages/UserDashboard';
import AdminDashboard from './pages/AdminDashboard';
import DepartmentDashboard from './pages/DepartmentDashboard';
import SuperAdminDashboard from './pages/SuperAdminDashboard';
import Profile from './pages/Profile';
import './App.css';

const DashboardRedirect = () => {
    const auth = useContext(AuthContext);
    const user = auth?.user;
    const loading = auth?.loading;

    if (loading) return <div>Loading...</div>;
    if (!user) return <Navigate to="/login" />;

    if (user.role === 'ADMIN') return <Navigate to="/admin" />;
    if (user.role === 'SUPER_ADMIN') return <Navigate to="/super-admin" />;
    if (user.role === 'DEPARTMENT') return <Navigate to="/department" />;

    return <UserDashboard />;
};

function App() {
    return (
        <AuthProvider>
            <Router>
                <div className="app-container">
                    <Navbar />
                    <main style={{ flex: 1, position: 'relative' }}>
                        {/* Background decoration */}
                        <div style={{
                            position: 'absolute',
                            top: '-20%',
                            left: '-10%',
                            width: '600px',
                            height: '600px',
                            background: 'radial-gradient(circle, rgba(134, 229, 255, 0.15) 0%, rgba(255,255,255,0) 70%)',
                            borderRadius: '50%',
                            zIndex: -1,
                            pointerEvents: 'none'
                        }}></div>

                        <Routes>
                            <Route path="/" element={<Home />} />
                            <Route path="/about" element={<About />} />
                            <Route path="/login" element={<Login />} />
                            <Route path="/signup" element={<Signup />} />

                            {/* Protected Routes */}
                            <Route path="/dashboard" element={<DashboardRedirect />} />
                            <Route path="/admin" element={<AdminDashboard />} />
                            <Route path="/super-admin" element={<SuperAdminDashboard />} />
                            <Route path="/department" element={<DepartmentDashboard />} />
                            <Route path="/profile" element={<Profile />} />
                        </Routes>
                    </main>
                    <Footer />
                </div>
            </Router>
        </AuthProvider>
    );
}

export default App;
