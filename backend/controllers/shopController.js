import { UserModel } from '../models/User.js';

// @desc    Get public shop info (owner phone, address, city, map URL)
// @route   GET /api/shop-info
// @access  Public
export const getShopInfo = async (req, res) => {
  try {
    const owner = await UserModel.findOne({ role: 'owner' });

    const shopInfo = {
      shopName: 'Varuna Gowri Modachuru Paruppu Kadai',
      shopNameTamil: 'வருணா கௌரி மொடச்சூர் பருப்பு கடை',
      ownerName: owner ? owner.name : 'Prabhu K',
      phone: owner ? owner.phone : '9876543210',
      address: owner ? (owner.address || 'Main Bazaar Road, Puliampatti') : 'Main Bazaar Road, Puliampatti',
      city: owner ? (owner.city || 'Puliampatti, Erode') : 'Puliampatti, Erode',
      pincode: owner ? (owner.pincode || '638459') : '638459',
      mapUrl: 'https://maps.app.goo.gl/x3zpGAnvgUgG1Z93A?g_st=aw'
    };

    res.json({
      success: true,
      shopInfo
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
