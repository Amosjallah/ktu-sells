const mongoose = require('mongoose');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// 1. MongoDB Models (Temporary, just for reading old data)
const userSchema = new mongoose.Schema({
    name: String,
    email: String,
    role: String,
    password: String, // We cannot migrate raw passwords into Supabase Auth easily without Admin API, so users may need to reset
    isApproved: Boolean,
});
const MongoUser = mongoose.model('User', userSchema);

const productSchema = new mongoose.Schema({
    name: String,
    description: String,
    price: Number,
    category: String,
    image: String,
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
});
const MongoProduct = mongoose.model('Product', productSchema);

// 2. Initialize Supabase
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

// Map to store old MongoDB IDs to new Supabase UUIDs
const userIdMap = {};

async function migrate() {
    try {
        console.log('--- Started Migration ---');

        // Connect to local MongoDB
        await mongoose.connect('mongodb://localhost:27017/ktu-sell', {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('Connected to MongoDB');

        // MIGRATING USERS:
        const mongoUsers = await MongoUser.find({});
        console.log(`Found ${mongoUsers.length} users in MongoDB.`);

        for (const oldUser of mongoUsers) {
            // Create user in Supabase Auth (They will get a default password, e.g. "Ktusell123!" because we can't port bcrypt hashes directly without specific configurations)
            const { data: authData, error: authError } = await supabase.auth.admin.createUser({
                email: oldUser.email,
                password: 'Password123!', // Users will need to reset this
                email_confirm: true,
                user_metadata: { name: oldUser.name, role: oldUser.role }
            });

            if (authError) {
                console.error(`Failed to migrate user ${oldUser.email}:`, authError.message);
                continue;
            }

            const newUserId = authData.user.id;
            userIdMap[oldUser._id.toString()] = newUserId;

            // Insert into public.users table
            await supabase.from('users').insert([{
                id: newUserId,
                name: oldUser.name,
                email: oldUser.email,
                role: oldUser.role || 'buyer',
                is_approved: oldUser.isApproved
            }]);
            console.log(`Migrated user: ${oldUser.email}`);
        }

        // MIGRATING PRODUCTS:
        const mongoProducts = await MongoProduct.find({});
        console.log(`Found ${mongoProducts.length} products to migrate.`);

        for (const oldProduct of mongoProducts) {
            const newSellerId = userIdMap[oldProduct.seller.toString()];
            if (!newSellerId) {
                console.warn(`Skipping product ${oldProduct.name} - Seller not found in new DB`);
                continue;
            }

            const { error: prodError } = await supabase.from('products').insert([{
                name: oldProduct.name,
                description: oldProduct.description,
                price: oldProduct.price,
                category: oldProduct.category,
                image: oldProduct.image,
                seller_id: newSellerId
            }]);

            if (prodError) console.error(`Error migrating product ${oldProduct.name}:`, prodError.message);
            else console.log(`Migrated product: ${oldProduct.name}`);
        }

        console.log('--- Migration Completed Successfully! ---');
        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    }
}

migrate();
