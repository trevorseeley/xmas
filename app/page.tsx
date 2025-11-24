'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { User } from '@/types/database';
import { supabase } from '@/lib/supabase';
import { useUser } from '@/lib/UserContext';
import Snowfall from '@/components/Snowfall';

export default function Home() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const { currentUser, setCurrentUser } = useUser();
  const router = useRouter();

  useEffect(() => {
    // If user is already logged in, redirect to dashboard
    if (currentUser) {
      router.push('/dashboard');
      return;
    }

    fetchUsers();
  }, [currentUser, router]);

  const fetchUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .order('name');

      if (error) throw error;
      setUsers(data || []);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUserSelect = (user: User) => {
    setCurrentUser(user);
    router.push('/dashboard');
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'teen':
        return '🧝 Christmas Elf';
      case 'toddler':
        return '🎭 Mischief Maker';
      case 'baby':
        return '👶 Little One';
      default:
        return '';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl animate-pulse">🎄 Loading Christmas magic...</div>
      </div>
    );
  }

  return (
    <>
      <Snowfall />
      <div className="min-h-screen flex items-center justify-center p-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl w-full"
        >
          {/* Header */}
          <div className="text-center mb-12">
            <motion.h1
              className="text-6xl md:text-7xl font-bold mb-4 bg-gradient-to-r from-red-600 via-green-600 to-red-600 bg-clip-text text-transparent"
              animate={{ backgroundPosition: ['0%', '100%', '0%'] }}
              transition={{ duration: 5, repeat: Infinity }}
            >
              🎅 Secret Santa 🎄
            </motion.h1>
            <p className="text-2xl md:text-3xl text-gray-700 font-semibold">
              Family Christmas 2024
            </p>
            <p className="text-lg text-gray-600 mt-2">
              Who are you?
            </p>
          </div>

          {/* User Selection Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {users.map((user, index) => (
              <motion.button
                key={user.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ scale: 1.05, rotate: Math.random() > 0.5 ? 2 : -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleUserSelect(user)}
                className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all border-4 border-red-200 hover:border-green-400"
              >
                <div className="text-6xl mb-3">{user.avatar_emoji}</div>
                <div className="font-bold text-lg text-gray-800">{user.name}</div>
                {getRoleLabel(user.role) && (
                  <div className="text-sm text-gray-600 mt-1">
                    {getRoleLabel(user.role)}
                  </div>
                )}
              </motion.button>
            ))}
          </div>

          {/* Footer */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="text-center mt-12 text-gray-600"
          >
            <p className="text-sm">
              🎁 Secret Santa • 🗳️ Vote on Family Fun • 💬 Family Chat • 🎄 Wish Lists
            </p>
          </motion.div>
        </motion.div>
      </div>
    </>
  );
}
