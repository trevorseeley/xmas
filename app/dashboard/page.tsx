'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useUser } from '@/lib/UserContext';
import Snowfall from '@/components/Snowfall';
import SecretSanta from '@/components/SecretSanta';
import Voting from '@/components/Voting';
import WishList from '@/components/WishList';
import Chat from '@/components/Chat';
import ReindeerPopup from '@/components/ReindeerPopup';
import { Gift, Vote, Heart, MessageCircle, LogOut } from 'lucide-react';

type Tab = 'santa' | 'voting' | 'wishlist' | 'chat';

export default function Dashboard() {
  const { currentUser, logout } = useUser();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>('santa');

  useEffect(() => {
    if (!currentUser) {
      router.push('/');
    }
  }, [currentUser, router]);

  if (!currentUser) {
    return null;
  }

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const tabs = [
    { id: 'santa' as Tab, label: 'Secret Santa', icon: Gift },
    { id: 'voting' as Tab, label: 'Voting', icon: Vote },
    { id: 'wishlist' as Tab, label: 'Wish List', icon: Heart },
    { id: 'chat' as Tab, label: 'Chat', icon: MessageCircle },
  ];

  return (
    <>
      <Snowfall />
      <ReindeerPopup />

      <div className="min-h-screen p-4 relative z-10">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl p-6 mb-6"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="text-5xl">{currentUser.avatar_emoji}</div>
                <div>
                  <h1 className="text-3xl font-bold text-gray-800">
                    Welcome, {currentUser.name}! 🎄
                  </h1>
                  {currentUser.role === 'teen' && (
                    <p className="text-sm text-green-600 font-semibold">
                      🧝 Christmas Elf Powers Active
                    </p>
                  )}
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-red-100 hover:bg-red-200 text-red-700 transition-colors"
              >
                <LogOut size={18} />
                <span>Logout</span>
              </button>
            </div>
          </motion.div>

          {/* Tab Navigation */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl p-2 mb-6"
          >
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`
                      relative flex items-center justify-center gap-2 py-4 px-6 rounded-2xl font-semibold transition-all
                      ${isActive
                        ? 'bg-gradient-to-r from-red-500 to-green-600 text-white shadow-lg'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }
                    `}
                  >
                    <Icon size={20} />
                    <span className="hidden sm:inline">{tab.label}</span>
                    {isActive && (
                      <motion.div
                        layoutId="activeTab"
                        className="absolute inset-0 bg-gradient-to-r from-red-500 to-green-600 rounded-2xl -z-10"
                        transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>

          {/* Tab Content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {activeTab === 'santa' && <SecretSanta />}
              {activeTab === 'voting' && <Voting />}
              {activeTab === 'wishlist' && <WishList />}
              {activeTab === 'chat' && <Chat />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </>
  );
}
