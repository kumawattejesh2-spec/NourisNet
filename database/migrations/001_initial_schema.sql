-- NourishNet initial relational schema.
-- Extend with additional constraints, audit fields and indexes as modules mature.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TYPE user_role AS ENUM ('student', 'mess_admin', 'super_admin');
CREATE TYPE meal_type AS ENUM ('breakfast', 'lunch', 'dinner');
CREATE TYPE menu_status AS ENUM ('draft', 'published', 'archived');
CREATE TYPE recommendation_status AS ENUM ('pending', 'accepted', 'edited', 'rejected', 'published');

CREATE TABLE messes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(160) NOT NULL,
  campus VARCHAR(160),
  timezone VARCHAR(80) NOT NULL DEFAULT 'Asia/Kolkata',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mess_id UUID REFERENCES messes(id) ON DELETE SET NULL,
  name VARCHAR(160) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT,
  role user_role NOT NULL DEFAULT 'student',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE dishes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(160) NOT NULL UNIQUE,
  category VARCHAR(80) NOT NULL,
  description TEXT,
  is_vegetarian BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE inventory_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mess_id UUID NOT NULL REFERENCES messes(id) ON DELETE CASCADE,
  name VARCHAR(160) NOT NULL,
  quantity NUMERIC(12, 3) NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  unit VARCHAR(24) NOT NULL,
  reorder_level NUMERIC(12, 3) NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (mess_id, name)
);

CREATE TABLE meals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mess_id UUID NOT NULL REFERENCES messes(id) ON DELETE CASCADE,
  service_date DATE NOT NULL,
  meal_type meal_type NOT NULL,
  status menu_status NOT NULL DEFAULT 'draft',
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (mess_id, service_date, meal_type)
);

CREATE TABLE menu_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  meal_id UUID NOT NULL REFERENCES meals(id) ON DELETE CASCADE,
  dish_id UUID NOT NULL REFERENCES dishes(id),
  planned_quantity NUMERIC(12, 2),
  display_order INTEGER NOT NULL DEFAULT 0,
  UNIQUE (meal_id, dish_id)
);

CREATE TABLE meal_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  meal_id UUID NOT NULL REFERENCES meals(id) ON DELETE CASCADE,
  rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  taste_rating SMALLINT CHECK (taste_rating BETWEEN 1 AND 5),
  portion_rating SMALLINT CHECK (portion_rating BETWEEN 1 AND 5),
  comments TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, meal_id)
);

CREATE TABLE student_preferences (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  preferred_dish_ids UUID[] NOT NULL DEFAULT '{}',
  disliked_dish_ids UUID[] NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE meal_consumption (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  menu_item_id UUID NOT NULL UNIQUE REFERENCES menu_items(id) ON DELETE CASCADE,
  prepared_quantity NUMERIC(12, 2) NOT NULL DEFAULT 0,
  consumed_quantity NUMERIC(12, 2) NOT NULL DEFAULT 0,
  remaining_quantity NUMERIC(12, 2) NOT NULL DEFAULT 0,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (prepared_quantity >= 0 AND consumed_quantity >= 0 AND remaining_quantity >= 0)
);

CREATE TABLE food_waste_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  meal_id UUID NOT NULL REFERENCES meals(id) ON DELETE CASCADE,
  dish_id UUID REFERENCES dishes(id) ON DELETE SET NULL,
  quantity NUMERIC(12, 2) NOT NULL CHECK (quantity >= 0),
  unit VARCHAR(24) NOT NULL DEFAULT 'kg',
  notes TEXT,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mess_id UUID NOT NULL REFERENCES messes(id) ON DELETE CASCADE,
  service_date DATE NOT NULL,
  meal_type meal_type NOT NULL,
  status recommendation_status NOT NULL DEFAULT 'pending',
  engine_version VARCHAR(40) NOT NULL DEFAULT 'heuristic-v1',
  explanation TEXT NOT NULL,
  score NUMERIC(6, 3),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE recommendation_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recommendation_id UUID NOT NULL REFERENCES recommendations(id) ON DELETE CASCADE,
  dish_id UUID NOT NULL REFERENCES dishes(id),
  estimated_quantity NUMERIC(12, 2),
  score NUMERIC(6, 3),
  UNIQUE (recommendation_id, dish_id)
);

CREATE TABLE recommendation_factors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recommendation_id UUID NOT NULL REFERENCES recommendations(id) ON DELETE CASCADE,
  factor_key VARCHAR(80) NOT NULL,
  label VARCHAR(160) NOT NULL,
  impact NUMERIC(6, 3),
  detail TEXT
);

CREATE INDEX idx_users_mess_role ON users(mess_id, role);
CREATE INDEX idx_meals_mess_date ON meals(mess_id, service_date);
CREATE INDEX idx_feedback_meal ON meal_feedback(meal_id);
CREATE INDEX idx_waste_meal ON food_waste_records(meal_id);
