const express = require('express');
const supabase = require('../supabase');
const { protect, admin } = require('../middleware/authMiddleware');

const router = express.Router();

// @route   POST /api/auth/register
router.post('/register', async (req, res) => {
    const { name, email, password, role } = req.body;

    try {
        // 1. Create user in Supabase Auth
        const { data: authData, error: authError } = await supabase.auth.signUp({
            email,
            password,
            options: { data: { name, role } }
        });

        if (authError) throw new Error(authError.message);
        if (!authData.user) throw new Error('Failed to create account');

        // 2. Insert user into public.users table
        const { data: userData, error: userError } = await supabase
            .from('users')
            .insert([{
                id: authData.user.id,
                name,
                email,
                role: role || 'buyer',
                is_approved: role === 'seller' ? false : true // Sellers need admin approval
            }])
            .select()
            .single();

        if (userError) throw new Error(userError.message);

        res.status(201).json({
            ...userData,
            token: authData.session.access_token
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   POST /api/auth/login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (authError || !authData.user) throw new Error('Invalid email or password');

        // Fetch custom user info
        const { data: userData, error: userError } = await supabase
            .from('users')
            .select('*')
            .eq('id', authData.user.id)
            .single();

        if (userError) throw new Error('User profile not found in database');

        res.json({
            ...userData,
            token: authData.session.access_token
        });
    } catch (error) {
        res.status(401).json({ message: error.message });
    }
});

// @route   GET /api/auth/users (Admin)
router.get('/users', protect, admin, async (req, res) => {
    try {
        const { data: users, error } = await supabase.from('users').select('*');
        if (error) throw error;
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   PUT /api/auth/users/:id/approve (Admin)
router.put('/users/:id/approve', protect, admin, async (req, res) => {
    try {
        const { data: updatedUser, error } = await supabase
            .from('users')
            .update({ is_approved: req.body.isApproved })
            .eq('id', req.params.id)
            .select()
            .single();

        if (error) throw error;
        res.json(updatedUser);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
