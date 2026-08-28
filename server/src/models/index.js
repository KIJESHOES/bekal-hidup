const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const commonOptions = {
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
};

const User = sequelize.define(
  'User',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    name: { type: DataTypes.STRING(120), allowNull: false },
    email: { type: DataTypes.STRING(190), allowNull: false, unique: true },
    phone: { type: DataTypes.STRING(40), allowNull: true },
    password_hash: { type: DataTypes.STRING(255), allowNull: true },
    google_id: { type: DataTypes.STRING(190), allowNull: true, unique: true },
    avatar_url: { type: DataTypes.TEXT, allowNull: true },
    gender: { type: DataTypes.ENUM('male', 'female'), allowNull: true },
    birth_date: { type: DataTypes.DATEONLY, allowNull: true },
    marital_status: { type: DataTypes.ENUM('single', 'married', 'divorced', 'widowed'), allowNull: true },
    identity_number: { type: DataTypes.STRING(80), allowNull: true },
    address: { type: DataTypes.TEXT, allowNull: true },
    city: { type: DataTypes.STRING(120), allowNull: true },
    postal_code: { type: DataTypes.STRING(12), allowNull: true },
    consent_marketing: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    profile_completed_at: { type: DataTypes.DATE, allowNull: true },
    role: {
      type: DataTypes.ENUM('customer', 'admin'),
      allowNull: false,
      defaultValue: 'customer',
      validate: { isIn: [['customer', 'admin']] },
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive'),
      allowNull: false,
      defaultValue: 'active',
      validate: { isIn: [['active', 'inactive']] },
    },
  },
  { ...commonOptions, tableName: 'users' }
);

const Beneficiary = sequelize.define(
  'Beneficiary',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    user_id: { type: DataTypes.UUID, allowNull: false },
    name: { type: DataTypes.STRING(120), allowNull: false },
    gender: { type: DataTypes.ENUM('male', 'female'), allowNull: false },
    birth_date: { type: DataTypes.DATEONLY, allowNull: false },
    relationship: { type: DataTypes.STRING(80), allowNull: false },
  },
  { ...commonOptions, tableName: 'beneficiaries' }
);

const Policy = sequelize.define(
  'Policy',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    policy_number: { type: DataTypes.STRING(80), allowNull: true, unique: true },
    user_id: { type: DataTypes.UUID, allowNull: false },
    product_slug: { type: DataTypes.STRING(60), allowNull: false },
    product_name: { type: DataTypes.STRING(160), allowNull: false },
    plan_code: { type: DataTypes.STRING(60), allowNull: true },
    plan_name: { type: DataTypes.STRING(100), allowNull: true },
    price_paid: { type: DataTypes.STRING(80), allowNull: false },
    destination: { type: DataTypes.STRING(160), allowNull: true },
    start_date: { type: DataTypes.DATEONLY, allowNull: true },
    end_date: { type: DataTypes.DATEONLY, allowNull: true },
    status: {
      type: DataTypes.ENUM('pending', 'active', 'expired', 'cancelled'),
      allowNull: false,
      defaultValue: 'pending',
    },
  },
  { ...commonOptions, tableName: 'policies' }
);

const Claim = sequelize.define(
  'Claim',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    user_id: { type: DataTypes.UUID, allowNull: true },
    policy_id: { type: DataTypes.UUID, allowNull: true },
    policy_number: { type: DataTypes.STRING(80), allowNull: false },
    full_name: { type: DataTypes.STRING(120), allowNull: false },
    email: { type: DataTypes.STRING(190), allowNull: false },
    phone: { type: DataTypes.STRING(40), allowNull: false },
    claim_type: { type: DataTypes.STRING(120), allowNull: false },
    incident_date: { type: DataTypes.DATEONLY, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: false },
    status: {
      type: DataTypes.ENUM('baru', 'diverifikasi', 'diproses', 'disetujui', 'ditolak', 'selesai'),
      allowNull: false,
      defaultValue: 'baru',
    },
    assigned_to: { type: DataTypes.UUID, allowNull: true },
  },
  { ...commonOptions, tableName: 'claims' }
);

const Contact = sequelize.define(
  'Contact',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    user_id: { type: DataTypes.UUID, allowNull: true },
    name: { type: DataTypes.STRING(120), allowNull: false },
    email: { type: DataTypes.STRING(190), allowNull: false },
    subject: { type: DataTypes.STRING(180), allowNull: false },
    message: { type: DataTypes.TEXT, allowNull: false },
    status: {
      type: DataTypes.ENUM('baru', 'ditindaklanjuti', 'selesai'),
      allowNull: false,
      defaultValue: 'baru',
    },
    assigned_to: { type: DataTypes.UUID, allowNull: true },
  },
  { ...commonOptions, tableName: 'contacts' }
);

const PremiQuote = sequelize.define(
  'PremiQuote',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    user_id: { type: DataTypes.UUID, allowNull: true },
    destination: { type: DataTypes.STRING(160), allowNull: false },
    depart_date: { type: DataTypes.DATEONLY, allowNull: true },
    return_date: { type: DataTypes.DATEONLY, allowNull: true },
    participants: { type: DataTypes.STRING(80), allowNull: true },
  },
  { ...commonOptions, tableName: 'premi_quotes' }
);

const PaymentOrder = sequelize.define(
  'PaymentOrder',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    order_id: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    user_id: { type: DataTypes.UUID, allowNull: false },
    policy_id: { type: DataTypes.UUID, allowNull: true },
    product_slug: { type: DataTypes.STRING(60), allowNull: false },
    product_name: { type: DataTypes.STRING(160), allowNull: false },
    plan_code: { type: DataTypes.STRING(60), allowNull: true },
    plan_name: { type: DataTypes.STRING(100), allowNull: true },
    amount: { type: DataTypes.INTEGER, allowNull: false },
    coverage_start_date: { type: DataTypes.DATEONLY, allowNull: true },
    destination: { type: DataTypes.STRING(160), allowNull: true },
    depart_date: { type: DataTypes.DATEONLY, allowNull: true },
    return_date: { type: DataTypes.DATEONLY, allowNull: true },
    participants: { type: DataTypes.STRING(80), allowNull: true },
    insured_name: { type: DataTypes.STRING(120), allowNull: false },
    insured_email: { type: DataTypes.STRING(190), allowNull: false },
    insured_phone: { type: DataTypes.STRING(40), allowNull: false },
    health_statement_accepted: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    terms_accepted: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    agreement_version: { type: DataTypes.STRING(40), allowNull: true },
    agreement_accepted_at: { type: DataTypes.DATE, allowNull: true },
    application_snapshot: { type: DataTypes.JSON, allowNull: true },
    status: {
      type: DataTypes.ENUM('pending', 'paid', 'failed', 'expired', 'cancelled', 'challenge'),
      allowNull: false,
      defaultValue: 'pending',
    },
    payment_type: { type: DataTypes.STRING(80), allowNull: true },
    transaction_status: { type: DataTypes.STRING(80), allowNull: true },
    transaction_id: { type: DataTypes.STRING(120), allowNull: true },
    fraud_status: { type: DataTypes.STRING(80), allowNull: true },
    snap_token: { type: DataTypes.TEXT, allowNull: true },
    snap_redirect_url: { type: DataTypes.TEXT, allowNull: true },
    paid_at: { type: DataTypes.DATE, allowNull: true },
  },
  { ...commonOptions, tableName: 'payment_orders' }
);

const Activity = sequelize.define(
  'Activity',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    entity_type: {
      type: DataTypes.ENUM('claim', 'contact', 'policy', 'user'),
      allowNull: false,
    },
    entity_id: { type: DataTypes.UUID, allowNull: false },
    note: { type: DataTypes.TEXT, allowNull: false },
    created_by: { type: DataTypes.UUID, allowNull: true },
  },
  { timestamps: true, createdAt: 'created_at', updatedAt: false, tableName: 'activities' }
);

User.hasMany(Beneficiary, { foreignKey: 'user_id', as: 'beneficiaries', onDelete: 'CASCADE' });
Beneficiary.belongsTo(User, { foreignKey: 'user_id', as: 'customer' });

User.hasMany(Policy, { foreignKey: 'user_id', as: 'policies', onDelete: 'CASCADE' });
Policy.belongsTo(User, { foreignKey: 'user_id', as: 'customer' });

User.hasMany(Claim, { foreignKey: 'user_id', as: 'claims', onDelete: 'SET NULL' });
Claim.belongsTo(User, { foreignKey: 'user_id', as: 'customer' });
Policy.hasMany(Claim, { foreignKey: 'policy_id', as: 'claims', onDelete: 'SET NULL' });
Claim.belongsTo(Policy, { foreignKey: 'policy_id', as: 'policy' });
Claim.belongsTo(User, { foreignKey: 'assigned_to', as: 'assignedAdmin' });

User.hasMany(Contact, { foreignKey: 'user_id', as: 'contacts', onDelete: 'SET NULL' });
Contact.belongsTo(User, { foreignKey: 'user_id', as: 'customer' });
Contact.belongsTo(User, { foreignKey: 'assigned_to', as: 'assignedAdmin' });

User.hasMany(PremiQuote, { foreignKey: 'user_id', as: 'quotes', onDelete: 'SET NULL' });
PremiQuote.belongsTo(User, { foreignKey: 'user_id', as: 'customer' });

User.hasMany(PaymentOrder, { foreignKey: 'user_id', as: 'paymentOrders', onDelete: 'CASCADE' });
PaymentOrder.belongsTo(User, { foreignKey: 'user_id', as: 'customer' });
PaymentOrder.belongsTo(Policy, { foreignKey: 'policy_id', as: 'policy' });

Activity.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });

module.exports = {
  sequelize,
  User,
  Beneficiary,
  Policy,
  Claim,
  Contact,
  PremiQuote,
  PaymentOrder,
  Activity,
};
