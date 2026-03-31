import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Package } from 'lucide-react';

const Orders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useContext(AuthContext);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const config = { headers: { Authorization: `Bearer ${user.token}` } };
                const { data } = await axios.get('http://localhost:5000/api/orders/myorders', config);
                setOrders(data);
                setLoading(false);
            } catch (error) {
                console.error(error);
                setLoading(false);
            }
        };
        if (user) fetchOrders();
    }, [user]);

    if (loading) return <div className="container mt-4 text-center">Loading orders...</div>;

    return (
        <div className="container mt-4">
            <h2 className="page-title mb-4">My Orders</h2>
            {orders.length === 0 ? (
                <div className="text-center p-4">You have no orders yet.</div>
            ) : (
                <div className="grid grid-cols-1">
                    {orders.map((order) => (
                        <div key={order._id} className="cart-summary mb-4" style={{ position: 'relative', top: '0' }}>
                            <div className="flex justify-between items-center mb-4">
                                <div className="font-bold">Order ID: {order._id}</div>
                                <div className={`badge ${order.status === 'Delivered' ? 'badge-paid' : 'badge-pending'}`}>
                                    {order.status}
                                </div>
                            </div>
                            <div className="border border-b my-2"></div>
                            {order.products.map((item, index) => (
                                <div key={index} className="flex justify-between py-2 border-b" style={{ borderColor: 'var(--border)' }}>
                                    <div className="flex items-center gap-2">
                                        <Package size={16} />
                                        <span>{item.product?.name || 'Deleted Product'} (x{item.quantity})</span>
                                    </div>
                                    <span>GH₵ {item.price * item.quantity}</span>
                                </div>
                            ))}
                            <div className="flex justify-between items-center mt-4">
                                <div className="text-light">Placed on {new Date(order.createdAt).toLocaleDateString()}</div>
                                <div className="font-bold text-lg">Total: GH₵ {order.totalAmount.toFixed(2)}</div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Orders;
