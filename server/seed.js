const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const Product = require('./models/Product');

dotenv.config({ path: './server/.env' });

connectDB();

const seedProducts = async () => {
  try {
    await Product.deleteMany();

    const productsData = [
      {
        name: 'Classic T-Shirt',
        description: 'A classic t-shirt for everyday wear.',
        price: 25,
        category: 'men',
        sizes: [
          { size: 'S', stock: 10 },
          { size: 'M', stock: 15 },
          { size: 'L', stock: 20 },
        ],
        images: [{ url: 'https://via.placeholder.com/500x500.png?text=Classic+T-Shirt' }],
      },
      {
        name: 'Skinny Jeans',
        description: 'A pair of stylish skinny jeans.',
        price: 60,
        category: 'women',
        sizes: [
          { size: 'S', stock: 10 },
          { size: 'M', stock: 15 },
          { size: 'L', stock: 20 },
        ],
        images: [{ url: 'https://via.placeholder.com/500x500.png?text=Skinny+Jeans' }],
      },
    ];

    for (const productData of productsData) {
      const product = new Product(productData);
      await product.save();
    }

    console.log('Data Imported!');
    process.exit();
  } catch (error) {
    console.error(`${error}`);
    process.exit(1);
  }
};

seedProducts();
