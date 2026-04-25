-- =====================================================
-- Alumni Networking & Career Intelligence Platform
-- Database Schema - PostgreSQL
-- =====================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- USERS TABLE
-- =====================================================
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'alumni' CHECK (role IN ('admin', 'alumni')),
    is_active BOOLEAN DEFAULT true,
    is_blocked BOOLEAN DEFAULT false,
    refresh_token TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- =====================================================
-- ALUMNI PROFILES TABLE
-- =====================================================
CREATE TABLE alumni_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    headline VARCHAR(255),
    bio TEXT,
    avatar_url TEXT,
    graduation_year INTEGER,
    degree VARCHAR(100),
    department VARCHAR(100),
    phone VARCHAR(20),
    location VARCHAR(255),
    linkedin_url VARCHAR(255),
    github_url VARCHAR(255),
    website_url VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_profiles_user_id ON alumni_profiles(user_id);
CREATE INDEX idx_profiles_graduation_year ON alumni_profiles(graduation_year);
CREATE INDEX idx_profiles_department ON alumni_profiles(department);
CREATE INDEX idx_profiles_name ON alumni_profiles(first_name, last_name);

-- =====================================================
-- COMPANIES TABLE
-- =====================================================
CREATE TABLE companies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) UNIQUE NOT NULL,
    industry VARCHAR(100),
    logo_url TEXT,
    website VARCHAR(255),
    location VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_companies_name ON companies(name);

-- =====================================================
-- CAREERS TABLE (Job History)
-- =====================================================
CREATE TABLE careers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID NOT NULL REFERENCES alumni_profiles(id) ON DELETE CASCADE,
    company_id UUID REFERENCES companies(id) ON DELETE SET NULL,
    company_name VARCHAR(255) NOT NULL,
    role VARCHAR(255) NOT NULL,
    salary DECIMAL(12,2),
    start_date DATE NOT NULL,
    end_date DATE,
    is_current BOOLEAN DEFAULT false,
    description TEXT,
    location VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_careers_profile_id ON careers(profile_id);
CREATE INDEX idx_careers_company ON careers(company_name);
CREATE INDEX idx_careers_current ON careers(is_current);

-- =====================================================
-- SKILLS TABLE
-- =====================================================
CREATE TABLE skills (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) UNIQUE NOT NULL,
    category VARCHAR(50)
);

CREATE INDEX idx_skills_name ON skills(name);

-- =====================================================
-- PROFILE_SKILLS (Many-to-Many)
-- =====================================================
CREATE TABLE profile_skills (
    profile_id UUID NOT NULL REFERENCES alumni_profiles(id) ON DELETE CASCADE,
    skill_id UUID NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
    PRIMARY KEY (profile_id, skill_id)
);

-- =====================================================
-- CONNECTIONS TABLE
-- =====================================================
CREATE TABLE connections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    requester_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    receiver_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(requester_id, receiver_id)
);

CREATE INDEX idx_connections_requester ON connections(requester_id);
CREATE INDEX idx_connections_receiver ON connections(receiver_id);
CREATE INDEX idx_connections_status ON connections(status);

-- =====================================================
-- ACTIVITY LOG TABLE
-- =====================================================
CREATE TABLE activity_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(50) NOT NULL,
    description TEXT,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_activity_user ON activity_log(user_id);
CREATE INDEX idx_activity_created ON activity_log(created_at DESC);

-- =====================================================
-- SEED DATA
-- =====================================================

-- Insert Skills
INSERT INTO skills (name, category) VALUES
('JavaScript', 'Programming'),
('Python', 'Programming'),
('React', 'Frontend'),
('Node.js', 'Backend'),
('TypeScript', 'Programming'),
('PostgreSQL', 'Database'),
('MongoDB', 'Database'),
('AWS', 'Cloud'),
('Docker', 'DevOps'),
('Machine Learning', 'AI/ML'),
('Data Science', 'AI/ML'),
('Java', 'Programming'),
('C++', 'Programming'),
('Go', 'Programming'),
('Kubernetes', 'DevOps'),
('GraphQL', 'Backend'),
('Vue.js', 'Frontend'),
('Angular', 'Frontend'),
('Flutter', 'Mobile'),
('Swift', 'Mobile'),
('Rust', 'Programming'),
('SQL', 'Database'),
('Redis', 'Database'),
('Terraform', 'DevOps'),
('Figma', 'Design');

-- Insert Companies
INSERT INTO companies (name, industry, location) VALUES
('Google', 'Technology', 'Mountain View, CA'),
('Microsoft', 'Technology', 'Redmond, WA'),
('Amazon', 'Technology', 'Seattle, WA'),
('Apple', 'Technology', 'Cupertino, CA'),
('Meta', 'Technology', 'Menlo Park, CA'),
('Netflix', 'Entertainment', 'Los Gatos, CA'),
('Tesla', 'Automotive', 'Austin, TX'),
('Stripe', 'Fintech', 'San Francisco, CA'),
('Spotify', 'Music', 'Stockholm, Sweden'),
('Uber', 'Transportation', 'San Francisco, CA'),
('Airbnb', 'Hospitality', 'San Francisco, CA'),
('Twitter', 'Social Media', 'San Francisco, CA'),
('Adobe', 'Software', 'San Jose, CA'),
('Salesforce', 'CRM', 'San Francisco, CA'),
('Goldman Sachs', 'Finance', 'New York, NY'),
('JPMorgan Chase', 'Finance', 'New York, NY'),
('McKinsey', 'Consulting', 'New York, NY'),
('Deloitte', 'Consulting', 'New York, NY'),
('Infosys', 'IT Services', 'Bangalore, India'),
('TCS', 'IT Services', 'Mumbai, India'),
('Wipro', 'IT Services', 'Bangalore, India'),
('Flipkart', 'E-commerce', 'Bangalore, India'),
('Razorpay', 'Fintech', 'Bangalore, India'),
('Zerodha', 'Fintech', 'Bangalore, India'),
('CRED', 'Fintech', 'Bangalore, India');
