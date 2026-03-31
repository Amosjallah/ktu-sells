import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Cart from './pages/Cart';
import Orders from './pages/Orders';
import SellerDashboard from './pages/SellerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import { AuthContext } from './context/AuthContext';

function App() {
    const { user } = useContext(AuthContext);

    const ProtectedRoute = ({ children, roleRequired }) => {
        if (!user) return <Navigate to="/login" />;
        if (roleRequired && user.role !== roleRequired && user.role !== 'admin') {
            return <Navigate to="/" />;
        }
        return children;
    };

    return (
        <Router>
            <Navbar />
            <main style={{ minHeight: '80vh' }}>
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/cart" element={<Cart />} />
                    <Route
                        path="/orders"
                        element={
                            <ProtectedRoute>
                                <Orders />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/seller"
                        element={
                            <ProtectedRoute roleRequired="seller">
                                <SellerDashboard />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin"
                        element={
                            <ProtectedRoute roleRequired="admin">
                                <AdminDashboard />
                            </ProtectedRoute>
                        }
                    />
                </Routes>
            </main>
            <footer className="text-center p-4 mt-4" style={{ backgroundColor: 'var(--card-bg)', borderTop: '1px solid var(--border)' }}>
                <p className="text-light">© 2026 KTU-SELL Campus Marketplace. All rights reserved.</p>
            </footer>
        </Router>
    );
}

export default App;
