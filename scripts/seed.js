/* Seed script — initializes default CMS structure, work pillars, categories, and optional admin account.
 * Strictly avoids inserting fake rescue statistics, fabricated testimonials, or fake rescue stories.
 * Usage: npm run seed
 */
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Load .env.local or .env without extra dependency
for (const envFile of ['.env.local', '.env']) {
  const envPath = path.join(process.cwd(), envFile);
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      const val = trimmed.slice(eqIdx + 1).trim();
      if (!process.env[key]) process.env[key] = val;
    }
  }
}

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pavitra_jeev_karunamaya';
const ADMIN_NAME = process.env.ADMIN_NAME || 'Foundation Administrator';
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'admin@pavitrajeev.org').toLowerCase().trim();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';

async function main() {
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB:', MONGODB_URI.replace(/\/\/.*@/, '//***@'));

  const db = mongoose.connection.db;

  // Ensure singleton site content
  const existingContent = await db.collection('sitecontents').findOne({ singletonKey: 'main' });
  if (!existingContent) {
    await db.collection('sitecontents').insertOne({
      singletonKey: 'main',
      organizationName: 'Pavitra Jeev Karunamaya Foundation',
      tagline: 'Compassion in Action for Every Stray Life',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    console.log('Initialized SiteContent singleton (will auto-fill schema defaults on first app load).');
  } else {
    console.log('SiteContent already exists.');
  }

  // Ensure default gallery categories
  const defaultCategories = [
    { name: 'Rescue Operations', slug: 'rescue-operations', description: 'Field rescue missions and emergency care moments.', mediaTypeScope: 'all', order: 1, isActive: true },
    { name: 'Medical Treatments', slug: 'medical-treatments', description: 'Veterinary checkups, surgeries, and recovery care.', mediaTypeScope: 'all', order: 2, isActive: true },
    { name: 'Feeding Drives', slug: 'feeding-drives', description: 'Daily nutrition and clean water drives for street dogs.', mediaTypeScope: 'all', order: 3, isActive: true },
    { name: 'Recovered Animals', slug: 'recovered-animals', description: 'Healthy, joyful dogs thriving after treatment.', mediaTypeScope: 'all', order: 4, isActive: true },
    { name: 'Volunteers', slug: 'volunteers', description: 'The compassionate community powering every rescue.', mediaTypeScope: 'all', order: 5, isActive: true },
    { name: 'Events & Campaigns', slug: 'events-campaigns', description: 'Awareness camps, vaccination drives, and outreach.', mediaTypeScope: 'all', order: 6, isActive: true },
  ];

  for (const cat of defaultCategories) {
    await db.collection('gallerycategories').updateOne(
      { slug: cat.slug },
      { $setOnInsert: { ...cat, coverImageUrl: '', createdAt: new Date(), updatedAt: new Date() } },
      { upsert: true }
    );
  }
  console.log('Ensured default GalleryCategory entries.');

  // Ensure AdminUser if ADMIN_PASSWORD provided
  const existingAdmin = await db.collection('adminusers').findOne({ email: ADMIN_EMAIL });
  if (!existingAdmin && ADMIN_PASSWORD) {
    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
    await db.collection('adminusers').insertOne({
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      passwordHash,
      role: 'super_admin',
      isActive: true,
      lastLoginAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    console.log(`Created super_admin account: ${ADMIN_EMAIL}`);
  } else if (existingAdmin) {
    console.log(`Admin account already exists: ${ADMIN_EMAIL}`);
  } else {
    console.log('No ADMIN_PASSWORD provided in env. Complete first-time setup via /admin/login in the browser!');
  }

  await mongoose.disconnect();
  console.log('Seed completed cleanly.');
}

main().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
