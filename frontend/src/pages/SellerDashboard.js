import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Package, Plus, PackageCheck } from 'lucide-react';

const SellerDashboard = () => {
    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('products');
    const { user } = useContext(AuthContext);

    // Form State
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [price, setPrice] = useState('');
    const [category, setCategory] = useState('');
    const [image, setImage] = useState('');

    const fetchDashboardData = async () => {
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const [resProducts, resOrders] = await Promise.all([
                axios.get('http://localhost:5000/api/products/seller/myproducts', config),
                axios.get('http://localhost:5000/api/orders/sellerorders', config)
            ]);
            setProducts(resProducts.data);
            setOrders(resOrders.data);
            setLoading(false);
        } catch (error) {
            console.error(error);
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user && user.role === 'seller') fetchDashboardData();
    }, [user]);

    const handleAddProduct = async (e) => {
        e.preventDefault();
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            await axios.post('http://localhost:5000/api/products', { name, description, price, category, image: image || 'https://via.placeholder.com/150' }, config);
            setName(''); setDescription(''); setPrice(''); setCategory(''); setImage('');
            fetchDashboardData();
            alert('Product added successfully!');
        } catch (error) {
            alert('Failed to add product');
        }
    };

    const handleStatusUpdate = async (id, status) => {
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            await axios.put(`http://localhost:5000/api/orders/${id}/status`, { status }, config);
            fetchDashboardData();
        } catch (error) {
            alert('Failed to update status');
        }
    };

    const handleDeleteProduct = async (id) => {
        if (window.confirm('Delete product?')) {
            try {
                const config = { headers: { Authorization: `Bearer ${user.token}` } };
                await axios.delete(`http://localhost:5000/api/products/${id}`, config);
                fetchDashboardData();
            } catch (error) {
                alert('Delete failed');
            }
        }
    }

    if (loading) return <div className="container mt-4 text-center">Loading dashboard...</div>;

    if (user.role === 'seller' && !user.isApproved) {
        return (
            <div className="container mt-4 text-center p-4 auth-card mx-auto">
                <PackageCheck size={48} className="text-light mx-auto mb-4" />
                <h2>Account Pending Approval</h2>
                <p className="text-light mt-2">Your seller account is currently under review by the administration. You will be able to start selling once approved.</p>
            </div>
        );
    }

    return (
        <div className="container mt-4">
            <h2 className="page-title mb-4">Seller Dashboard</h2>

            <div className="flex gap-4 mb-4">
                <button className={`btn ${activeTab === 'products' ? '' : 'btn-outline'}`} onClick={() => setActiveTab('products')}>
                    <Package size={18} /> Manage Products
                </button>
                <button className={`btn ${activeTab === 'orders' ? '' : 'btn-outline'}`} onClick={() => setActiveTab('orders')}>
                    <PackageCheck size={18} /> Manage Orders
                </button>
            </div>

            {activeTab === 'products' && (
                <div className="grid grid-cols-2">
                    <div className="cart-summary" style={{ position: 'relative', top: '0' }}>
                        <h3 className="mb-4">Add New Product</h3>
                        <form onSubmit={handleAddProduct}>
                            <div className="form-group">
                                <label className="form-label">Product Name</label>
                                <input type="text" className="form-control" value={name} onChange={e => setName(e.target.value)} required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Description</label>
                                <textarea className="form-control" value={description} onChange={e => setDescription(e.target.value)} required />
                            </div>
                            <div className="form-group flex justify-between gap-4">
                                <div className="flex-1">
                                    <label className="form-label">Price (GH₵)</label>
                                    <input type="number" className="form-control" value={price} onChange={e => setPrice(e.target.value)} required />
                                </div>
                                <div className="flex-1">
                                    <label className="form-label">Category</label>
                                    <select className="form-control" value={category} onChange={e => setCategory(e.target.value)} required>
                                        <option value="">Select Category</option>
                                        <option value="Electronics">Electronics</option>
                                        <option value="Fashion">Fashion</option>
                                        <option value="Books">Books</option>
                                        <option value="Services">Services</option>
                                        <option value="Others">Others</option>
                                    </select>
                                </div>
                            </div>
                            <div className="form-group flex-1">
                                <label className="form-label">Image URL</label>
                                <input type="text" className="form-control" value={image} onChange={e => setImage(e.target.value)} placeholder="https://..." />
                            </div>
                            <button type="submit" className="btn w-full"><Plus size={18} /> Add Product</button>
                        </form>
                    </div>

                    <div className="cart-summary" style={{ position: 'relative', top: '0', maxHeight: '500px', overflowY: 'auto' }}>
                        <h3 className="mb-4">My Products</h3>
                        {products.length === 0 ? <p className="text-light">No products added yet.</p> : products.map(item => (
                            <div key={item._id} className="flex justify-between items-center py-2 border-b" style={{ borderColor: 'var(--border)' }}>
                                <div className="flex items-center gap-4">
                                    <img src={item.image} alt={item.name} style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '4px' }} />
                                    <div>
                                        <div className="font-bold">{item.name}</div>
                                        <div className="text-sm text-primary">GH₵ {item.price}</div>
                                    </div>
                                </div>
                                <button onClick={() => handleDeleteProduct(item._id)} className="btn btn-outline" style={{ color: 'var(--danger)', padding: '0.2rem 0.5rem' }}>Delete</button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {activeTab === 'orders' && (
                <div className="cart-summary" style={{ position: 'relative', top: '0' }}>
                    <h3 className="mb-4">Recent Orders Received</h3>
                    {orders.length === 0 ? <p className="text-light">No orders received yet.</p> : orders.map(order => (
                        <div key={order._id} className="flex justify-between items-center py-4 border-b" style={{ borderColor: 'var(--border)' }}>
                            <div>
                                <div className="font-bold mb-1">Order ID: {order._id} <span className={`badge ml-2 ${order.status === 'Delivered' ? 'badge-paid' : 'badge-pending'}`}>{order.status}</span></div>
                                <div className="text-light text-sm mb-2">Buyer: {order.buyer.name} ({order.buyer.email})</div>
                                <ul className="text-sm">
                                    {order.products.map((item, idx) => (
                                        <li key={idx} className="flex gap-2"><Package size={14} /> {item.product?.name} (x{item.quantity}) - GH₵ {item.price * item.quantity}</li>
                                    ))}
                                </ul>
                                <div className="font-bold mt-2">Total: GH₵ {order.totalAmount}</div>
                            </div>
                            <div className="flex gap-2 flex-col">
                                <select
                                    className="form-control py-1 px-2"
                                    value={order.status}
                                    onChange={(e) => handleStatusUpdate(order._id, e.target.value)}
                                >
                                    <option value="Pending">Pending</option>
                                    <option value="Paid">Paid</option>
                                    <option value="Delivered">Delivered</option>
                                </select>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default SellerDashboard;
