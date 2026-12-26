import bcrypt from 'bcryptjs';
import 'dotenv/config';
import mongoose from 'mongoose';
import { creators as seedCreators } from '../src/data/sahanData.js';
import { Creator } from './models/Creator.js';
import { User } from './models/User.js';

async function runSeed() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    console.error('Missing MONGO_URI in .env');
    process.exit(1);
  }

  await mongoose.connect(mongoUri);
  console.log('Connected to MongoDB Atlas for seeding...');

  for (const item of seedCreators) {
    await Creator.findOneAndUpdate(
      { id: item.id },
      { $set: { ...item, verified: true } },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    );
  }
  console.log(`Seeded ${seedCreators.length} creators into MongoDB.`);

  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@sahan.so').toLowerCase().trim();
  const adminPassword = process.env.ADMIN_PASSWORD || '';

  if (!adminPassword) {
    console.warn('ADMIN_PASSWORD is not set; skipping admin account creation. Use the first-run setup screen or set ADMIN_PASSWORD in environment.');
  } else {
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      const passwordHash = await bcrypt.hash(adminPassword, 10);
      await User.create({
        name: 'Sahan Admin',
        email: adminEmail,
        passwordHash,
        role: 'admin'
      });
      console.log(`Created admin user: ${adminEmail}`);
    } else {
      console.log(`Admin user already exists: ${adminEmail}`);
    }
  }

  await mongoose.disconnect();
  console.log('Seeding complete.');
}

runSeed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
