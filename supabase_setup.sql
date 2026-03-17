-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create repositories table
CREATE TABLE IF NOT EXISTS repositories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    url TEXT NOT NULL UNIQUE,
    owner TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create graph_snapshots table
CREATE TABLE IF NOT EXISTS graph_snapshots (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    repository_id UUID REFERENCES repositories(id) ON DELETE CASCADE,
    commit_hash TEXT NOT NULL,
    graph_json_blob JSONB NOT NULL,
    generated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE repositories ENABLE ROW LEVEL SECURITY;
ALTER TABLE graph_snapshots ENABLE ROW LEVEL SECURITY;

-- Create basic RLS policies allowing authenticated users full access
-- Note: For a production app, you might want to add a `user_id` column to `repositories` 
-- and restrict access so users can only view/edit their own maps (using `auth.uid() = user_id`).

CREATE POLICY "Allow authenticated full access to repositories" 
ON repositories 
FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);

CREATE POLICY "Allow authenticated full access to graph_snapshots" 
ON graph_snapshots 
FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);

-- Optional: Allow anonymous read access if you want public maps
CREATE POLICY "Allow public read access to repositories" 
ON repositories 
FOR SELECT 
TO anon 
USING (true);

CREATE POLICY "Allow public read access to graph_snapshots" 
ON graph_snapshots 
FOR SELECT 
TO anon 
USING (true);

-- ==========================================
-- USER REGISTRATION SETUP (Public Profiles)
-- ==========================================

-- Create a table for public user profiles
CREATE TABLE IF NOT EXISTS users (
    id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on users table
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Allow public read access to user profiles
CREATE POLICY "Public profiles are viewable by everyone."
ON users FOR SELECT
USING ( true );

-- Allow users to update their own profile
CREATE POLICY "Users can insert their own profile."
ON users FOR INSERT
WITH CHECK ( auth.uid() = id );

CREATE POLICY "Users can update their own profile."
ON users FOR UPDATE
USING ( auth.uid() = id );

-- ==========================================
-- AUTOMATIC REGISTRATION TRIGGER
-- ==========================================
-- This trigger automatically creates a profile entry when a new user signs up via Supabase Auth

-- Create the trigger function
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name, avatar_url)
  VALUES (
    new.id, 
    new.email, 
    new.raw_user_meta_data->>'full_name', 
    new.raw_user_meta_data->>'avatar_url'
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Bind the trigger to the auth.users table
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
