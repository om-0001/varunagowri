import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const ShopContext = createContext();

export const ShopProvider = ({ children }) => {
  const [shopInfo, setShopInfo] = useState({
    shopName: 'Varuna Gowri Modachuru Paruppu Kadai',
    shopNameTamil: 'வருணா கௌரி மொடச்சூர் பருப்பு கடை',
    ownerName: 'Prabhu K',
    phone: '9876543210',
    address: 'Main Bazaar Road, Puliampatti',
    city: 'Puliampatti, Erode',
    pincode: '638459',
    mapUrl: 'https://maps.app.goo.gl/x3zpGAnvgUgG1Z93A?g_st=aw'
  });
  const [loading, setLoading] = useState(true);

  const fetchShopInfo = useCallback(async () => {
    try {
      const res = await api.get('/shop-info');
      if (res.data.success && res.data.shopInfo) {
        setShopInfo(res.data.shopInfo);
      }
    } catch (err) {
      console.error('Error fetching dynamic shop info:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchShopInfo();
  }, [fetchShopInfo]);

  return (
    <ShopContext.Provider value={{ shopInfo, fetchShopInfo, loading }}>
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = () => useContext(ShopContext);
