-- Secret Santa Christmas App Database Schema

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL CHECK (role IN ('adult', 'teen', 'toddler', 'baby')),
  group_type TEXT CHECK (group_type IN ('men', 'women', 'none')),
  avatar_emoji TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Secret Santa assignments
CREATE TABLE secret_santa_assignments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  giver_id UUID NOT NULL REFERENCES users(id),
  receiver_id UUID NOT NULL REFERENCES users(id),
  revealed BOOLEAN DEFAULT FALSE,
  revealed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(giver_id),
  CHECK (giver_id != receiver_id)
);

-- Voting questions
CREATE TABLE voting_questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  question TEXT NOT NULL,
  unlock_date TIMESTAMP WITH TIME ZONE NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Votes
CREATE TABLE votes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  question_id UUID NOT NULL REFERENCES voting_questions(id) ON DELETE CASCADE,
  voter_id UUID NOT NULL REFERENCES users(id),
  voted_for_id UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(question_id, voter_id)
);

-- Wish list items
CREATE TABLE wish_list_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  item_name TEXT NOT NULL,
  description TEXT,
  url TEXT,
  priority INTEGER DEFAULT 1 CHECK (priority >= 1 AND priority <= 3),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Chat messages
CREATE TABLE chat_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id),
  message TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Elf messages (secret messages from teens)
CREATE TABLE elf_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  from_elf_id UUID NOT NULL REFERENCES users(id),
  to_user_id UUID NOT NULL REFERENCES users(id),
  message TEXT NOT NULL,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Dog quotes
CREATE TABLE dog_quotes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  dog_name TEXT NOT NULL CHECK (dog_name IN ('Bodhi', 'Jasper', 'Oki')),
  quote TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Custom voting questions from teens
CREATE TABLE custom_voting_questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_by_elf_id UUID NOT NULL REFERENCES users(id),
  question TEXT NOT NULL,
  approved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE secret_santa_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE voting_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE wish_list_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE elf_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE dog_quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE custom_voting_questions ENABLE ROW LEVEL SECURITY;

-- RLS Policies (allowing all operations for simplicity - in production you'd want more granular control)
CREATE POLICY "Allow all operations on users" ON users FOR ALL USING (true);
CREATE POLICY "Allow all operations on secret_santa_assignments" ON secret_santa_assignments FOR ALL USING (true);
CREATE POLICY "Allow all operations on voting_questions" ON voting_questions FOR ALL USING (true);
CREATE POLICY "Allow all operations on votes" ON votes FOR ALL USING (true);
CREATE POLICY "Allow all operations on wish_list_items" ON wish_list_items FOR ALL USING (true);
CREATE POLICY "Allow all operations on chat_messages" ON chat_messages FOR ALL USING (true);
CREATE POLICY "Allow all operations on elf_messages" ON elf_messages FOR ALL USING (true);
CREATE POLICY "Allow all operations on dog_quotes" ON dog_quotes FOR ALL USING (true);
CREATE POLICY "Allow all operations on custom_voting_questions" ON custom_voting_questions FOR ALL USING (true);

-- Create indexes for better performance
CREATE INDEX idx_secret_santa_giver ON secret_santa_assignments(giver_id);
CREATE INDEX idx_secret_santa_receiver ON secret_santa_assignments(receiver_id);
CREATE INDEX idx_votes_question ON votes(question_id);
CREATE INDEX idx_votes_voter ON votes(voter_id);
CREATE INDEX idx_votes_voted_for ON votes(voted_for_id);
CREATE INDEX idx_wish_list_user ON wish_list_items(user_id);
CREATE INDEX idx_chat_messages_created ON chat_messages(created_at DESC);
CREATE INDEX idx_elf_messages_to_user ON elf_messages(to_user_id);
CREATE INDEX idx_voting_questions_unlock_date ON voting_questions(unlock_date);
