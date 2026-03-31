import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ShoppingBag } from 'lucide-react';
import axios from 'axios';
import { usePaystackPayment } from 'react-paystack';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';

const Cart = () => {
    const { cartItems, removeFromCart, clearCart } = useContext(CartContext);
    const { user } = useContext(AuthContext);
    const [loading, setLoading] = useState(false);
    const [paystackKey, setPaystackKey] = useState('pk_test_your_paystack_public_key_here'); // Set to actual key
    const navigate = useNavigate();

    const total = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

    // Paystack Configuration
    const paystackConfig = {
        reference: (new Date()).getTime().toString(),
        email: user ? user.email : 'guest@example.com',
        amount: total * 100, // Convert GH₵ to pesewas
        publicKey: paystackKey,
        currency: 'GHS',
    };

    const initializePayment = usePaystackPayment(paystackConfig);

    const onSuccess = async (reference) => {
        setLoading(true);
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };

            // Call backend verification
            await axios.post('http://localhost:5000/api/payments/verify', {
                reference: reference.reference,
                items: cartItems,
                amount: total
            }, config);

            clearCart();
            alert('Payment successful and order placed!');
            navigate('/orders');
        } catch (error) {
            console.error(error);
            alert('Payment verification failed.');
        } finally {
            setLoading(false);
        }
    };

    const onClose = () => {
        alert('Payment window closed. Order not placed.');
    };

    const checkoutHandler = () => {
        if (!user) {
            navigate('/login');
            return;
        }

        // Instead of direct order API call, start Paystack
        initializePayment(onSuccess, onClose);
    };

    if (cartItems.length === 0) {
        return (
            <div className="container auth-container" style={{ flexDirection: 'column' }}>
                <ShoppingBag size={64} className="text-light mb-4" />
                <h2 className="mb-4">Your cart is empty</h2>
                <Link to="/" className="btn">Go Shopping</Link>
            </div>
        );
    }

    return (
        <div className="container mt-4">
            <h2 className="page-title mb-4">Shopping Cart</h2>

            {/* Dev notification for Paystack Key */}
            <div className="badge badge-pending mb-4 w-full p-2 text-center" style={{ backgroundColor: '#fffedd', color: '#854d0e', display: 'block' }}>
                <strong>Developer Note:</strong> Change `pk_test_your_paystack_public_key_here` in `Cart.js` to your actual Paystack Public Key to test real payments.
            </div>

            <div className="grid" style={{ gridTemplateColumns: '2fr 1fr' }}>
                <div>
                    {cartItems.map((item) => (
                        <div key={item.product} className="cart-item">
                            <img src={item.image} alt={item.name} className="cart-item-img" />
                            <div className="cart-item-details">
                                <div className="cart-item-title">{item.name}</div>
                                <div className="cart-item-price">GH₵ {item.price}</div>
                                <div className="text-light">Qty: {item.quantity}</div>
                            </div>
                            <button className="btn btn-outline" style={{ color: '#ef4444', borderColor: '#ef4444' }} onClick={() => removeFromCart(item.product)}>
                                <Trash2 size={18} />
                            </button>
                        </div>
                    ))}
                </div>
                <div>
                    <div className="cart-summary">
                        <h3 className="mb-4">Order Summary</h3>
                        <div className="cart-summary-row">
                            <span>Items ({cartItems.reduce((acc, item) => acc + item.quantity, 0)})</span>
                            <span>GH₵ {total.toFixed(2)}</span>
                        </div>
                        <div className="cart-summary-row cart-summary-total">
                            <span>Total</span>
                            <span>GH₵ {total.toFixed(2)}</span>
                        </div>
                        <button className="btn w-full mt-4" disabled={loading} onClick={checkoutHandler} style={{ padding: '0.75rem', fontSize: '1.1rem', backgroundColor: '#0ea5e9' }}>
                            <img src="https://paystack.com/favicon.png" alt="Paystack" style={{ width: '20px', marginRight: '8px' }} />
                            {loading ? 'Processing...' : 'Pay with Paystack'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Cart;
