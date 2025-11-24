# 🎄 Secret Santa Family Christmas App

A magical, interactive Christmas web application for the whole family! This festive app combines Secret Santa assignments, voting games, wish lists, and real-time family chat all in one beautiful, animated experience.

## ✨ Features

### 🎅 Secret Santa
- **Separate Groups**: Men's and Women's groups draw independently
- **One-Time Reveal**: Click to reveal your Secret Santa assignment (persistent & memorable)
- **Smart Assignment**: Automatic random assignment ensures everyone gets someone

### 🗳️ Most Likely To... Voting
- **Gradual Release**: New questions unlock every 2-3 days leading up to Christmas
- **Real-time Results**: See who's winning each category
- **Leaderboard**: Track the "Christmas Champions" with overall wins
- **Teen Elf Power**: Teens can submit custom voting questions

### 🎁 Wish Lists
- **Personal Lists**: Everyone can create and manage their own wish list
- **Priority Levels**: 🔥 Must Have, ⭐ Would Love, 💭 Nice to Have
- **Links & Details**: Add product links and descriptions
- **Secret Santa Helper**: Quickly view your Secret Santa target's wish list

### 💬 Family Chat
- **Real-time Messaging**: Instant chat with the whole family
- **Festive Design**: Beautiful, colorful message bubbles
- **Teen Elf Power**: Send anonymous "Secret Elf Messages"

### 🦌 Reindeer Dog Characters
- **Bodhi the Wise Reindeer** 🦌✨ - Zen and philosophical
- **Jasper the Mischievous Reindeer** 🦌😈 - Cheeky and funny
- **Oki the Enthusiastic Reindeer** 🦌🎉 - Overly excited about everything
- Random pop-ups with hilarious quotes throughout the experience

### 🎨 Beautiful Design
- Snowfall animations
- Christmas color gradients
- Smooth transitions and animations
- Responsive design (mobile, tablet, desktop)
- Festive scrollbars and UI elements

## 👥 Family Roles

- **Adults** (Rob, Patricia, Alice, Josh, Trevor, Andy, Shanna, Tara, Leya)
  - Full Secret Santa participants
  - Can vote, chat, and create wish lists

- **Christmas Elves** (Liam & Samira - Teens)
  - Special elf powers and badges
  - Can submit custom voting questions
  - Can send secret messages
  - No Secret Santa participation

- **Mischief Makers** (Otto, Tristan, Willa - Toddlers)
  - Cute observer profiles
  - No interactive features

- **Little One** (Hannah - Baby)
  - Adorable presence in the app

## 🚀 Tech Stack

- **Frontend**: Next.js 14 (App Router) + TypeScript
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Database**: Supabase (PostgreSQL)
- **Real-time**: Supabase Realtime
- **Deployment**: Vercel
- **Date Handling**: date-fns
- **Icons**: Lucide React

## 📋 Setup Instructions

### Prerequisites
- Node.js 18+ installed
- A Supabase account (free tier works great!)
- Git

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd xmas
npm install
```

### 2. Set Up Supabase

Follow the detailed instructions in [`supabase/README.md`](./supabase/README.md):

1. Create a new Supabase project
2. Run the database schema from `supabase/schema.sql`
3. Seed the database with `supabase/seed.sql`
4. Get your API credentials

### 3. Configure Environment Variables

Create a `.env.local` file in the root directory:

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and add your Supabase credentials:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser!

### 5. Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Add environment variables in Vercel dashboard
# Project Settings > Environment Variables
```

## 🎮 How to Use

### For Family Members

1. **Select Your Profile**: Click on your avatar on the home screen
2. **Explore the Dashboard**: Use the tabs to navigate between features
3. **Secret Santa**: Click "Reveal My Person" to see who you're buying for
4. **Vote**: Answer "Most Likely To..." questions about your family
5. **Wish List**: Add items you want for Christmas
6. **Chat**: Send messages to the whole family

### For Teens (Christmas Elves)

You have special powers! Look for the 🧝 badges:
- Submit custom voting questions
- Send anonymous messages to family members

## 🐛 Troubleshooting

### Can't connect to Supabase
- Double-check your `.env.local` file
- Ensure the environment variables are prefixed with `NEXT_PUBLIC_`
- Restart the development server after changing env variables

### Votes or messages not updating in real-time
- Check Supabase dashboard → Database → Replication
- Enable replication for `chat_messages` table

### Secret Santa assignments not working
- Verify the `secret_santa_assignments` table exists
- Check that users have the correct `group_type` in the database

## 📝 Database Schema

Key tables:
- `users` - Family member profiles
- `secret_santa_assignments` - Who gives to whom
- `voting_questions` - "Most Likely To" questions
- `votes` - User votes on questions
- `wish_list_items` - Christmas wish lists
- `chat_messages` - Family chat messages
- `dog_quotes` - Hilarious reindeer dog quotes
- `elf_messages` - Secret messages from teens

See `supabase/schema.sql` for full details.

---

**Merry Christmas! 🎅🎄🎁**
