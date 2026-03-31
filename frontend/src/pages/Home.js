import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ProductCard from '../components/ProductCard';

const Home = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const { data } = await axios.get('http://localhost:5000/api/products');
                setProducts(data);
                setLoading(false);
            } catch (error) {
                console.error(error);
                setLoading(false);
            }
        };
        fetchProducts();
    }, []);

    return (
        <div className="container">
            <div className="hero">
                <h1>Welcome to KTU-SELL</h1>
                <p>The premier campus marketplace for buying and selling products and services within the university ecosystem. Sign up today and start exploring!</p>
            </div>

            <div className="page-header">
                <h2 className="page-title">Latest Products</h2>
            </div>

            {loading ? (
                <div className="text-center mt-4">Loading products...</div>
            ) : (
                <div className="grid grid-cols-4">
                    {products.map(product => (
                        <ProductCard key={product._id} product={product} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default Home;
