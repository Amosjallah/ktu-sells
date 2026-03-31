import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Users, UserCheck, UserX } from 'lucide-react';

const AdminDashboard = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useContext(AuthContext);

    const fetchUsers = async () => {
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const { data } = await axios.get('http://localhost:5000/api/auth/users', config);
            setUsers(data);
            setLoading(false);
        } catch (error) {
            console.error(error);
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user && user.role === 'admin') fetchUsers();
    }, [user]);

    const handleApproval = async (id, isApproved) => {
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            await axios.put(`http://localhost:5000/api/auth/users/${id}/approve`, { isApproved }, config);
            fetchUsers();
        } catch (error) {
            alert('Failed to update status');
        }
    };

    if (loading) return <div className="container mt-4 text-center">Loading admin panel...</div>;

    return (
        <div className="container mt-4">
            <h2 className="page-title mb-4">Admin Dashboard</h2>

            <div className="cart-summary" style={{ position: 'relative', top: '0' }}>
                <h3 className="mb-4 flex items-center gap-2"><Users /> Manage Users</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-left" style={{ borderCollapse: 'collapse' }}>
                        <thead>
                            <tr className="border-b" style={{ borderColor: 'var(--border)' }}>
                                <th className="py-2">Name</th>
                                <th className="py-2">Email</th>
                                <th className="py-2">Role</th>
                                <th className="py-2">Status</th>
                                <th className="py-2">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((u) => (
                                <tr key={u._id} className="border-b" style={{ borderColor: 'var(--border)' }}>
                                    <td className="py-3 font-medium">{u.name}</td>
                                    <td className="py-3 text-light">{u.email}</td>
                                    <td className="py-3">
                                        <span className={`badge ${u.role === 'admin' ? 'badge-paid' : u.role === 'seller' ? 'badge-pending' : ''}`} style={u.role === 'buyer' ? { background: '#e2e8f0', color: '#475569' } : {}}>
                                            {u.role.toUpperCase()}
                                        </span>
                                    </td>
                                    <td className="py-3">
                                        {u.role === 'seller' ? (
                                            <span className={u.isApproved ? 'text-success' : 'text-danger'}>
                                                {u.isApproved ? 'Approved' : 'Pending'}
                                            </span>
                                        ) : (
                                            <span className="text-light">N/A</span>
                                        )}
                                    </td>
                                    <td className="py-3">
                                        {u.role === 'seller' && !u.isApproved && (
                                            <button onClick={() => handleApproval(u._id, true)} className="btn btn-sm" style={{ padding: '0.2rem 0.5rem', fontSize: '0.8rem', backgroundColor: 'var(--success)' }}>
                                                <UserCheck size={14} /> Approve
                                            </button>
                                        )}
                                        {u.role === 'seller' && u.isApproved && (
                                            <button onClick={() => handleApproval(u._id, false)} className="btn btn-danger btn-sm" style={{ padding: '0.2rem 0.5rem', fontSize: '0.8rem' }}>
                                                <UserX size={14} /> Revoke
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
