-- Create bookings table in Supabase
-- Run this SQL in your Supabase SQL Editor

CREATE TABLE IF NOT EXISTS bookings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(50) NOT NULL,
  arrival VARCHAR(255) NOT NULL,
  destination VARCHAR(255) NOT NULL,
  date VARCHAR(100) NOT NULL,
  number_of_people INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create an index on email for faster queries
CREATE INDEX IF NOT EXISTS idx_bookings_email ON bookings(email);

-- Create an index on created_at for sorting
CREATE INDEX IF NOT EXISTS idx_bookings_created_at ON bookings(created_at DESC);

-- Optional: Enable Row Level Security (RLS) if needed
-- ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

-- Optional: Create a policy to allow all operations (adjust based on your security needs)
-- CREATE POLICY "Allow all operations" ON bookings
--   FOR ALL
--   USING (true)
--   WITH CHECK (true);

-- Optional: Create a function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Optional: Create a trigger to automatically update updated_at
CREATE TRIGGER update_bookings_updated_at
  BEFORE UPDATE ON bookings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();


