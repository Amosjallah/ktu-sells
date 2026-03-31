import React, { useContext } from 'react';
import { ShoppingCart } from 'lucide-react';
import { CartContext } from '../context/CartContext';

const ProductCard = ({ product }) => {
    const { addToCart, cartItems } = useContext(CartContext);

    const handleAddToCart = () => {
        addToCart(product);
    };

    const isInCart = cartItems.find((x) => x.product === product._id);

    return (
        <div className="product-card">
            <div className="product-img-wrapper">
                <img
                    src={product.image || 'https://via.placeholder.com/300'}
                    alt={product.name}
                    className="product-img"
                />
            </div>
            <div className="product-content">
                <h3 className="product-title">{product.name}</h3>
                <span className="badge badge-pending mb-2" style={{ alignSelf: 'flex-start' }}>{product.category}</span>
                <p className="product-price">GH₵ {product.price}</p>
                <button
                    onClick={handleAddToCart}
                    className="btn w-full mt-auto"
                    disabled={isInCart}
                >
                    <ShoppingCart size={18} />
                    {isInCart ? 'Added to Cart' : 'Add to Cart'}
                </button>
            </div>
        </div>
    );
};

export default ProductCard;
