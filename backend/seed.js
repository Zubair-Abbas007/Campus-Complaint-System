require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Category = require('./models/Category');

const CATEGORIES = ['Classroom', 'Laboratory', 'Furniture', 'Electricity', 'Internet'];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Create admin (idempotent: skip if already exists)
    const existing = await User.findOne({ email: 'admin@campus.com' });
    if (existing) {
      console.log('Admin already exists — skipping admin creation.');
    } else {
      await User.create({
        name: 'Admin',
        email: 'admin@campus.com',
        password: 'Admin@123',
        role: 'admin',
      });
      console.log('Admin created: admin@campus.com / Admin@123');
    }

    // Create categories (idempotent: insertMany with ordered:false ignores duplicates)
    let created = 0;
    for (const name of CATEGORIES) {
      const exists = await Category.findOne({ name });
      if (!exists) {
        await Category.create({ name });
        created++;
      }
    }
    console.log(`Categories: ${created} new created, ${CATEGORIES.length - created} already existed.`);

    console.log('Seed complete.');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
};

seed();
