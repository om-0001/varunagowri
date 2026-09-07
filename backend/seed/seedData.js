import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { connectDB } from '../config/db.js';
import { UserModel } from '../models/User.js';
import { ProductModel } from '../models/Product.js';
import { CategoryModel } from '../models/Category.js';
import { OrderModel } from '../models/Order.js';

dotenv.config();

export const seedDatabase = async () => {
  try {
    await connectDB();
    console.log('🌱 Starting database seed process...');

    // 1. Seed Owner Account
    const ownerEmail = process.env.OWNER_EMAIL || 'prabu7077@gmail.com';
    const ownerPassword = process.env.OWNER_PASSWORD || 'ramom123456';

    const existingOwner = await UserModel.findOne({ email: ownerEmail });
    if (!existingOwner) {
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(ownerPassword, salt);

      await UserModel.create({
        name: 'Prabhu K',
        email: ownerEmail,
        phone: '9876543210',
        passwordHash,
        role: 'owner',
        address: 'Main Bazaar Road, Puliampatti',
        city: 'Erode',
        pincode: '638459',
        language: 'ta'
      });
      console.log('✅ Owner account created: prabu7077@gmail.com');
    } else {
      console.log('ℹ️ Owner account already exists.');
    }

    // 2. Seed Sample Customer
    const sampleCustomer = await UserModel.findOne({ phone: '9443312345' });
    let customerObj;
    if (!sampleCustomer) {
      const salt = await bcrypt.genSalt(10);
      const custHash = await bcrypt.hash('customer123', salt);
      customerObj = await UserModel.create({
        name: 'Ravi Kumar',
        email: 'ravikumar@gmail.com',
        phone: '9443312345',
        passwordHash: custHash,
        role: 'customer',
        address: '12 South Street, Puliampatti',
        city: 'Erode',
        pincode: '638459',
        language: 'ta'
      });
      console.log('✅ Sample customer created: Ravi Kumar');
    } else {
      customerObj = sampleCustomer;
    }

    // 3. Seed Categories
    const categoriesData = [
      { name: 'Paruppu / Pulses', nameTamil: 'பருப்பு வகைகள்', image: '/images/shop/pulses_sacks.jpg' },
      { name: 'Dal', nameTamil: 'பருப்பு', image: '/images/shop/pulses_sacks.jpg' },
      { name: 'Grains', nameTamil: 'தானியங்கள்', image: '/images/shop/grains_sacks.jpg' },
      { name: 'Spices', nameTamil: 'மசாலா பொருட்கள்', image: '/images/shop/spices_bins.jpg' },
      { name: 'Dry Chilli', nameTamil: 'காய்ந்த மிளகாய்', image: '/images/shop/red_chillies.jpg' },
      { name: 'Rice', nameTamil: 'அரிசி', image: '/images/shop/shop_interior.jpg' },
      { name: 'Flour', nameTamil: 'மாவு வகைகள்', image: '/images/shop/shop_interior.jpg' },
      { name: 'Oil', nameTamil: 'எண்ணெய்', image: '/images/shop/shop_interior.jpg' },
      { name: 'Snacks', nameTamil: 'சிற்றுண்டி', image: '/images/shop/shop_interior.jpg' },
      { name: 'Noodles', nameTamil: 'நூடுல்ஸ்', image: '/images/shop/shop_interior.jpg' },
      { name: 'Grocery', nameTamil: 'மளிகை', image: '/images/shop/shop_interior.jpg' },
      { name: 'Other', nameTamil: 'மற்றவை', image: '/images/shop/shop_interior.jpg' }
    ];

    const currentCatCount = await CategoryModel.countDocuments({});
    if (currentCatCount === 0) {
      for (const cat of categoriesData) {
        await CategoryModel.create(cat);
      }
      console.log('✅ Categories seeded.');
    }

    // 4. Seed Products with Multiple Pack Sizes & Prices
    const productsData = [
      {
        name: 'Jeera (Cumin)',
        nameTamil: 'சீரகம்',
        category: 'Spices',
        description: 'Premium quality aromatic Jeera seeds with natural oils and intense aroma.',
        descriptionTamil: 'இயற்கையான நறுமணமும் சுவையும் கொண்ட உயர்தர சீரகம்.',
        price: 90, // min price
        unit: 'g',
        stock: 110,
        image: '/images/shop/spices_bins.jpg',
        isAvailable: true,
        variants: [
          { _id: 'var_jeera_100g', size: 100, unit: 'g', price: 90, stock: 50, isAvailable: true },
          { _id: 'var_jeera_250g', size: 250, unit: 'g', price: 225, stock: 30, isAvailable: true },
          { _id: 'var_jeera_500g', size: 500, unit: 'g', price: 440, stock: 20, isAvailable: true },
          { _id: 'var_jeera_1kg', size: 1, unit: 'kg', price: 860, stock: 10, isAvailable: true }
        ]
      },
      {
        name: 'Toor Dal (First Quality)',
        nameTamil: 'துவரம் பருப்பு (முதல் தரம்)',
        category: 'Paruppu / Pulses',
        description: 'Premium quality polished Toor Dal sourced directly from trusted regional farms.',
        descriptionTamil: 'நேரடியாக பண்ணைகளிலிருந்து பெறப்பட்ட உயர்தர துவரம் பருப்பு.',
        price: 80,
        unit: 'g',
        stock: 160,
        image: '/images/shop/pulses_sacks.jpg',
        isAvailable: true,
        variants: [
          { _id: 'var_toor_500g', size: 500, unit: 'g', price: 80, stock: 60, isAvailable: true },
          { _id: 'var_toor_1kg', size: 1, unit: 'kg', price: 140, stock: 85, isAvailable: true },
          { _id: 'var_toor_5kg', size: 5, unit: 'kg', price: 680, stock: 15, isAvailable: true }
        ]
      },
      {
        name: 'Pure Turmeric Powder',
        nameTamil: 'தூய மஞ்சள் தூள்',
        category: 'Spices',
        description: 'Natural aromatic turmeric powder ground from high-curcumin turmeric roots.',
        descriptionTamil: 'இயற்கையான நறுமணம் கொண்ட தூய மஞ்சள் தூள்.',
        price: 40,
        unit: 'g',
        stock: 105,
        image: '/images/shop/spices_bins.jpg',
        isAvailable: true,
        variants: [
          { _id: 'var_turm_100g', size: 100, unit: 'g', price: 40, stock: 40, isAvailable: true },
          { _id: 'var_turm_250g', size: 250, unit: 'g', price: 90, stock: 30, isAvailable: true },
          { _id: 'var_turm_500g', size: 500, unit: 'g', price: 170, stock: 20, isAvailable: true },
          { _id: 'var_turm_1kg', size: 1, unit: 'kg', price: 320, stock: 15, isAvailable: true }
        ]
      },
      {
        name: 'Whole Black Pepper',
        nameTamil: 'கரு மிளகு',
        category: 'Spices',
        description: 'Bold Malabar black pepper pods with deep spicy warmth.',
        descriptionTamil: 'சிறந்த காரமான மணம் கொண்ட முழு கரு மிளகு.',
        price: 120,
        unit: 'g',
        stock: 70,
        image: '/images/shop/spices_bins.jpg',
        isAvailable: true,
        variants: [
          { _id: 'var_pep_100g', size: 100, unit: 'g', price: 120, stock: 25, isAvailable: true },
          { _id: 'var_pep_250g', size: 250, unit: 'g', price: 290, stock: 20, isAvailable: true },
          { _id: 'var_pep_500g', size: 500, unit: 'g', price: 560, stock: 15, isAvailable: true },
          { _id: 'var_pep_1kg', size: 1, unit: 'kg', price: 1050, stock: 10, isAvailable: true }
        ]
      },
      {
        name: 'Moong Dal (Yellow Gram)',
        nameTamil: 'பாசிப் பருப்பு',
        category: 'Dal',
        description: 'Freshly processed, light and nutritious Yellow Moong Dal.',
        descriptionTamil: 'புதிய, எளிதில் செரிமானம் ஆகக்கூடிய பாசிப் பருப்பு.',
        price: 60,
        unit: 'g',
        stock: 135,
        image: '/images/shop/pulses_sacks.jpg',
        isAvailable: true,
        variants: [
          { _id: 'var_moong_500g', size: 500, unit: 'g', price: 60, stock: 75, isAvailable: true },
          { _id: 'var_moong_1kg', size: 1, unit: 'kg', price: 110, stock: 60, isAvailable: true }
        ]
      },
      {
        name: 'Chana Dal (Bengal Gram)',
        nameTamil: 'கடலைப் பருப்பு',
        category: 'Dal',
        description: 'Crisp and golden Chana Dal for authentic South Indian curries and snacks.',
        descriptionTamil: 'சாம்பார் மற்றும் வடைக்கு உகந்த தரமான கடலைப் பருப்பு.',
        price: 50,
        unit: 'g',
        stock: 125,
        image: '/images/shop/pulses_sacks.jpg',
        isAvailable: true,
        variants: [
          { _id: 'var_chana_500g', size: 500, unit: 'g', price: 50, stock: 50, isAvailable: true },
          { _id: 'var_chana_1kg', size: 1, unit: 'kg', price: 90, stock: 75, isAvailable: true }
        ]
      },
      {
        name: 'Dry Red Chilli (Guntur Type)',
        nameTamil: 'காய்ந்த சிவப்பு மிளகாய்',
        category: 'Dry Chilli',
        description: 'Pungent, sun-dried Guntur red chillies for intense flavor and rich color.',
        descriptionTamil: 'நல்ல காரமும் சுவையும் கொண்ட வெயிலில் காயவைத்த சிவப்பு மிளகாய்.',
        price: 65,
        unit: 'g',
        stock: 80,
        image: '/images/shop/red_chillies.jpg',
        isAvailable: true,
        variants: [
          { _id: 'var_chilli_250g', size: 250, unit: 'g', price: 65, stock: 40, isAvailable: true },
          { _id: 'var_chilli_500g', size: 500, unit: 'g', price: 120, stock: 25, isAvailable: true },
          { _id: 'var_chilli_1kg', size: 1, unit: 'kg', price: 220, stock: 15, isAvailable: true }
        ]
      },
      {
        name: 'Basmati Rice (Aromatic Long Grain)',
        nameTamil: 'பாஸ்மதி அரிசி',
        category: 'Rice',
        description: 'Long grain aged aromatic Basmati rice for biryanis and special meals.',
        descriptionTamil: 'நறுமணமிக்க நீளமான பாஸ்மதி அரிசி.',
        price: 120,
        unit: 'kg',
        stock: 150,
        image: '/images/shop/shop_interior.jpg',
        isAvailable: true,
        variants: [
          { _id: 'var_rice_1kg', size: 1, unit: 'kg', price: 120, stock: 100, isAvailable: true },
          { _id: 'var_rice_5kg', size: 5, unit: 'kg', price: 580, stock: 50, isAvailable: true }
        ]
      }
    ];

    const currentProdCount = await ProductModel.countDocuments({});
    if (currentProdCount === 0) {
      for (const prod of productsData) {
        await ProductModel.create(prod);
      }
      console.log('✅ Sample products with multiple pack sizes seeded.');
    }

    // 5. Seed Sample Orders for Dashboard
    const orderCount = await OrderModel.countDocuments({});
    if (orderCount === 0 && customerObj) {
      const todayStr = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

      await OrderModel.create({
        orderNumber: 'ORD1025',
        customerId: customerObj._id,
        customerName: 'Ravi Kumar',
        phone: '9443312345',
        items: [
          {
            productId: 'sample_jeera',
            name: 'Jeera (Cumin)',
            nameTamil: 'சீரகம்',
            variantId: 'var_jeera_1kg',
            packSize: 1,
            unit: 'kg',
            price: 860,
            priceAtPurchase: 860,
            quantity: 2,
            subtotal: 1720,
            image: '/images/shop/spices_bins.jpg'
          }
        ],
        totalAmount: 1720,
        pickupDate: todayStr,
        pickupTime: '5:00 PM',
        note: 'Please pack in sturdy cloth bags',
        status: 'CONFIRMED'
      });

      console.log('✅ Sample orders seeded.');
    }

    console.log('✨ Seed process completed successfully!');
  } catch (err) {
    console.error('❌ Error during database seeding:', err);
  }
};

// Run if called directly
if (process.argv && process.argv[1] && process.argv[1].endsWith('seedData.js')) {
  seedDatabase().then(() => process.exit(0));
}
