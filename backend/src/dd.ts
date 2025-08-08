import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Tenant from '../src/models/Tenant.model'

dotenv.config();

const runFix = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI!);
    const db = mongoose.connection.db;
    const collection = db.collection('inventories');

    console.log('Connected to MongoDB');

     // Remove subdomain field from all tenants
    const result = await Tenant.updateMany({}, { $unset: { subdomain: '' } });
    console.log(`Updated ${result} tenants to remove subdomain field`);

    // Drop subdomain index (if exists)
    await Tenant.collection.dropIndex('subdomain_1').catch((err:any) => {
      if (err.codeName === 'IndexNotFound') {
        console.log('No subdomain index found, skipping drop');
      } else {
        throw err;
      }
    });
    console.log('Dropped subdomain index (if existed)');

    // Verify tenants
    const tenants = await Tenant.find({});
    console.log('Tenants after migration:', tenants);

    // Disconnect
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  } catch (error) {
    console.error('Migration error:', error);
    process.exit(1);
  }
};

runFix();