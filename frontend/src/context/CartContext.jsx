import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useToast } from './ToastContext';
import { useTranslation } from 'react-i18next';
import api from '../services/api';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { showToast } = useToast();
  const { i18n } = useTranslation();
  const isTa = i18n.language === 'ta';

  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('varuna_gowri_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('varuna_gowri_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const validateCartWithServer = useCallback(async () => {
    if (cartItems.length === 0) return;

    let itemsToRemove = [];

    for (const item of cartItems) {
      try {
        const res = await api.get(`/products/${item.product._id}`);
        if (!res.data.success || !res.data.product) {
          itemsToRemove.push(item);
        }
      } catch (err) {
        if (err.response && err.response.status === 404) {
          itemsToRemove.push(item);
        }
      }
    }

    if (itemsToRemove.length > 0) {
      const removedVariantKeys = itemsToRemove.map(item => `${item.product._id}_${item.variant._id}`);
      const filteredCart = cartItems.filter(item => !removedVariantKeys.includes(`${item.product._id}_${item.variant._id}`));
      setCartItems(filteredCart);

      const names = itemsToRemove.map(item => isTa ? item.product.nameTamil || item.product.name : item.product.name).join(', ');
      showToast(
        isTa
          ? `அறிவிப்பு: "${names}" பொருள்கள் கடையிலிருந்து நீக்கப்பட்டுள்ளதால் உங்கள் கூடையில் இருந்து நீக்கப்பட்டன.`
          : `Notice: "${names}" is no longer available and was removed from your cart.`,
        'info'
      );
    }
  }, [cartItems, isTa, showToast]);

  const addToCart = (product, variantParam, quantity = 1) => {
    // If variantParam is not provided, pick first variant or default
    const variant = variantParam || (product.variants && product.variants[0]) || {
      _id: `var_${product._id}`,
      size: 1,
      unit: product.unit || 'kg',
      price: product.price,
      stock: product.stock,
      isAvailable: product.isAvailable
    };

    if (!variant.isAvailable || variant.stock <= 0) {
      showToast(
        isTa ? 'இந்த அளவு தற்போது இருப்பில் இல்லை' : 'This pack size is currently out of stock',
        'error'
      );
      return false;
    }

    const itemKey = `${product._id}_${variant._id}`;

    setCartItems((prevItems) => {
      const existingIndex = prevItems.findIndex(
        (item) => `${item.product._id}_${item.variant._id}` === itemKey
      );

      if (existingIndex > -1) {
        const newQty = prevItems[existingIndex].quantity + quantity;
        if (newQty > variant.stock) {
          showToast(
            isTa
              ? `இருப்பிலுள்ள ${variant.stock} பேக்கிற்கு மேல் தேர்ந்தெடுக்க முடியாது`
              : `Cannot exceed available stock of ${variant.stock} packs`,
            'error'
          );
          return prevItems;
        }

        const updated = [...prevItems];
        updated[existingIndex].quantity = newQty;
        return updated;
      } else {
        if (quantity > variant.stock) {
          showToast(
            isTa
              ? `இருப்பிலுள்ள ${variant.stock} பேக்கிற்கு மேல் தேர்ந்தெடுக்க முடியாது`
              : `Cannot exceed available stock of ${variant.stock} packs`,
            'error'
          );
          return prevItems;
        }
        return [...prevItems, { product, variant, quantity }];
      }
    });

    const prodName = isTa ? product.nameTamil || product.name : product.name;
    showToast(
      isTa
        ? `"${prodName} (${variant.size} ${variant.unit})" கூடையில் சேர்க்கப்பட்டது`
        : `"${product.name} (${variant.size} ${variant.unit})" added to cart`,
      'success'
    );
    return true;
  };

  const removeFromCart = (productId, variantId) => {
    setCartItems((prev) =>
      prev.filter((item) => `${item.product._id}_${item.variant._id}` !== `${productId}_${variantId}`)
    );
    showToast(isTa ? 'பொருள் கூடையிலிருந்து நீக்கப்பட்டது' : 'Item removed from cart', 'info');
  };

  const updateQuantity = (productId, variantId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(productId, variantId);
      return;
    }

    setCartItems((prev) =>
      prev.map((item) => {
        if (`${item.product._id}_${item.variant._id}` === `${productId}_${variantId}`) {
          if (newQuantity > item.variant.stock) {
            showToast(
              isTa
                ? `இருப்பிலுள்ள ${item.variant.stock} பேக்கிற்கு மேல் சேர்க்க முடியாது`
                : `Cannot add more than available stock of ${item.variant.stock} packs`,
              'error'
            );
            return item;
          }
          return { ...item, quantity: newQuantity };
        }
        return item;
      })
    );
  };

  const clearCart = () => {
    setCartItems([]);
    localStorage.removeItem('varuna_gowri_cart');
  };

  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const cartTotal = cartItems.reduce(
    (sum, item) => sum + item.variant.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        validateCartWithServer,
        itemCount,
        cartTotal
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
