const supabase = require('../supabase');

const protect = async (req, res, next) => {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];

            const { data: { user }, error } = await supabase.auth.getUser(token);

            if (error || !user) throw new Error('Not authorized, token failed');

            // Fetch custom user data from public.users
            const { data: userData, error: userError } = await supabase
                .from('users')
                .select('*')
                .eq('id', user.id)
                .single();

            if (userError || !userData) throw new Error('User data not found');

            req.user = userData;
            next();
        } catch (error) {
            res.status(401).json({ message: error.message });
        }
    } else {
        res.status(401).json({ message: 'Not authorized, no token' });
    }
};

const admin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(401).json({ message: 'Not authorized as an admin' });
    }
};

const sellerOrAdmin = (req, res, next) => {
    if (req.user && (req.user.role === 'seller' || req.user.role === 'admin')) {
        if (req.user.role === 'seller' && !req.user.is_approved) {
            return res.status(401).json({ message: 'Seller account not yet approved by admin' });
        }
        next();
    } else {
        res.status(401).json({ message: 'Not authorized, requires seller or admin role' });
    }
};

module.exports = { protect, admin, sellerOrAdmin };
