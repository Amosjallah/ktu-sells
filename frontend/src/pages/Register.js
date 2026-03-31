import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const Register = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('buyer');
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const submitHandler = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            const { data } = await axios.post('http://localhost:5000/api/auth/register', { name, email, password, role });
            login(data);
            if (data.role === 'admin') navigate('/admin');
            else if (data.role === 'seller') navigate('/seller');
            else navigate('/');
        } catch (err) {
            setError(err.response && err.response.data.message ? err.response.data.message : err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h2 className="auth-title">Create Account</h2>
                {error && <div className="badge badge-pending w-full text-center p-2 mb-4" style={{ backgroundColor: '#fee2e2', color: '#b91c1c' }}>{error}</div>}
                <form onSubmit={submitHandler}>
                    <div className="form-group">
                        <label className="form-label">Full Name</label>
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Enter your name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Email Address</label>
                        <input
                            type="email"
                            className="form-control"
                            placeholder="Enter email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <input
                            type="password"
                            className="form-control"
                            placeholder="Enter password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">I want to be a:</label>
                        <select className="form-control" value={role} onChange={(e) => setRole(e.target.value)}>
                            <option value="buyer">Buyer (Student/Staff)</option>
                            <option value="seller">Seller (Vendor)</option>
                        </select>
                        {role === 'seller' && <p className="text-light mt-2" style={{ fontSize: '0.85rem' }}>Note: Seller accounts require admin approval before you can sell.</p>}
                    </div>
                    <button type="submit" className="btn w-full" disabled={loading} style={{ padding: '0.75rem', fontSize: '1.1rem' }}>
                        {loading ? 'Creating account...' : 'Sign Up'}
                    </button>
                </form>
                <div className="text-center mt-4 text-light">
                    Already have an account? <Link to="/login" className="text-primary" style={{ fontWeight: '600' }}>Login here</Link>
                </div>
            </div>
        </div>
    );
};

export default Register;
