const express = require('express');
const axios = require('axios');
const supabase = require('../supabase');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// @route   POST /api/payments/verify
// @desc    Verify Paystack Payment and create order
router.post('/verify', protect, async (req, res) => {
    const { reference, items, amount } = req.body;

    if (!reference || !items || items.length === 0) {
        return res.status(400).json({ message: 'Invalid payment data' });
    }

    try {
        // 1. Verify Payment with Paystack
        const response = await axios.get(`https://api.paystack.co/transaction/verify/${reference}`, {
            headers: {
                Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`
            }
        });

        const data = response.data;

        // Check if it's successful and amounts match (Note: Paystack amount is in kobo, so / 100)
        if (!data.status || data.data.status !== 'success') {
            return res.status(400).json({ message: 'Payment verification failed' });
        }

        if (data.data.amount / 100 < amount) {
            return res.status(400).json({ message: 'Payment amount mismatch' });
        }

        // 2. If valid, Process items and group by seller
        const sellersMap = {};

        for (const item of items) {
            const { data: product, error } = await supabase.from('products').select('*').eq('id', item.product).single();
            if (error || !product) throw new Error(`Product not found: ${item.product}`);

            const sellerId = product.seller_id;
            if (!sellersMap[sellerId]) {
                sellersMap[sellerId] = {
                    seller: sellerId,
                    products: [],
                    totalAmount: 0 // Will store total amount in actual cedis for this seller
                };
            }

            sellersMap[sellerId].products.push({
                product_id: product.id,
                quantity: item.quantity,
                price: product.price
            });
            sellersMap[sellerId].totalAmount += product.price * item.quantity;
        }

        // 3. Create an order per seller
        const orders = [];
        for (const sellerId in sellersMap) {
            const sellerData = sellersMap[sellerId];

            // Insert Order (Status Paid because Paystack verified)
            const { data: order, error: orderError } = await supabase.from('orders').insert([{
                buyer_id: req.user.id,
                seller_id: sellerId,
                total_amount: sellerData.totalAmount,
                paystack_reference: reference,
                status: 'Paid'
            }]).select().single();

            if (orderError) throw orderError;

            // Insert Order Items
            const orderItems = sellerData.products.map(p => ({
                order_id: order.id,
                product_id: p.product_id,
                quantity: p.quantity,
                price: p.price
            }));

            const { error: itemsError } = await supabase.from('order_items').insert(orderItems);
            if (itemsError) throw itemsError;

            orders.push(order);
        }

        res.status(201).json({ message: 'Payment successful and orders created', orders });
    } catch (error) {
        console.error('Payment Error:', error.message);
        res.status(500).json({ message: 'Server error during payment verification' });
    }
});

module.exports = router;
