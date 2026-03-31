const express = require('express');
const supabase = require('../supabase');
const { protect, sellerOrAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

// @route   POST /api/orders
// @desc    Create new order (Used via Payment route now, or as bypass)
router.post('/', protect, async (req, res) => {
    const { items, reference } = req.body;

    if (items && items.length === 0) {
        return res.status(400).json({ message: 'No order items' });
    }

    try {
        // Process items and group by seller
        const sellersMap = {};

        for (const item of items) {
            const { data: product, error } = await supabase.from('products').select('*').eq('id', item.product).single();
            if (error || !product) throw new Error(`Product not found: ${item.product}`);

            const sellerId = product.seller_id;
            if (!sellersMap[sellerId]) {
                sellersMap[sellerId] = {
                    seller: sellerId,
                    products: [],
                    totalAmount: 0
                };
            }

            sellersMap[sellerId].products.push({
                product_id: product.id,
                quantity: item.quantity,
                price: product.price
            });
            sellersMap[sellerId].totalAmount += product.price * item.quantity;
        }

        // Create an order per seller
        const orders = [];
        for (const sellerId in sellersMap) {
            const sellerData = sellersMap[sellerId];

            // Insert Order
            const { data: order, error: orderError } = await supabase.from('orders').insert([{
                buyer_id: req.user.id,
                seller_id: sellerId,
                total_amount: sellerData.totalAmount,
                paystack_reference: reference || null,
                status: reference ? 'Paid' : 'Pending'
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

        res.status(201).json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/orders/myorders
router.get('/myorders', protect, async (req, res) => {
    try {
        const { data: orders, error } = await supabase
            .from('orders')
            .select('*, order_items(quantity, price, products(name, image))')
            .eq('buyer_id', req.user.id);

        if (error) throw error;
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/orders/sellerorders
router.get('/sellerorders', protect, sellerOrAdmin, async (req, res) => {
    try {
        const { data: orders, error } = await supabase
            .from('orders')
            .select('*, buyer:buyer_id(name, email), order_items(quantity, price, products(name))')
            .eq('seller_id', req.user.id);

        if (error) throw error;
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   PUT /api/orders/:id/status
router.put('/:id/status', protect, sellerOrAdmin, async (req, res) => {
    try {
        const { data: order, error: findError } = await supabase.from('orders').select('*').eq('id', req.params.id).single();
        if (findError || !order) throw new Error('Order not found');

        if (order.seller_id !== req.user.id && req.user.role !== 'admin') {
            return res.status(401).json({ message: 'Not authorized' });
        }

        const { data: updatedOrder, error: updateError } = await supabase
            .from('orders')
            .update({ status: req.body.status })
            .eq('id', req.params.id)
            .select().single();

        if (updateError) throw updateError;

        res.json(updatedOrder);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
