# Supabase Setup Instructions

## Step 1: Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Sign in or create an account
3. Click "New Project"
4. Fill in the project details:
   - **Name**: Secret Santa Christmas
   - **Database Password**: (choose a strong password)
   - **Region**: Choose closest to your location
5. Wait for the project to be created (takes ~2 minutes)

## Step 2: Run the Database Schema

1. In your Supabase project dashboard, go to the **SQL Editor** (left sidebar)
2. Click "New Query"
3. Copy the entire contents of `schema.sql` and paste it into the editor
4. Click "Run" or press `Cmd/Ctrl + Enter`
5. You should see "Success. No rows returned"

## Step 3: Seed the Database

1. In the SQL Editor, create another new query
2. Copy the entire contents of `seed.sql` and paste it into the editor
3. Click "Run"
4. You should see confirmation that the data was inserted

## Step 4: Get Your API Credentials

1. Go to **Project Settings** (gear icon in left sidebar)
2. Click on **API** in the settings menu
3. You'll need two values:
   - **Project URL** (looks like: `https://xxxxx.supabase.co`)
   - **anon public** key (under "Project API keys")

## Step 5: Configure Environment Variables

1. In your project root, create a `.env.local` file
2. Add the following:

```bash
NEXT_PUBLIC_SUPABASE_URL=your_project_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
```

3. Replace the values with your actual credentials from Step 4
4. Save the file

## Step 6: Start the Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) and enjoy! 🎄

## Optional: Enable Realtime for Chat

1. In Supabase dashboard, go to **Database** → **Replication**
2. Find the `chat_messages` table
3. Enable replication for INSERT, UPDATE, DELETE
4. Do the same for `elf_messages` if you want real-time notifications

## Troubleshooting

- **Can't connect to Supabase**: Double-check your environment variables
- **Permission errors**: Make sure Row Level Security policies are set up correctly
- **Data not showing**: Verify the seed script ran successfully in the SQL Editor
