export type UserRole = 'adult' | 'teen' | 'toddler' | 'baby';
export type GroupType = 'men' | 'women' | 'none';
export type DogName = 'Bodhi' | 'Jasper' | 'Oki';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  group_type: GroupType;
  avatar_emoji: string;
  created_at: string;
}

export interface SecretSantaAssignment {
  id: string;
  giver_id: string;
  receiver_id: string;
  revealed: boolean;
  revealed_at: string | null;
  created_at: string;
}

export interface VotingQuestion {
  id: string;
  question: string;
  unlock_date: string;
  is_active: boolean;
  created_at: string;
}

export interface Vote {
  id: string;
  question_id: string;
  voter_id: string;
  voted_for_id: string;
  created_at: string;
}

export interface WishListItem {
  id: string;
  user_id: string;
  item_name: string;
  description: string | null;
  url: string | null;
  priority: number;
  created_at: string;
}

export interface ChatMessage {
  id: string;
  user_id: string;
  message: string;
  created_at: string;
}

export interface ElfMessage {
  id: string;
  from_elf_id: string;
  to_user_id: string;
  message: string;
  read: boolean;
  created_at: string;
}

export interface DogQuote {
  id: string;
  dog_name: DogName;
  quote: string;
  created_at: string;
}

export interface CustomVotingQuestion {
  id: string;
  created_by_elf_id: string;
  question: string;
  approved: boolean;
  created_at: string;
}

// Extended types with joined data
export interface VoteWithUsers extends Vote {
  voter: User;
  voted_for: User;
}

export interface ChatMessageWithUser extends ChatMessage {
  user: User;
}

export interface ElfMessageWithUsers extends ElfMessage {
  from_elf: User;
  to_user: User;
}

export interface SecretSantaAssignmentWithUsers extends SecretSantaAssignment {
  giver: User;
  receiver: User;
}
