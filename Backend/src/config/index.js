const dotEnv = require("dotenv");
const {
  FIELD_STATUS,
  OVERALL_STATUS,
  MANDATORY_VERIFICATION_FIELDS,
  CONDITIONAL_VERIFICATION_FIELDS,
} = require("./verificationFields");

// Unconditionally load .env for local development; in Docker, process.env variables take precedence.
dotEnv.config();

module.exports = {
  PORT: process.env.PORT,
  NODE_ENV: process.env.NODE_ENV,
  DB_URL: process.env.MONGODB_URI,
  APP_SECRET: process.env.TOKEN_SECRET,
  CONNECTION_STRING: process.env.CONNECTION_STRING,
  CONTAINER_NAME: process.env.CONTAINER_NAME,
  SAS_TOKEN: process.env.SAS_TOKEN,
  ACCOUNT_KEY: process.env.ACCOUNT_KEY,
  SERVER_KEY: process.env.SERVER_KEY,
  CORS_ORIGIN: process.env.CORS_ORIGIN,
  FIELD_STATUS,
  OVERALL_STATUS,
  MANDATORY_VERIFICATION_FIELDS,
  CONDITIONAL_VERIFICATION_FIELDS,
  RESOURCES_DATA: {
    roles: 'Roles',
    user: 'Users',
    clients: 'Clients',
    dataCollector: 'Data Collectors',
    warehouseManager: 'Warehouse Manager',
    farmerDetails: 'Farmers',
    projects: 'Projects',
    seasonDetails: 'Seasons',
    plotDetails: 'Plots',
    intervention: 'Interventions',
    state: 'States',
    district: 'Districts',
    block: 'Blocks',
    village: 'Villages',
    cropType: 'Crop Types',
    crops: 'Crops',
    soilInformation: 'Soil Information',
    categories: 'Categories',
    dropdowns: 'Dropdowns',
    operationDates: 'Operation Dates',
    seedVarity: 'Seed Varity',
    pratice: 'Pratice',
    notification: 'Notifications',
  },
  PRODUCT_RESOURCES_DATA: {
    productCategory: 'Product Category',
    productSubCategory: 'Product Sub Category',
    productBrand : 'Product Brand',
    product : 'Product',
    productVariant : 'Product Variant',
    regionalPrice : 'Regional Price',
    warehouse : 'Warehouse',
    productInventory : 'Product Inventory',
    stockReceipt : 'Stock Receipt',
    stockReceiptItem : 'Stock Receipt Item',
    productBatch : 'Product Batch',
    customer : 'Customer',
    cart : 'Cart',
  cartItem : 'Cart Item',
  salesOrder : 'Sales Order',
  salesOrderItem : 'Sales Order Item',
  },
  POP_RESOURCES_DATA: {
    farmOperations: 'Farm Operations',
    seedDetails: 'Seed Details',
    transplanting: 'Transplanting',
    sowing: 'Sowing',
    irrigation: 'Irrigation',
    waterManagement: 'Water Management',
    fertilizerApplications: 'Fertilizer Applications',
    weeding: 'Weeding',
    pesticides: 'Pescticides',
    fertilizerDetailsBaseline: 'Fertilizer Details Baseline',
    organicAmendmentsBaseline: 'Organic Amendments Baseline',
    harvestBaseline: 'Harvest Baseline',
    postHarvestBaseline: 'Post Harvest Baseline',
    irrigationBaseline: 'Irrigation Baseline',
    landPreparationBaseline: 'Land Preparation Baseline',
    soilAmendmentsBaseline: 'Soil Amendments Baseline',
    fossilFuelsBaseline: 'Fossil Fuels Baseline',
    cropProtection: 'crop Protection',
    cropAttributes: 'Crop Attributes',
    harvesting: 'Harvesting',
    threshing: 'Threshing',
    organicInputs: 'Organic Inputs',
    fossilFuels: 'Fossil Fuels',
    cleanRiseApplications: 'Clean Rise Applications',
    postHarvest: 'Post Harvest',
    nitrogenFertilizers: 'Nitrogen Fertilizers',
    drying: 'Drying',
    storage: 'Storage',
    amendments: 'Amendments',
    irrigationFieldObservation: 'Irrigation Field Observations',
  },
  DEFAULT_ROLES: [
    {
      name: 'SuperAdmin',
      description: 'He is the super admin for the MRV Project.',
      userPermissions: [
        'SuperAdmin'
      ],
      defaultPages: [
        'all pages'
      ],
      status: true,
      addedByName: 'Admin',
    },
    {
      name: 'WarehouseManager',
      description: 'He is the warehouse manager for the MRV Project.',
      userPermissions: [
        'WarehouseManager'
      ],
      defaultPages: [
        'all pages'
      ],
      status: true,
      addedByName: 'Admin',
    },
    {
      name: 'DataCollector',
      description: 'He is the data collector for the MRV Project.',
      userPermissions: [
        'DataCollector'
      ],
      defaultPages: [
        'all pages'
      ],
      status: true,
      addedByName: 'Admin',
    },
    {
      name: 'Client',
      description: 'He is the super admin for the MRV Project.',
      userPermissions: [
        'Client'
      ],
      defaultPages: [
        'all pages'
      ],
      status: true,
      addedByName: 'Admin',
    }
  ],
  // Added VerificationOfficer role configuration (seeded separately if needed)
  DEFAULT_VERIFICATION_OFFICER: {
    name: 'VerificationOfficer',
    description: 'Verification officer for reviewing and verifying farmer, plot and POP data.',
    userPermissions: [
      'VerificationOfficer'
    ],
    defaultPages: [
      'verification'
    ],
    status: true,
    addedByName: 'Admin',
  },
  DEFAULT_ADMIN: {
    fullName: 'AAdmin_Mrv',
    email: 'adminmrv@gmail.com',
    phone: '919666380289',
    roleName: 'SuperAdmin',
    status: true,
    addedByName: 'Admin',
  },
  DEFAULT_DC: {
    fullName: 'DataCollector_Mrv',
    email: 'datacollectormrv@gmail.com',
    phone: '919381267625',
    roleName: 'DataCollector',
    status: true,
    addedByName: 'Admin',
  },

};
