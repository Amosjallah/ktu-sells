const express = require('express');
const supabase = require('../supabase');
const { protect, sellerOrAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

// @route   GET /api/products
router.get('/', async (req, res) => {
    try {
        const { data: products, error } = await supabase
            .from('products')
            .select('*, seller:seller_id(name, email)');

        if (error) throw error;
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   POST /api/products
router.post('/', protect, sellerOrAdmin, async (req, res) => {
    const { name, description, price, category, image } = req.body;

    try {
        const { data: product, error } = await supabase
            .from('products')
            .insert([{
                name,
                description,
                price,
                category,
                image,
                seller_id: req.user.id
            }])
            .select()
            .single();

        if (error) throw error;
        res.status(201).json(product);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   DELETE /api/products/:id
router.delete('/:id', protect, sellerOrAdmin, async (req, res) => {
    try {
        // 1. Verify owner
        const { data: product, error: findError } = await supabase
            .from('products')
            .select('*')
            .eq('id', req.params.id)
            .single();

        if (findError || !product) throw new Error('Product not found');

        if (product.seller_id !== req.user.id && req.user.role !== 'admin') {
            return res.status(401).json({ message: 'Not authorized to delete this product' });
        }

        // 2. Delete
        const { error: delError } = await supabase.from('products').delete().eq('id', req.params.id);
        if (delError) throw delError;

        res.json({ message: 'Product removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/products/seller/myproducts
router.get('/seller/myproducts', protect, sellerOrAdmin, async (req, res) => {
    try {
        const { data: products, error } = await supabase
            .from('products')
            .select('*')
            .eq('seller_id', req.user.id);

        if (error) throw error;
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
