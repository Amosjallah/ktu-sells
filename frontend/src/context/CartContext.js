import React, { createContext, useState, useEffect } from 'react';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const [cartItems, setCartItems] = useState([]);

    useEffect(() => {
        const items = localStorage.getItem('cartItems');
        if (items) {
            setCartItems(JSON.parse(items));
        }
    }, []);

    const addToCart = (product) => {
        const existItem = cartItems.find((x) => x.product === product._id);
        let newItems;
        if (existItem) {
            newItems = cartItems.map((x) =>
                x.product === existItem.product ? { ...x, quantity: x.quantity + 1 } : x
            );
        } else {
            newItems = [...cartItems, { product: product._id, name: product.name, price: product.price, image: product.image, quantity: 1, seller: product.seller._id || product.seller }];
        }
        setCartItems(newItems);
        localStorage.setItem('cartItems', JSON.stringify(newItems));
    };

    const removeFromCart = (id) => {
        const newItems = cartItems.filter((x) => x.product !== id);
        setCartItems(newItems);
        localStorage.setItem('cartItems', JSON.stringify(newItems));
    };

    const clearCart = () => {
        setCartItems([]);
        localStorage.removeItem('cartItems');
    };

    return (
        <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, clearCart }}>
            {children}
        </CartContext.Provider>
    );
};
