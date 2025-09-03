// import mongoose from 'mongoose';
// import dotenv from 'dotenv';
// import Tenant from '../src/models/Tenant.model';

// dotenv.config();

// const runFix = async () => {
//   try {
//     // Connect to MongoDB
//     await mongoose.connect(process.env.MONGO_URI!, {
//       useNewUrlParser: true,
//       useUnifiedTopology: true,
//     });
//     console.log('Connected to MongoDB');

//     // Drop subdomain index (if exists)
//     await Tenant.collection.dropIndex('subdomain_1').catch((err: any) => {
//       if (err.codeName === 'IndexNotFound') {
//         console.log('No subdomain index found, skipping drop');
//       } else {
//         throw err;
//       }
//     });
//     console.log('Dropped subdomain index (if existed)');

//     // Remove subdomain field from all tenants
//     const updateResult = await Tenant.updateMany({}, { $unset: { subdomain: '' } }, { strict: false });
//     console.log(`Updated ${updateResult.modifiedCount} of ${updateResult.matchedCount} tenants to remove subdomain field`);

//     // Fix invalid modules field for tenant ID 687e1c833cd32e1688fb2100
//     const invalidTenant = await Tenant.findById('687e1c833cd32e1688fb2100');
//     if (invalidTenant && typeof invalidTenant.modules[0] === 'string' && invalidTenant.modules[0].startsWith('[')) {
//       const fixedModules = [
//         'inventory',
//         'sales',
//         'leads',
//         'customers',
//         'quotations',
//         'sales-orders',
//         'amcs',
//         'tasks',
//         'expenses',
//         'employee',
//       ];
//       await Tenant.updateOne(
//         { _id: '687e1c833cd32e1688fb2100' },
//         { $set: { modules: fixedModules } },
//         { strict: false }
//       );
//       console.log('Fixed modules field for tenant ID 687e1c833cd32e1688fb2100');
//     } else {
//       console.log('No invalid modules field found for tenant ID 687e1c833cd32e1688fb2100');
//     }

//     // Verify tenants
//     const tenants = await Tenant.find({}).lean();
//     console.log('Tenants after migration:', JSON.stringify(tenants, null, 2));

//     // Disconnect
//     await mongoose.disconnect();
//     console.log('Disconnected from MongoDB');
//   } catch (error) {
//     console.error('Migration error:', error);
//     process.exit(1);
//   }
// };

// runFix();


// import mongoose from 'mongoose';
// import dotenv from 'dotenv';
// import Tenant from '../src/models/Tenant.model';
// import Quotation from '../src/models/Quotation.model';

// dotenv.config();

// const runFix = async () => {
//   try {
//     await mongoose.connect(process.env.MONGO_URI!, {
//       useNewUrlParser: true,
//       useUnifiedTopology: true,
//     });
//     console.log('Connected to MongoDB');

//     await Quotation.updateMany({}, { $set: { assignee: null } });
//     console.log('Migration complete');

//     await mongoose.disconnect();
//     console.log('Disconnected from MongoDB');
//   } catch (error) {
//     console.error('Migration error:', error);
//     process.exit(1);
//   }
// };

// runFix();


import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Tenant from '../src/models/Tenant.model';
import Quotation from '../src/models/Quotation.model';
import SalesOrder from '../src/models/SalesOrder.model'; // Assuming you have this model for SalesOrder
import CustomerModel from '../src/models/Customer.model';
import LeadModel from '../src/models/Lead.model';
import JobsModel from '../src/models/Jobs.model'
import TaskModel from '../src/models/Task.model';
dotenv.config();

const runFix = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI!, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('Connected to MongoDB');

    // Deleting all entries from the 'quotations' collection
    // await Quotation.deleteMany({});
    // console.log('All entries from the Quotations collection deleted');

    //  await LeadModel.deleteMany({});
    // console.log('All entries from the Leads collection deleted');

    //  await CustomerModel.deleteMany({});

    await TaskModel.deleteMany({});
    console.log('All entries from the TaskModel collection deleted');

    // Deleting all entries from the 'salesorder' collection
    // await SalesOrder.deleteMany({});
    // console.log('All entries from the SalesOrder collection deleted');

    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  } catch (error) {
    console.error('Migration error:', error);
    process.exit(1);
  }
};

runFix();
