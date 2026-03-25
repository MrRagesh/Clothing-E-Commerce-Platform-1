require('dotenv').config({ path: __dirname + '/../.env' });
const mongoose = require('mongoose');
const Product = require('../models/Product');

const seedProducts = [
  {
    name: 'Classic White T-Shirt',
    description: 'A premium cotton classic white t-shirt, perfect for everyday wear.',
    price: 999,
    discountPrice: 799,
    category: 'men',  
    brand: 'ThreadCraft',
    images: [{ url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400', public_id: 'sample1' }],
    sizes: [{ size: 'M', stock: 10 }, { size: 'L', stock: 15 }],
    isFeatured: true,
    isTrending: true,
  },
  {
    name: 'Elegant Summer Dress',
    description: 'A beautiful floral summer dress, light and breathable.',
    price: 2499,
    discountPrice: 1999,
    category: 'women',
    brand: 'ThreadCraft',
    images: [{ url: 'https://images.unsplash.com/photo-1515347619252-5a415951d6db?w=400', public_id: 'sample2' }],
    sizes: [{ size: 'S', stock: 5 }, { size: 'M', stock: 10 }],
    isFeatured: true,
    isTrending: false,
  },
  {
    name: 'Kids Denim Jacket',
    description: 'Stylish denim jacket for kids.',
    price: 1499,
    discountPrice: 0,
    category: 'kids',
    brand: 'DenimCo',
    images: [{ url: 'https://images.unsplash.com/photo-1519238263530-99abad67b8ee?w=400', public_id: 'sample3' }],
    sizes: [{ size: 'S', stock: 8 }],
    isFeatured: false,
    isTrending: true,
  },
  {
    name: 'Leather Crossbody Bag',
    description: 'A chic and functional leather crossbody bag.',
    price: 3500,
    discountPrice: 2999,
    category: 'accessories',
    brand: 'LeatherCraft',
    images: [{ url: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=400', public_id: 'sample4' }],
    sizes: [{ size: 'M', stock: 20 }],
    isFeatured: true,
    isTrending: true,
  },
  {
    name: 'Running Sneakers',
    description: 'High-performance running sneakers for everyday training.',
    price: 4999,
    discountPrice: 3999,
    category: 'footwear',
    brand: 'SportStep',
    images: [{ url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400', public_id: 'sample5' }],
    sizes: [{ size: 'M', stock: 12 }, { size: 'L', stock: 12 }],
    isFeatured: false,
    isTrending: true,
  }
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB Connected for Seeding');

    // Optional: clear products before seeding to prevent duplicates
    await Product.deleteMany({});
    console.log('Old products cleared');

    for (let productData of seedProducts) {
      const product = new Product(productData);
      await product.save();
    }
    
    console.log('Dummy products seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedDB();
