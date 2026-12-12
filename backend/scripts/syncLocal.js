import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { syncLocalCatalog } from '../utils/syncCatalogSnapshot.js';

async function run() {
  try {
    await connectDB();
    const snapshot = await syncLocalCatalog();
    console.log(
      `Synced ${snapshot?.categories?.length || 0} categories and ${
        snapshot?.products?.length || 0
      } products to public/images/catalog & src/data/catalogSnapshot.json`
    );
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Local sync failed:', err.message);
    process.exit(1);
  }
}

run();
