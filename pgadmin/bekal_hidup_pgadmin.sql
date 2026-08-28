-- Bekal Hidup - PostgreSQL schema + demo seed for pgAdmin
-- Generated for the Sequelize/PostgreSQL version. DEMO DATA ONLY.
-- Jalankan file ini dari pgAdmin Query Tool setelah membuat database bekal_hidup.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

DROP TABLE IF EXISTS activities CASCADE;
DROP TABLE IF EXISTS payment_orders CASCADE;
DROP TABLE IF EXISTS premi_quotes CASCADE;
DROP TABLE IF EXISTS contacts CASCADE;
DROP TABLE IF EXISTS claims CASCADE;
DROP TABLE IF EXISTS policies CASCADE;
DROP TABLE IF EXISTS beneficiaries CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TYPE IF EXISTS enum_activities_entity_type CASCADE;
DROP TYPE IF EXISTS enum_payment_orders_status CASCADE;
DROP TYPE IF EXISTS enum_contacts_status CASCADE;
DROP TYPE IF EXISTS enum_claims_status CASCADE;
DROP TYPE IF EXISTS enum_policies_status CASCADE;
DROP TYPE IF EXISTS enum_beneficiaries_gender CASCADE;
DROP TYPE IF EXISTS enum_users_status CASCADE;
DROP TYPE IF EXISTS enum_users_role CASCADE;
DROP TYPE IF EXISTS enum_users_marital_status CASCADE;
DROP TYPE IF EXISTS enum_users_gender CASCADE;

CREATE TYPE enum_users_gender AS ENUM ('male','female');
CREATE TYPE enum_users_marital_status AS ENUM ('single','married','divorced','widowed');
CREATE TYPE enum_users_role AS ENUM ('customer','admin');
CREATE TYPE enum_users_status AS ENUM ('active','inactive');
CREATE TYPE enum_beneficiaries_gender AS ENUM ('male','female');
CREATE TYPE enum_policies_status AS ENUM ('pending','active','expired','cancelled');
CREATE TYPE enum_claims_status AS ENUM ('baru','diverifikasi','diproses','disetujui','ditolak','selesai');
CREATE TYPE enum_contacts_status AS ENUM ('baru','ditindaklanjuti','selesai');
CREATE TYPE enum_payment_orders_status AS ENUM ('pending','paid','failed','expired','cancelled','challenge');
CREATE TYPE enum_activities_entity_type AS ENUM ('claim','contact','policy','user');

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  phone VARCHAR(40),
  password_hash VARCHAR(255),
  google_id VARCHAR(190) UNIQUE,
  avatar_url TEXT,
  gender enum_users_gender,
  birth_date DATE,
  marital_status enum_users_marital_status,
  identity_number VARCHAR(80),
  address TEXT,
  city VARCHAR(120),
  postal_code VARCHAR(12),
  consent_marketing BOOLEAN NOT NULL DEFAULT FALSE,
  profile_completed_at TIMESTAMPTZ,
  role enum_users_role NOT NULL DEFAULT 'customer',
  status enum_users_status NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE beneficiaries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(120) NOT NULL,
  gender enum_beneficiaries_gender NOT NULL,
  birth_date DATE NOT NULL,
  relationship VARCHAR(80) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE policies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  policy_number VARCHAR(80) UNIQUE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_slug VARCHAR(60) NOT NULL,
  product_name VARCHAR(160) NOT NULL,
  plan_code VARCHAR(60),
  plan_name VARCHAR(100),
  price_paid VARCHAR(80) NOT NULL,
  destination VARCHAR(160),
  start_date DATE,
  end_date DATE,
  status enum_policies_status NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE claims (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  policy_id UUID REFERENCES policies(id) ON DELETE SET NULL,
  policy_number VARCHAR(80) NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL,
  phone VARCHAR(40) NOT NULL,
  claim_type VARCHAR(120) NOT NULL,
  incident_date DATE NOT NULL,
  description TEXT NOT NULL,
  status enum_claims_status NOT NULL DEFAULT 'baru',
  assigned_to UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL,
  subject VARCHAR(180) NOT NULL,
  message TEXT NOT NULL,
  status enum_contacts_status NOT NULL DEFAULT 'baru',
  assigned_to UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE premi_quotes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  destination VARCHAR(160) NOT NULL,
  depart_date DATE,
  return_date DATE,
  participants VARCHAR(80),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE payment_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id VARCHAR(100) NOT NULL UNIQUE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  policy_id UUID REFERENCES policies(id) ON DELETE SET NULL,
  product_slug VARCHAR(60) NOT NULL,
  product_name VARCHAR(160) NOT NULL,
  plan_code VARCHAR(60),
  plan_name VARCHAR(100),
  amount INTEGER NOT NULL,
  coverage_start_date DATE,
  destination VARCHAR(160),
  depart_date DATE,
  return_date DATE,
  participants VARCHAR(80),
  insured_name VARCHAR(120) NOT NULL,
  insured_email VARCHAR(190) NOT NULL,
  insured_phone VARCHAR(40) NOT NULL,
  health_statement_accepted BOOLEAN NOT NULL DEFAULT FALSE,
  terms_accepted BOOLEAN NOT NULL DEFAULT FALSE,
  agreement_version VARCHAR(40),
  agreement_accepted_at TIMESTAMPTZ,
  application_snapshot JSON,
  status enum_payment_orders_status NOT NULL DEFAULT 'pending',
  payment_type VARCHAR(80),
  transaction_status VARCHAR(80),
  transaction_id VARCHAR(120),
  fraud_status VARCHAR(80),
  snap_token TEXT,
  snap_redirect_url TEXT,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type enum_activities_entity_type NOT NULL,
  entity_id UUID NOT NULL,
  note TEXT NOT NULL,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_policies_user_id ON policies(user_id);
CREATE INDEX idx_claims_user_id ON claims(user_id);
CREATE INDEX idx_claims_policy_id ON claims(policy_id);
CREATE INDEX idx_payment_orders_user_id ON payment_orders(user_id);
CREATE INDEX idx_payment_orders_status ON payment_orders(status);
CREATE INDEX idx_contacts_status ON contacts(status);

INSERT INTO users (id, name, email, phone, password_hash, google_id, avatar_url, gender, birth_date, marital_status, identity_number, address, city, postal_code, consent_marketing, profile_completed_at, role, status, created_at, updated_at) VALUES
  ('93989cee-cb4b-5a63-b89b-a37cba01c772', 'Administrator Bekal Hidup', 'admin@bekalhidup.co.id', NULL, '$2a$10$FzYJuz.z.4/cl.JcAmneQ.C5lHFzn0rbn5kq94vgd8WTmCpDUwp/y', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, FALSE, NULL, 'admin', 'active', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('0e7a535f-0698-5033-a5cf-aa1db46219e3', 'Sari Dewi', 'sari.dewi@example.com', '081234567801', '$2a$10$buj3jtgwD4Gh/ptc8NQ7M.iymXZhuG4989knfqSdeDFlPUxsxcjfq', NULL, NULL, 'female', '1988-01-05', 'married', '327301900000', 'Jl. Contoh Nasabah No. 1', 'Jakarta', '12940', TRUE, '2026-08-28T07:41:00+00:00', 'customer', 'active', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('27d0ede2-b2eb-5a55-90c4-fd47a01167cb', 'Budi Santoso', 'budi.santoso@example.com', '081234567802', '$2a$10$buj3jtgwD4Gh/ptc8NQ7M.iymXZhuG4989knfqSdeDFlPUxsxcjfq', NULL, NULL, 'male', '1989-02-06', 'single', '327301900001', 'Jl. Contoh Nasabah No. 2', 'Bogor', '16128', FALSE, '2026-08-28T07:41:00+00:00', 'customer', 'active', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('50280baa-ec35-5d94-b01d-97fe3894f479', 'Mega Putri', 'mega.putri@example.com', '081234567803', '$2a$10$buj3jtgwD4Gh/ptc8NQ7M.iymXZhuG4989knfqSdeDFlPUxsxcjfq', NULL, NULL, 'female', '1990-03-07', 'single', '327301900002', 'Jl. Contoh Nasabah No. 3', 'Jakarta', '12940', TRUE, '2026-08-28T07:41:00+00:00', 'customer', 'active', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('0f7e1994-39d7-5629-b423-dd98ea1eb8f6', 'Andi Pratama', 'andi.pratama@example.com', '081234567804', '$2a$10$buj3jtgwD4Gh/ptc8NQ7M.iymXZhuG4989knfqSdeDFlPUxsxcjfq', NULL, NULL, 'male', '1991-04-08', 'married', '327301900003', 'Jl. Contoh Nasabah No. 4', 'Bogor', '16128', FALSE, '2026-08-28T07:41:00+00:00', 'customer', 'active', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('311d186c-77bd-58d1-803d-a3baa5832f13', 'Nadia Rahma', 'nadia.rahma@example.com', '081234567805', '$2a$10$buj3jtgwD4Gh/ptc8NQ7M.iymXZhuG4989knfqSdeDFlPUxsxcjfq', NULL, NULL, 'female', '1992-05-09', 'single', '327301900004', 'Jl. Contoh Nasabah No. 5', 'Jakarta', '12940', TRUE, '2026-08-28T07:41:00+00:00', 'customer', 'active', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('60a755b5-84ff-5ebc-a6da-9a6572f09944', 'Dimas Saputra', 'dimas.saputra@example.com', '081234567806', '$2a$10$buj3jtgwD4Gh/ptc8NQ7M.iymXZhuG4989knfqSdeDFlPUxsxcjfq', NULL, NULL, 'male', '1993-06-10', 'single', '327301900005', 'Jl. Contoh Nasabah No. 6', 'Bogor', '16128', FALSE, '2026-08-28T07:41:00+00:00', 'customer', 'active', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('d46acdf7-49f5-5ebe-8efe-05c042126b5d', 'Putri Lestari', 'putri.lestari@example.com', '081234567807', '$2a$10$buj3jtgwD4Gh/ptc8NQ7M.iymXZhuG4989knfqSdeDFlPUxsxcjfq', NULL, NULL, 'female', '1994-07-11', 'married', '327301900006', 'Jl. Contoh Nasabah No. 7', 'Jakarta', '12940', TRUE, '2026-08-28T07:41:00+00:00', 'customer', 'active', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('b18d48ec-4de1-50cf-91a0-af72c3a8ead9', 'Raka Mahendra', 'raka.mahendra@example.com', '081234567808', '$2a$10$buj3jtgwD4Gh/ptc8NQ7M.iymXZhuG4989knfqSdeDFlPUxsxcjfq', NULL, NULL, 'male', '1995-08-12', 'single', '327301900007', 'Jl. Contoh Nasabah No. 8', 'Bogor', '16128', FALSE, '2026-08-28T07:41:00+00:00', 'customer', 'inactive', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('07aa6c51-3c43-5210-a64e-58cc831fd859', 'Citra Anggraini', 'citra.anggraini@example.com', '081234567809', '$2a$10$buj3jtgwD4Gh/ptc8NQ7M.iymXZhuG4989knfqSdeDFlPUxsxcjfq', NULL, NULL, 'female', '1988-09-13', 'single', '327301900008', 'Jl. Contoh Nasabah No. 9', 'Jakarta', '12940', TRUE, '2026-08-28T07:41:00+00:00', 'customer', 'active', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('b9497a2f-b7b0-59ee-b4c2-20b52401a922', 'Fajar Nugroho', 'fajar.nugroho@example.com', '081234567810', '$2a$10$buj3jtgwD4Gh/ptc8NQ7M.iymXZhuG4989knfqSdeDFlPUxsxcjfq', NULL, NULL, 'male', '1989-01-14', 'married', '327301900009', 'Jl. Contoh Nasabah No. 10', 'Bogor', '16128', FALSE, '2026-08-28T07:41:00+00:00', 'customer', 'active', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('3f9a0889-9fe6-5607-b1d3-105119a109b8', 'Ayu Wulandari', 'ayu.wulandari@example.com', '081234567811', '$2a$10$buj3jtgwD4Gh/ptc8NQ7M.iymXZhuG4989knfqSdeDFlPUxsxcjfq', NULL, NULL, 'female', '1990-02-15', 'single', '327301900010', 'Jl. Contoh Nasabah No. 11', 'Jakarta', '12940', TRUE, '2026-08-28T07:41:00+00:00', 'customer', 'active', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('2c520ea9-d080-5154-a5a8-366849a022af', 'Rizal Maulana', 'rizal.maulana@example.com', '081234567812', '$2a$10$buj3jtgwD4Gh/ptc8NQ7M.iymXZhuG4989knfqSdeDFlPUxsxcjfq', NULL, NULL, 'male', '1991-03-16', 'single', '327301900011', 'Jl. Contoh Nasabah No. 12', 'Bogor', '16128', FALSE, '2026-08-28T07:41:00+00:00', 'customer', 'inactive', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00');
INSERT INTO beneficiaries (id, user_id, name, gender, birth_date, relationship, created_at, updated_at) VALUES
  ('2b2a4bd8-7439-53d0-87a1-ffdaff37d98b', '0e7a535f-0698-5033-a5cf-aa1db46219e3', 'Ahli Waris Sari Dewi', 'male', '1990-06-15', 'Pasangan', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('2ee1fdb4-0e52-5252-b9d1-530cc16bd14b', '27d0ede2-b2eb-5a55-90c4-fd47a01167cb', 'Keluarga Budi Santoso', 'female', '1991-06-15', 'Saudara', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('22776fb6-ad99-54ac-b871-11db00ca931c', '50280baa-ec35-5d94-b01d-97fe3894f479', 'Ahli Waris Mega Putri', 'male', '1992-06-15', 'Saudara', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('2062ed5b-199e-52de-ab87-31fc949ffd4f', '0f7e1994-39d7-5629-b423-dd98ea1eb8f6', 'Keluarga Andi Pratama', 'female', '1993-06-15', 'Pasangan', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('09c4e7bd-43d9-5143-bd49-d8d1edbd6374', '311d186c-77bd-58d1-803d-a3baa5832f13', 'Ahli Waris Nadia Rahma', 'male', '1994-06-15', 'Saudara', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('b5adb17c-8123-57c6-a21a-86aad837b26b', '60a755b5-84ff-5ebc-a6da-9a6572f09944', 'Keluarga Dimas Saputra', 'female', '1995-06-15', 'Saudara', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('db9d52db-be87-5fdd-9299-408afe0bb759', 'd46acdf7-49f5-5ebe-8efe-05c042126b5d', 'Ahli Waris Putri Lestari', 'male', '1990-06-15', 'Pasangan', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('d94e24de-5007-5ec7-a8aa-55ed3560f29f', 'b18d48ec-4de1-50cf-91a0-af72c3a8ead9', 'Keluarga Raka Mahendra', 'female', '1991-06-15', 'Saudara', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('b35006c2-9dc4-5068-976f-28fe075bc4b7', '07aa6c51-3c43-5210-a64e-58cc831fd859', 'Ahli Waris Citra Anggraini', 'male', '1992-06-15', 'Saudara', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('732ef4bf-a477-5613-bab7-632787175ac4', 'b9497a2f-b7b0-59ee-b4c2-20b52401a922', 'Keluarga Fajar Nugroho', 'female', '1993-06-15', 'Pasangan', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('c23af335-33fd-5127-a47d-3d2427be3b8a', '3f9a0889-9fe6-5607-b1d3-105119a109b8', 'Ahli Waris Ayu Wulandari', 'male', '1994-06-15', 'Saudara', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('6e51b806-659f-55f4-b0ea-a678524ae454', '2c520ea9-d080-5154-a5a8-366849a022af', 'Keluarga Rizal Maulana', 'female', '1995-06-15', 'Saudara', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00');
INSERT INTO policies (id, user_id, product_slug, policy_number, product_name, plan_code, plan_name, price_paid, destination, start_date, end_date, status, created_at, updated_at) VALUES
  ('a4f7430f-b3d0-5654-bba6-66e0fd9bf44b', '0e7a535f-0698-5033-a5cf-aa1db46219e3', 'pandai', 'BHP-SEED-000001', 'Bekal Proteksi Pandai', 'pandai', 'Pandai', 'Rp 168.000', 'Jepang', '2026-01-30', '2027-01-30', 'active', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('e4cb3e41-b5b2-5dfe-8f34-a55d123273c4', '0e7a535f-0698-5033-a5cf-aa1db46219e3', 'xpress', 'BHP-SEED-000002', 'Bekal Proteksi Xpress', 'xpress', 'Xpress', 'Rp 45.000', 'Singapura', '2026-07-24', '2026-07-31', 'expired', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('d8adee21-709a-536a-8857-ef2bbc46074d', '27d0ede2-b2eb-5a55-90c4-fd47a01167cb', 'xpress', 'BHP-SEED-000003', 'Bekal Proteksi Xpress', 'xpress', 'Xpress', 'Rp 45.000', 'Malaysia', '2026-08-13', '2026-09-02', 'active', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('6f1653cc-b37c-5db0-b85d-5a8cbde4b980', '50280baa-ec35-5d94-b01d-97fe3894f479', 'bunda', 'BHP-SEED-000004', 'Bekal Proteksi Bunda', 'bunda', 'Bunda', 'Rp 125.000', 'Australia', '2026-05-25', '2027-05-25', 'active', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('b55ee68e-d9e5-5d8c-9d53-2415fd430843', '0f7e1994-39d7-5629-b423-dd98ea1eb8f6', 'sehat', 'BHP-SEED-000005', 'Bekal Proteksi Sehat', 'xtandard', 'Xtandard', 'Rp 90.000', 'Korea Selatan', '2026-07-19', '2027-07-19', 'active', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('7f18273f-925e-54e9-9b64-6031a8d48d57', '311d186c-77bd-58d1-803d-a3baa5832f13', 'pandai', 'BHP-SEED-000006', 'Bekal Proteksi Pandai', 'pandai', 'Pandai', 'Rp 168.000', 'Eropa', '2026-08-08', '2027-08-08', 'active', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('114f401a-7cbb-58e8-b599-bc9950f86ea0', '60a755b5-84ff-5ebc-a6da-9a6572f09944', 'sehat', 'BHP-SEED-000007', 'Bekal Proteksi Sehat', 'xtandard', 'Xtandard', 'Rp 90.000', 'Thailand', '2025-08-18', '2026-08-18', 'expired', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('6dc0ef54-4d37-5f96-8fcb-0a50c52595fe', '60a755b5-84ff-5ebc-a6da-9a6572f09944', 'xpress', 'BHP-SEED-000008', 'Bekal Proteksi Xpress', 'xpress', 'Xpress', 'Rp 45.000', 'Vietnam', '2026-09-09', '2026-09-15', 'pending', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('a80a46dd-b8e1-5335-93de-bc0fa097432b', 'd46acdf7-49f5-5ebe-8efe-05c042126b5d', 'bunda', 'BHP-SEED-000009', 'Bekal Proteksi Bunda', 'bunda', 'Bunda', 'Rp 125.000', 'Bali', '2026-08-16', '2027-08-16', 'active', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('94c684ba-e83e-5f4c-896c-38f222af1cdc', 'b18d48ec-4de1-50cf-91a0-af72c3a8ead9', 'pandai', 'BHP-SEED-000010', 'Bekal Proteksi Pandai', 'pandai', 'Pandai', 'Rp 168.000', 'Amerika Serikat', '2026-05-20', '2027-05-20', 'cancelled', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('67ba093c-f418-59e3-b87f-36f69893190d', '07aa6c51-3c43-5210-a64e-58cc831fd859', 'xpress', 'BHP-SEED-000011', 'Bekal Proteksi Xpress', 'xpress', 'Xpress', 'Rp 45.000', 'Hong Kong', '2026-09-02', '2026-09-09', 'pending', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('832a1857-32cb-5d79-a306-c8365a738e1b', 'b9497a2f-b7b0-59ee-b4c2-20b52401a922', 'sehat', 'BHP-SEED-000012', 'Bekal Proteksi Sehat', 'xtandard', 'Xtandard', 'Rp 90.000', 'Taiwan', '2026-06-29', '2027-06-29', 'active', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('0430d022-9913-5e6c-acbf-8d2fc565d16e', '3f9a0889-9fe6-5607-b1d3-105119a109b8', 'pandai', 'BHP-SEED-000013', 'Bekal Proteksi Pandai', 'pandai', 'Pandai', 'Rp 168.000', 'Turki', '2026-07-29', '2027-07-29', 'active', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('cc348075-5df7-5091-8db5-3b414abc9bd9', '3f9a0889-9fe6-5607-b1d3-105119a109b8', 'xpress', 'BHP-SEED-000014', 'Bekal Proteksi Xpress', 'xpress', 'Xpress', 'Rp 45.000', 'Brunei', '2026-08-21', '2026-08-28', 'expired', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('b8d89dd0-5a24-5e6c-9937-fcb69f58a985', '2c520ea9-d080-5154-a5a8-366849a022af', 'sehat', 'BHP-SEED-000015', 'Bekal Proteksi Sehat', 'xtandard', 'Xtandard', 'Rp 90.000', 'Filipina', '2026-09-17', '2026-10-02', 'pending', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('f1a89c18-9300-5508-9e7c-f3a80c50a31b', '0f7e1994-39d7-5629-b423-dd98ea1eb8f6', 'xpress', 'BHP-SEED-000016', 'Bekal Proteksi Xpress', 'xpress', 'Xpress', 'Rp 45.000', 'Singapura', '2026-08-21', '2026-08-26', 'expired', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('538bed74-53fb-5c5b-a37a-215d853e1b3f', '311d186c-77bd-58d1-803d-a3baa5832f13', 'bunda', 'BHP-SEED-000017', 'Bekal Proteksi Bunda', 'bunda', 'Bunda', 'Rp 125.000', 'Jepang', '2026-09-27', '2027-09-27', 'pending', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('c0a4b49e-7724-577c-866d-169997d9f742', '07aa6c51-3c43-5210-a64e-58cc831fd859', 'pandai', 'BHP-SEED-000018', 'Bekal Proteksi Pandai', 'pandai', 'Pandai', 'Rp 168.000', 'Selandia Baru', '2026-03-21', '2027-03-21', 'active', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00');
INSERT INTO payment_orders (id, order_id, user_id, policy_id, product_slug, product_name, plan_code, plan_name, amount, coverage_start_date, destination, depart_date, return_date, participants, insured_name, insured_email, insured_phone, health_statement_accepted, terms_accepted, agreement_version, agreement_accepted_at, application_snapshot, status, payment_type, transaction_status, transaction_id, fraud_status, snap_token, snap_redirect_url, paid_at, created_at, updated_at) VALUES
  ('0f48e799-7b79-573f-9693-9a51444d9e88', 'BH-SEED-2026-0001', '0e7a535f-0698-5033-a5cf-aa1db46219e3', 'a4f7430f-b3d0-5654-bba6-66e0fd9bf44b', 'pandai', 'Bekal Proteksi Pandai', 'pandai', 'Pandai', 168000, '2026-01-20', 'Jepang', '2026-01-20', '2026-01-30', '2 Orang', 'Sari Dewi', 'sari.dewi@example.com', '081234567801', TRUE, TRUE, 'BH-DEMO-2026.08', '2026-08-28T07:41:00+00:00', '{"seed":true,"product":"Bekal Proteksi Pandai","plan":"Pandai"}'::json, 'paid', 'bank_transfer', 'settlement', 'seed-midtrans-0001', 'accept', NULL, NULL, '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('29d6ff62-6eff-5540-9157-e7cd07c2e161', 'BH-SEED-2026-0002', '27d0ede2-b2eb-5a55-90c4-fd47a01167cb', 'd8adee21-709a-536a-8857-ef2bbc46074d', 'xpress', 'Bekal Proteksi Xpress', 'xpress', 'Xpress', 45000, '2026-08-08', 'Malaysia', '2026-08-08', '2026-08-13', '1 Orang (Individu)', 'Budi Santoso', 'budi.santoso@example.com', '081234567802', TRUE, TRUE, 'BH-DEMO-2026.08', '2026-08-28T07:41:00+00:00', '{"seed":true,"product":"Bekal Proteksi Xpress","plan":"Xpress"}'::json, 'paid', 'gopay', 'settlement', 'seed-midtrans-0002', 'accept', NULL, NULL, '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('5c5dc434-ad24-5174-bf40-e7409d3bc7f1', 'BH-SEED-2026-0003', '50280baa-ec35-5d94-b01d-97fe3894f479', '6f1653cc-b37c-5db0-b85d-5a8cbde4b980', 'bunda', 'Bekal Proteksi Bunda', 'bunda', 'Bunda', 125000, '2026-05-15', 'Australia', '2026-05-15', '2026-05-25', '1 Orang (Individu)', 'Mega Putri', 'mega.putri@example.com', '081234567803', TRUE, TRUE, 'BH-DEMO-2026.08', '2026-08-28T07:41:00+00:00', '{"seed":true,"product":"Bekal Proteksi Bunda","plan":"Bunda"}'::json, 'paid', 'credit_card', 'settlement', 'seed-midtrans-0003', 'accept', NULL, NULL, '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('b3d5a6ef-74de-5278-9ba6-c13ffbacf13b', 'BH-SEED-2026-0004', '0f7e1994-39d7-5629-b423-dd98ea1eb8f6', 'b55ee68e-d9e5-5d8c-9d53-2415fd430843', 'sehat', 'Bekal Proteksi Sehat', 'xtandard', 'Xtandard', 90000, '2026-07-09', 'Korea Selatan', '2026-07-09', '2026-07-19', '1 Orang (Individu)', 'Andi Pratama', 'andi.pratama@example.com', '081234567804', TRUE, TRUE, 'BH-DEMO-2026.08', '2026-08-28T07:41:00+00:00', '{"seed":true,"product":"Bekal Proteksi Sehat","plan":"Xtandard"}'::json, 'paid', 'bank_transfer', 'settlement', 'seed-midtrans-0004', 'accept', NULL, NULL, '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('bdd38fde-d62c-5986-9537-e1a2a68ad56b', 'BH-SEED-2026-0005', '311d186c-77bd-58d1-803d-a3baa5832f13', '7f18273f-925e-54e9-9b64-6031a8d48d57', 'pandai', 'Bekal Proteksi Pandai', 'pandai', 'Pandai', 168000, '2026-07-29', 'Eropa', '2026-07-29', '2026-08-08', '2 Orang', 'Nadia Rahma', 'nadia.rahma@example.com', '081234567805', TRUE, TRUE, 'BH-DEMO-2026.08', '2026-08-28T07:41:00+00:00', '{"seed":true,"product":"Bekal Proteksi Pandai","plan":"Pandai"}'::json, 'paid', 'qris', 'settlement', 'seed-midtrans-0005', 'accept', NULL, NULL, '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('0f6b7f5e-453e-55c5-9b06-5492f3e10d7f', 'BH-SEED-2026-0006', '60a755b5-84ff-5ebc-a6da-9a6572f09944', NULL, 'xpress', 'Bekal Proteksi Xpress', 'xpress', 'Xpress', 45000, '2026-09-05', 'Vietnam', '2026-09-05', '2026-09-09', '1 Orang (Individu)', 'Dimas Saputra', 'dimas.saputra@example.com', '081234567806', TRUE, TRUE, 'BH-DEMO-2026.08', '2026-08-28T07:41:00+00:00', '{"seed":true,"product":"Bekal Proteksi Xpress","plan":"Xpress"}'::json, 'pending', NULL, 'pending', 'seed-midtrans-0006', NULL, NULL, NULL, NULL, '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('94dc0ec7-b97f-52a2-b6ef-7226fdaebe2f', 'BH-SEED-2026-0007', 'd46acdf7-49f5-5ebe-8efe-05c042126b5d', 'a80a46dd-b8e1-5335-93de-bc0fa097432b', 'bunda', 'Bekal Proteksi Bunda', 'bunda', 'Bunda', 125000, '2026-08-10', 'Bali', '2026-08-10', '2026-08-16', '1 Orang (Individu)', 'Putri Lestari', 'putri.lestari@example.com', '081234567807', TRUE, TRUE, 'BH-DEMO-2026.08', '2026-08-28T07:41:00+00:00', '{"seed":true,"product":"Bekal Proteksi Bunda","plan":"Bunda"}'::json, 'paid', 'bank_transfer', 'settlement', 'seed-midtrans-0007', 'accept', NULL, NULL, '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('a39a7a61-8752-50e6-954e-676dbb7363b8', 'BH-SEED-2026-0008', 'b18d48ec-4de1-50cf-91a0-af72c3a8ead9', NULL, 'pandai', 'Bekal Proteksi Pandai', 'pandai', 'Pandai', 168000, '2026-05-10', 'Amerika Serikat', '2026-05-10', '2026-05-20', '1 Orang (Individu)', 'Raka Mahendra', 'raka.mahendra@example.com', '081234567808', TRUE, TRUE, 'BH-DEMO-2026.08', '2026-08-28T07:41:00+00:00', '{"seed":true,"product":"Bekal Proteksi Pandai","plan":"Pandai"}'::json, 'cancelled', 'credit_card', 'cancel', 'seed-midtrans-0008', NULL, NULL, NULL, NULL, '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('52ed0607-f754-5a7c-9e36-161f4692f399', 'BH-SEED-2026-0009', '07aa6c51-3c43-5210-a64e-58cc831fd859', NULL, 'xpress', 'Bekal Proteksi Xpress', 'xpress', 'Xpress', 45000, '2026-08-30', 'Hong Kong', '2026-08-30', '2026-09-02', '2 Orang', 'Citra Anggraini', 'citra.anggraini@example.com', '081234567809', TRUE, TRUE, 'BH-DEMO-2026.08', '2026-08-28T07:41:00+00:00', '{"seed":true,"product":"Bekal Proteksi Xpress","plan":"Xpress"}'::json, 'pending', NULL, 'pending', 'seed-midtrans-0009', NULL, NULL, NULL, NULL, '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('10e79271-2322-54c0-8063-c795ba33f098', 'BH-SEED-2026-0010', 'b9497a2f-b7b0-59ee-b4c2-20b52401a922', '832a1857-32cb-5d79-a306-c8365a738e1b', 'sehat', 'Bekal Proteksi Sehat', 'xtandard', 'Xtandard', 90000, '2026-06-19', 'Taiwan', '2026-06-19', '2026-06-29', '1 Orang (Individu)', 'Fajar Nugroho', 'fajar.nugroho@example.com', '081234567810', TRUE, TRUE, 'BH-DEMO-2026.08', '2026-08-28T07:41:00+00:00', '{"seed":true,"product":"Bekal Proteksi Sehat","plan":"Xtandard"}'::json, 'paid', 'shopeepay', 'settlement', 'seed-midtrans-0010', 'accept', NULL, NULL, '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('d599fe82-2bc7-538b-a8ce-46891f24ede0', 'BH-SEED-2026-0011', '3f9a0889-9fe6-5607-b1d3-105119a109b8', '0430d022-9913-5e6c-acbf-8d2fc565d16e', 'pandai', 'Bekal Proteksi Pandai', 'pandai', 'Pandai', 168000, '2026-07-19', 'Turki', '2026-07-19', '2026-07-29', '1 Orang (Individu)', 'Ayu Wulandari', 'ayu.wulandari@example.com', '081234567811', TRUE, TRUE, 'BH-DEMO-2026.08', '2026-08-28T07:41:00+00:00', '{"seed":true,"product":"Bekal Proteksi Pandai","plan":"Pandai"}'::json, 'paid', 'bank_transfer', 'settlement', 'seed-midtrans-0011', 'accept', NULL, NULL, '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('da7ddd41-e266-56db-95e3-5f358f137143', 'BH-SEED-2026-0012', '2c520ea9-d080-5154-a5a8-366849a022af', NULL, 'sehat', 'Bekal Proteksi Sehat', 'xtandard', 'Xtandard', 90000, '2026-09-12', 'Filipina', '2026-09-12', '2026-09-17', '1 Orang (Individu)', 'Rizal Maulana', 'rizal.maulana@example.com', '081234567812', TRUE, TRUE, 'BH-DEMO-2026.08', '2026-08-28T07:41:00+00:00', '{"seed":true,"product":"Bekal Proteksi Sehat","plan":"Xtandard"}'::json, 'challenge', 'credit_card', 'pending', 'seed-midtrans-0012', 'challenge', NULL, NULL, NULL, '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('41804556-ed78-5539-aaab-aba789f0d668', 'BH-SEED-2026-0013', '0f7e1994-39d7-5629-b423-dd98ea1eb8f6', NULL, 'xpress', 'Bekal Proteksi Xpress', 'xpress', 'Xpress', 45000, '2026-08-14', 'Singapura', '2026-08-14', '2026-08-21', '2 Orang', 'Andi Pratama', 'andi.pratama@example.com', '081234567804', TRUE, TRUE, 'BH-DEMO-2026.08', '2026-08-28T07:41:00+00:00', '{"seed":true,"product":"Bekal Proteksi Xpress","plan":"Xpress"}'::json, 'expired', 'bank_transfer', 'expire', 'seed-midtrans-0013', NULL, NULL, NULL, NULL, '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('32fb37a5-e09d-567a-9438-b471e8a68807', 'BH-SEED-2026-0014', '311d186c-77bd-58d1-803d-a3baa5832f13', NULL, 'bunda', 'Bekal Proteksi Bunda', 'bunda', 'Bunda', 125000, '2026-09-22', 'Jepang', '2026-09-22', '2026-09-27', '1 Orang (Individu)', 'Nadia Rahma', 'nadia.rahma@example.com', '081234567805', TRUE, TRUE, 'BH-DEMO-2026.08', '2026-08-28T07:41:00+00:00', '{"seed":true,"product":"Bekal Proteksi Bunda","plan":"Bunda"}'::json, 'pending', NULL, 'pending', 'seed-midtrans-0014', NULL, NULL, NULL, NULL, '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00');
INSERT INTO claims (id, user_id, policy_id, policy_number, full_name, email, phone, claim_type, incident_date, description, status, assigned_to, created_at, updated_at) VALUES
  ('cd27bcf8-017b-5023-ad10-b1c6e6555e3b', '0e7a535f-0698-5033-a5cf-aa1db46219e3', 'a4f7430f-b3d0-5654-bba6-66e0fd9bf44b', 'BH-2026-000101', 'Sari Dewi', 'sari.dewi@example.com', '081234567801', 'Biaya Medis', '2026-08-24', 'Rawat jalan darurat saat perjalanan karena demam tinggi dan memerlukan pemeriksaan dokter serta obat.', 'baru', '93989cee-cb4b-5a63-b89b-a37cba01c772', '2026-08-27T19:41:00+00:00', '2026-08-27T19:41:00+00:00'),
  ('0b64986f-27ee-5193-afd5-259645ce218c', '27d0ede2-b2eb-5a55-90c4-fd47a01167cb', 'd8adee21-709a-536a-8857-ef2bbc46074d', 'BH-2026-000102', 'Budi Santoso', 'budi.santoso@example.com', '081234567802', 'Keterlambatan Penerbangan', '2026-08-21', 'Penerbangan mengalami keterlambatan lebih dari delapan jam sehingga menimbulkan biaya tambahan penginapan.', 'diverifikasi', '93989cee-cb4b-5a63-b89b-a37cba01c772', '2026-08-27T20:41:00+00:00', '2026-08-27T20:41:00+00:00'),
  ('b6f2003c-3bfe-5423-8af7-32a7ec7329dc', '50280baa-ec35-5d94-b01d-97fe3894f479', '6f1653cc-b37c-5db0-b85d-5a8cbde4b980', 'BH-2026-000103', 'Mega Putri', 'mega.putri@example.com', '081234567803', 'Kehilangan Bagasi', '2026-08-18', 'Bagasi tidak tiba di bandara tujuan dan baru ditemukan beberapa hari setelah laporan dibuat.', 'diproses', '93989cee-cb4b-5a63-b89b-a37cba01c772', '2026-08-27T21:41:00+00:00', '2026-08-27T21:41:00+00:00'),
  ('8b69cdf5-32c3-5f97-91b0-98efbd87be0f', '0f7e1994-39d7-5629-b423-dd98ea1eb8f6', 'b55ee68e-d9e5-5d8c-9d53-2415fd430843', 'BH-2026-000104', 'Andi Pratama', 'andi.pratama@example.com', '081234567804', 'Pembatalan Perjalanan', '2026-08-15', 'Perjalanan harus dibatalkan karena kondisi darurat keluarga yang terjadi sebelum tanggal keberangkatan.', 'disetujui', '93989cee-cb4b-5a63-b89b-a37cba01c772', '2026-08-27T22:41:00+00:00', '2026-08-27T22:41:00+00:00'),
  ('6c5e31b3-aeb9-5767-a070-1bd1939da0ae', '311d186c-77bd-58d1-803d-a3baa5832f13', '7f18273f-925e-54e9-9b64-6031a8d48d57', 'BH-2026-000105', 'Nadia Rahma', 'nadia.rahma@example.com', '081234567805', 'Biaya Medis', '2026-08-12', 'Rawat jalan darurat saat perjalanan karena demam tinggi dan memerlukan pemeriksaan dokter serta obat.', 'ditolak', '93989cee-cb4b-5a63-b89b-a37cba01c772', '2026-08-27T23:41:00+00:00', '2026-08-27T23:41:00+00:00'),
  ('1b0559a3-ca40-533d-b060-000384807a95', '60a755b5-84ff-5ebc-a6da-9a6572f09944', '114f401a-7cbb-58e8-b599-bc9950f86ea0', 'BH-2026-000106', 'Dimas Saputra', 'dimas.saputra@example.com', '081234567806', 'Keterlambatan Penerbangan', '2026-08-09', 'Penerbangan mengalami keterlambatan lebih dari delapan jam sehingga menimbulkan biaya tambahan penginapan.', 'selesai', '93989cee-cb4b-5a63-b89b-a37cba01c772', '2026-08-28T00:41:00+00:00', '2026-08-28T00:41:00+00:00'),
  ('38f1099c-03f5-5424-8dc6-6c3a0392f9f6', 'd46acdf7-49f5-5ebe-8efe-05c042126b5d', 'a80a46dd-b8e1-5335-93de-bc0fa097432b', 'BH-2026-000107', 'Putri Lestari', 'putri.lestari@example.com', '081234567807', 'Kehilangan Bagasi', '2026-08-06', 'Bagasi tidak tiba di bandara tujuan dan baru ditemukan beberapa hari setelah laporan dibuat.', 'baru', '93989cee-cb4b-5a63-b89b-a37cba01c772', '2026-08-28T01:41:00+00:00', '2026-08-28T01:41:00+00:00'),
  ('ee0b7fcb-c0bb-5c03-995b-1737cb5e57a6', 'b18d48ec-4de1-50cf-91a0-af72c3a8ead9', '94c684ba-e83e-5f4c-896c-38f222af1cdc', 'BH-2026-000108', 'Raka Mahendra', 'raka.mahendra@example.com', '081234567808', 'Pembatalan Perjalanan', '2026-08-03', 'Perjalanan harus dibatalkan karena kondisi darurat keluarga yang terjadi sebelum tanggal keberangkatan.', 'diverifikasi', '93989cee-cb4b-5a63-b89b-a37cba01c772', '2026-08-28T02:41:00+00:00', '2026-08-28T02:41:00+00:00'),
  ('b6de20bf-b4cc-5340-8b1c-a74d932683f6', '07aa6c51-3c43-5210-a64e-58cc831fd859', '67ba093c-f418-59e3-b87f-36f69893190d', 'BH-2026-000109', 'Citra Anggraini', 'citra.anggraini@example.com', '081234567809', 'Biaya Medis', '2026-07-31', 'Rawat jalan darurat saat perjalanan karena demam tinggi dan memerlukan pemeriksaan dokter serta obat.', 'diproses', '93989cee-cb4b-5a63-b89b-a37cba01c772', '2026-08-28T03:41:00+00:00', '2026-08-28T03:41:00+00:00'),
  ('f1ef515f-6ff3-5c5f-899d-ee7854151919', 'b9497a2f-b7b0-59ee-b4c2-20b52401a922', '832a1857-32cb-5d79-a306-c8365a738e1b', 'BH-2026-000110', 'Fajar Nugroho', 'fajar.nugroho@example.com', '081234567810', 'Keterlambatan Penerbangan', '2026-07-28', 'Penerbangan mengalami keterlambatan lebih dari delapan jam sehingga menimbulkan biaya tambahan penginapan.', 'disetujui', '93989cee-cb4b-5a63-b89b-a37cba01c772', '2026-08-28T04:41:00+00:00', '2026-08-28T04:41:00+00:00'),
  ('df9623b1-9d69-5e91-a2d4-d67a4d315609', '3f9a0889-9fe6-5607-b1d3-105119a109b8', '0430d022-9913-5e6c-acbf-8d2fc565d16e', 'BH-2026-000111', 'Ayu Wulandari', 'ayu.wulandari@example.com', '081234567811', 'Kehilangan Bagasi', '2026-07-25', 'Bagasi tidak tiba di bandara tujuan dan baru ditemukan beberapa hari setelah laporan dibuat.', 'ditolak', '93989cee-cb4b-5a63-b89b-a37cba01c772', '2026-08-28T05:41:00+00:00', '2026-08-28T05:41:00+00:00'),
  ('7a698939-a0d4-5e2f-9e8a-4109b5ad6437', '2c520ea9-d080-5154-a5a8-366849a022af', 'b8d89dd0-5a24-5e6c-9937-fcb69f58a985', 'BH-2026-000112', 'Rizal Maulana', 'rizal.maulana@example.com', '081234567812', 'Pembatalan Perjalanan', '2026-07-22', 'Perjalanan harus dibatalkan karena kondisi darurat keluarga yang terjadi sebelum tanggal keberangkatan.', 'selesai', '93989cee-cb4b-5a63-b89b-a37cba01c772', '2026-08-28T06:41:00+00:00', '2026-08-28T06:41:00+00:00');
INSERT INTO activities (id, entity_type, entity_id, note, created_by, created_at) VALUES
  ('8f29658a-8285-53a9-9aac-9df34a84751f', 'claim', 'cd27bcf8-017b-5023-ad10-b1c6e6555e3b', 'Klaim diterima oleh sistem dan masuk antrean verifikasi.', '0e7a535f-0698-5033-a5cf-aa1db46219e3', '2026-08-27T20:41:00+00:00'),
  ('995081b3-ade4-53fd-9c95-9864218d1a81', 'claim', '0b64986f-27ee-5193-afd5-259645ce218c', 'Klaim diterima oleh sistem dan masuk antrean verifikasi.', '27d0ede2-b2eb-5a55-90c4-fd47a01167cb', '2026-08-27T21:41:00+00:00'),
  ('566079f2-63b7-5922-b8fe-0c7870032980', 'claim', '0b64986f-27ee-5193-afd5-259645ce218c', 'Administrator memperbarui status klaim menjadi diverifikasi.', '93989cee-cb4b-5a63-b89b-a37cba01c772', '2026-08-27T22:41:00+00:00'),
  ('0a575fe2-8265-55c6-994f-826a79e582f5', 'claim', 'b6f2003c-3bfe-5423-8af7-32a7ec7329dc', 'Klaim diterima oleh sistem dan masuk antrean verifikasi.', '50280baa-ec35-5d94-b01d-97fe3894f479', '2026-08-27T22:41:00+00:00'),
  ('3ded093b-b994-58e6-8496-28bc85127f76', 'claim', 'b6f2003c-3bfe-5423-8af7-32a7ec7329dc', 'Administrator memperbarui status klaim menjadi diproses.', '93989cee-cb4b-5a63-b89b-a37cba01c772', '2026-08-27T23:41:00+00:00'),
  ('5afd9951-7352-5046-8bdd-30f5d22cd2f7', 'claim', '8b69cdf5-32c3-5f97-91b0-98efbd87be0f', 'Klaim diterima oleh sistem dan masuk antrean verifikasi.', '0f7e1994-39d7-5629-b423-dd98ea1eb8f6', '2026-08-27T23:41:00+00:00'),
  ('475b1b37-a5c6-5ed1-81d2-d2ca73e19749', 'claim', '8b69cdf5-32c3-5f97-91b0-98efbd87be0f', 'Administrator memperbarui status klaim menjadi disetujui.', '93989cee-cb4b-5a63-b89b-a37cba01c772', '2026-08-28T00:41:00+00:00'),
  ('f3d16bce-4b2a-5d72-a40b-ea85e14076a0', 'claim', '6c5e31b3-aeb9-5767-a070-1bd1939da0ae', 'Klaim diterima oleh sistem dan masuk antrean verifikasi.', '311d186c-77bd-58d1-803d-a3baa5832f13', '2026-08-28T00:41:00+00:00'),
  ('6181fe50-ee86-5c2f-bf93-e94215c68a3c', 'claim', '6c5e31b3-aeb9-5767-a070-1bd1939da0ae', 'Administrator memperbarui status klaim menjadi ditolak.', '93989cee-cb4b-5a63-b89b-a37cba01c772', '2026-08-28T01:41:00+00:00'),
  ('44dc173d-6194-5567-bb52-d72d77469f4f', 'claim', '1b0559a3-ca40-533d-b060-000384807a95', 'Klaim diterima oleh sistem dan masuk antrean verifikasi.', '60a755b5-84ff-5ebc-a6da-9a6572f09944', '2026-08-28T01:41:00+00:00'),
  ('1dfd5f20-489d-5239-933f-6b5b37710e45', 'claim', '1b0559a3-ca40-533d-b060-000384807a95', 'Administrator memperbarui status klaim menjadi selesai.', '93989cee-cb4b-5a63-b89b-a37cba01c772', '2026-08-28T02:41:00+00:00'),
  ('b0017f10-2c61-592e-9292-d25709de3f63', 'claim', '38f1099c-03f5-5424-8dc6-6c3a0392f9f6', 'Klaim diterima oleh sistem dan masuk antrean verifikasi.', 'd46acdf7-49f5-5ebe-8efe-05c042126b5d', '2026-08-28T02:41:00+00:00'),
  ('389deeae-bf8d-58de-8a97-58fe14621929', 'claim', 'ee0b7fcb-c0bb-5c03-995b-1737cb5e57a6', 'Klaim diterima oleh sistem dan masuk antrean verifikasi.', 'b18d48ec-4de1-50cf-91a0-af72c3a8ead9', '2026-08-28T03:41:00+00:00'),
  ('9dc87bd7-b6a2-5659-991e-47ffb616ffe7', 'claim', 'ee0b7fcb-c0bb-5c03-995b-1737cb5e57a6', 'Administrator memperbarui status klaim menjadi diverifikasi.', '93989cee-cb4b-5a63-b89b-a37cba01c772', '2026-08-28T04:41:00+00:00'),
  ('0b7cb524-54c4-5720-9b4f-e9077083490c', 'claim', 'b6de20bf-b4cc-5340-8b1c-a74d932683f6', 'Klaim diterima oleh sistem dan masuk antrean verifikasi.', '07aa6c51-3c43-5210-a64e-58cc831fd859', '2026-08-28T04:41:00+00:00'),
  ('4b4b544d-ae6e-5c27-b451-3d9c45a19101', 'claim', 'b6de20bf-b4cc-5340-8b1c-a74d932683f6', 'Administrator memperbarui status klaim menjadi diproses.', '93989cee-cb4b-5a63-b89b-a37cba01c772', '2026-08-28T05:41:00+00:00'),
  ('97331d63-2fa3-5f7f-a258-99cd00d7d66e', 'claim', 'f1ef515f-6ff3-5c5f-899d-ee7854151919', 'Klaim diterima oleh sistem dan masuk antrean verifikasi.', 'b9497a2f-b7b0-59ee-b4c2-20b52401a922', '2026-08-28T05:41:00+00:00'),
  ('50304719-c6a5-5db1-9627-5d98fde516b2', 'claim', 'f1ef515f-6ff3-5c5f-899d-ee7854151919', 'Administrator memperbarui status klaim menjadi disetujui.', '93989cee-cb4b-5a63-b89b-a37cba01c772', '2026-08-28T06:41:00+00:00'),
  ('7ef3ae82-910f-5eb3-a83f-617424c69994', 'claim', 'df9623b1-9d69-5e91-a2d4-d67a4d315609', 'Klaim diterima oleh sistem dan masuk antrean verifikasi.', '3f9a0889-9fe6-5607-b1d3-105119a109b8', '2026-08-28T06:41:00+00:00'),
  ('bc2e3463-2e6b-53fb-9104-7995cef70eda', 'claim', 'df9623b1-9d69-5e91-a2d4-d67a4d315609', 'Administrator memperbarui status klaim menjadi ditolak.', '93989cee-cb4b-5a63-b89b-a37cba01c772', '2026-08-28T07:41:00+00:00'),
  ('2a273f49-d6a9-5b86-a4f8-e6e67f9c0528', 'claim', '7a698939-a0d4-5e2f-9e8a-4109b5ad6437', 'Klaim diterima oleh sistem dan masuk antrean verifikasi.', '2c520ea9-d080-5154-a5a8-366849a022af', '2026-08-28T07:41:00+00:00'),
  ('62a486ee-3e64-5e51-82ce-d4c912440200', 'claim', '7a698939-a0d4-5e2f-9e8a-4109b5ad6437', 'Administrator memperbarui status klaim menjadi selesai.', '93989cee-cb4b-5a63-b89b-a37cba01c772', '2026-08-28T08:41:00+00:00');
INSERT INTO contacts (id, user_id, name, email, subject, message, status, assigned_to, created_at, updated_at) VALUES
  ('a819045a-eaa6-5af3-b9d8-c865ab773d6a', NULL, 'Andi Wijaya', 'andi.wijaya@example.com', 'Tanya produk Xpress', 'Apakah Proteksi Xpress bisa dibeli pada hari yang sama dengan keberangkatan?', 'baru', '93989cee-cb4b-5a63-b89b-a37cba01c772', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('5c5de327-d70a-58a2-85f2-26bec56cd72d', NULL, 'Maya Kurnia', 'maya.kurnia@example.com', 'Perlindungan keluarga', 'Saya ingin mengetahui produk yang paling sesuai untuk perjalanan keluarga ke Jepang.', 'ditindaklanjuti', '93989cee-cb4b-5a63-b89b-a37cba01c772', '2026-08-27T07:41:00+00:00', '2026-08-27T07:41:00+00:00'),
  ('861cc137-4946-58f6-8912-9d786a312013', NULL, 'Doni Firmansyah', 'doni.f@example.com', 'Cara klaim bagasi', 'Mohon informasi dokumen yang perlu disiapkan untuk klaim kehilangan bagasi.', 'selesai', '93989cee-cb4b-5a63-b89b-a37cba01c772', '2026-08-26T07:41:00+00:00', '2026-08-26T07:41:00+00:00'),
  ('bec1a5e3-bfeb-591b-8ac3-1ee9c3a41993', NULL, 'Lina Hartati', 'lina.h@example.com', 'Proteksi kehamilan', 'Apakah Proteksi Bunda masih dapat dibeli untuk usia kandungan 24 minggu?', 'baru', '93989cee-cb4b-5a63-b89b-a37cba01c772', '2026-08-25T07:41:00+00:00', '2026-08-25T07:41:00+00:00'),
  ('339bf7bb-286f-5961-baf1-df4a957ed8c8', NULL, 'Yoga Prasetyo', 'yoga.p@example.com', 'Perjalanan bisnis', 'Perusahaan kami membutuhkan perlindungan untuk perjalanan bisnis rutin karyawan.', 'ditindaklanjuti', '93989cee-cb4b-5a63-b89b-a37cba01c772', '2026-08-24T07:41:00+00:00', '2026-08-24T07:41:00+00:00'),
  ('8811462c-355a-5070-bd9e-d80a37278137', NULL, 'Tania Kusuma', 'tania.k@example.com', 'Negara tujuan', 'Apakah perjalanan ke Turki termasuk dalam cakupan perlindungan internasional?', 'selesai', '93989cee-cb4b-5a63-b89b-a37cba01c772', '2026-08-23T07:41:00+00:00', '2026-08-23T07:41:00+00:00'),
  ('87e3d308-fead-51f4-90db-709aa50b80f9', NULL, 'Kevin Surya', 'kevin.s@example.com', 'Metode pembayaran', 'Apakah pembayaran premi dapat menggunakan kartu kredit dan virtual account?', 'baru', '93989cee-cb4b-5a63-b89b-a37cba01c772', '2026-08-22T07:41:00+00:00', '2026-08-22T07:41:00+00:00'),
  ('48cd884b-b78f-5a75-bd01-bc9df3517d55', NULL, 'Rina Amelia', 'rina.a@example.com', 'Perpanjangan polis', 'Saya ingin memperpanjang polis tahunan yang akan segera berakhir bulan depan.', 'ditindaklanjuti', '93989cee-cb4b-5a63-b89b-a37cba01c772', '2026-08-21T07:41:00+00:00', '2026-08-21T07:41:00+00:00'),
  ('8b3dcd43-582b-5e48-b3b7-4cdc03ee3145', NULL, 'Aldo Setiawan', 'aldo.s@example.com', 'Medical check up', 'Apakah pembelian produk Sehat memerlukan pemeriksaan kesehatan sebelumnya?', 'selesai', '93989cee-cb4b-5a63-b89b-a37cba01c772', '2026-08-20T07:41:00+00:00', '2026-08-20T07:41:00+00:00'),
  ('a4a01544-a175-5837-a4cf-f25c8ccac657', NULL, 'Nisa Ramadhani', 'nisa.r@example.com', 'Coverage Asia', 'Saya akan mengunjungi tiga negara Asia dalam satu perjalanan, apakah satu polis cukup?', 'baru', '93989cee-cb4b-5a63-b89b-a37cba01c772', '2026-08-19T07:41:00+00:00', '2026-08-19T07:41:00+00:00'),
  ('6d736903-33d3-5a54-97b4-8d0aa6c9f6a8', NULL, 'Rudi Hermawan', 'rudi.h@example.com', 'Status pengajuan', 'Mohon bantuan untuk mengecek tindak lanjut pengajuan informasi produk saya.', 'ditindaklanjuti', '93989cee-cb4b-5a63-b89b-a37cba01c772', '2026-08-18T07:41:00+00:00', '2026-08-18T07:41:00+00:00'),
  ('0375b473-b9a4-5623-8f1a-e51ac0e49981', NULL, 'Melati Putri', 'melati.p@example.com', 'Proteksi anak', 'Apakah anak usia lima tahun dapat masuk dalam polis perjalanan keluarga?', 'baru', '93989cee-cb4b-5a63-b89b-a37cba01c772', '2026-08-17T07:41:00+00:00', '2026-08-17T07:41:00+00:00');
INSERT INTO premi_quotes (id, user_id, destination, depart_date, return_date, participants, created_at, updated_at) VALUES
  ('5c30f6fb-c313-57f1-8931-7e81c9782c67', '0e7a535f-0698-5033-a5cf-aa1db46219e3', 'Jepang', '2026-09-07', '2026-09-13', '2 Orang', '2026-08-28T07:41:00+00:00', '2026-08-28T07:41:00+00:00'),
  ('fbd5ee96-db42-584f-86ad-46f5e2da0cf9', '27d0ede2-b2eb-5a55-90c4-fd47a01167cb', 'Singapura', '2026-09-11', '2026-09-17', '1 Orang (Individu)', '2026-08-27T07:41:00+00:00', '2026-08-27T07:41:00+00:00'),
  ('98c13b23-be0c-506a-9e94-66fefc9bb0c9', '50280baa-ec35-5d94-b01d-97fe3894f479', 'Australia', '2026-09-15', '2026-09-21', 'Keluarga', '2026-08-26T07:41:00+00:00', '2026-08-26T07:41:00+00:00'),
  ('cd3df9b0-f571-518e-90cd-4c2eac644546', '0f7e1994-39d7-5629-b423-dd98ea1eb8f6', 'Korea Selatan', '2026-09-19', '2026-09-25', '2 Orang', '2026-08-25T07:41:00+00:00', '2026-08-25T07:41:00+00:00'),
  ('d3f24b7c-22f8-52e1-955a-671ab2785d40', '311d186c-77bd-58d1-803d-a3baa5832f13', 'Thailand', '2026-09-23', '2026-09-29', '1 Orang (Individu)', '2026-08-24T07:41:00+00:00', '2026-08-24T07:41:00+00:00'),
  ('0833c661-cb9d-5145-bea8-b5941f113f73', '60a755b5-84ff-5ebc-a6da-9a6572f09944', 'Malaysia', '2026-09-27', '2026-10-03', 'Keluarga', '2026-08-23T07:41:00+00:00', '2026-08-23T07:41:00+00:00'),
  ('9fd16190-889f-5671-beeb-a8a487fdc5b5', 'd46acdf7-49f5-5ebe-8efe-05c042126b5d', 'Turki', '2026-10-01', '2026-10-07', '2 Orang', '2026-08-22T07:41:00+00:00', '2026-08-22T07:41:00+00:00'),
  ('bddab142-5339-5121-a6ad-24e6c5dd1bf1', 'b18d48ec-4de1-50cf-91a0-af72c3a8ead9', 'Taiwan', '2026-10-05', '2026-10-11', '1 Orang (Individu)', '2026-08-21T07:41:00+00:00', '2026-08-21T07:41:00+00:00'),
  ('f8fbbe4f-63d5-5fce-a9d5-30fa3908f0f3', '07aa6c51-3c43-5210-a64e-58cc831fd859', 'Vietnam', '2026-10-09', '2026-10-15', 'Keluarga', '2026-08-20T07:41:00+00:00', '2026-08-20T07:41:00+00:00'),
  ('3454d106-7425-58cd-84e7-f0ed0324f31e', 'b9497a2f-b7b0-59ee-b4c2-20b52401a922', 'Selandia Baru', '2026-10-13', '2026-10-19', '2 Orang', '2026-08-19T07:41:00+00:00', '2026-08-19T07:41:00+00:00');

-- Verifikasi jumlah data demo
SELECT 'users' AS table_name, COUNT(*) AS total FROM users UNION ALL
SELECT 'beneficiaries', COUNT(*) FROM beneficiaries UNION ALL
SELECT 'policies', COUNT(*) FROM policies UNION ALL
SELECT 'payment_orders', COUNT(*) FROM payment_orders UNION ALL
SELECT 'claims', COUNT(*) FROM claims UNION ALL
SELECT 'contacts', COUNT(*) FROM contacts UNION ALL
SELECT 'premi_quotes', COUNT(*) FROM premi_quotes UNION ALL
SELECT 'activities', COUNT(*) FROM activities;

-- Akun demo
-- Admin    : admin@bekalhidup.co.id / Admin123!
-- Customer : sari.dewi@example.com / Nasabah123!