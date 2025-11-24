'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { useUser } from '@/lib/UserContext';
import { ChatMessage, User } from '@/types/database';
import { Send, Sparkles } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface ChatMessageWithUser extends ChatMessage {
  user?: User;
}

export default function Chat() {
  const { currentUser } = useUser();
  const [messages, setMessages] = useState<ChatMessageWithUser[]>([]);
  const [users, setUsers] = useState<Record<string, User>>({});
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (currentUser) {
      fetchUsers();
      fetchMessages();
      subscribeToMessages();
    }
  }, [currentUser]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchUsers = async () => {
    const { data, error } = await supabase
      .from('users')
      .select('*');

    if (error) {
      console.error('Error fetching users:', error);
      return;
    }

    const usersMap: Record<string, User> = {};
    data?.forEach(user => {
      usersMap[user.id] = user;
    });
    setUsers(usersMap);
  };

  const fetchMessages = async () => {
    const { data, error } = await supabase
      .from('chat_messages')
      .select('*')
      .order('created_at', { ascending: true })
      .limit(100);

    if (error) {
      console.error('Error fetching messages:', error);
      return;
    }

    setMessages(data || []);
  };

  const subscribeToMessages = () => {
    const channel = supabase
      .channel('chat_messages')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
        },
        (payload) => {
          setMessages(prev => [...prev, payload.new as ChatMessage]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !newMessage.trim() || sending) return;

    setSending(true);

    try {
      const { error } = await supabase
        .from('chat_messages')
        .insert({
          user_id: currentUser.id,
          message: newMessage.trim(),
        });

      if (error) throw error;

      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setSending(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const getTimeAgo = (timestamp: string) => {
    try {
      return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
    } catch {
      return '';
    }
  };

  if (currentUser?.role === 'toddler' || currentUser?.role === 'baby') {
    return (
      <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl p-8 text-center">
        <div className="text-6xl mb-4">🎄</div>
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Too Little to Chat!</h2>
        <p className="text-gray-600">But you can watch the family chat! 💕</p>
      </div>
    );
  }

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl overflow-hidden flex flex-col" style={{ height: '70vh' }}>
      {/* Header */}
      <div className="bg-gradient-to-r from-red-500 to-green-600 text-white p-6">
        <h2 className="text-3xl font-bold flex items-center gap-3">
          💬 Family Chat
          <Sparkles size={28} className="animate-pulse" />
        </h2>
        <p className="text-sm opacity-90 mt-1">
          Share the Christmas joy with everyone!
        </p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <div className="text-6xl mb-4">💬</div>
            <p>No messages yet! Be the first to say something festive! 🎄</p>
          </div>
        ) : (
          messages.map((message, index) => {
            const user = users[message.user_id];
            const isCurrentUser = message.user_id === currentUser?.id;
            const showAvatar = index === 0 || messages[index - 1].user_id !== message.user_id;

            return (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className={`flex gap-3 ${isCurrentUser ? 'flex-row-reverse' : 'flex-row'}`}
              >
                {/* Avatar */}
                <div className="flex flex-col items-center" style={{ minWidth: '40px' }}>
                  {showAvatar && user && (
                    <div className="text-3xl">{user.avatar_emoji}</div>
                  )}
                </div>

                {/* Message Bubble */}
                <div className={`flex flex-col ${isCurrentUser ? 'items-end' : 'items-start'} max-w-md`}>
                  {showAvatar && user && (
                    <div className="text-xs font-semibold text-gray-600 mb-1 px-2">
                      {user.name}
                      {user.role === 'teen' && ' 🧝'}
                    </div>
                  )}
                  <div
                    className={`
                      rounded-2xl px-4 py-3 shadow-sm
                      ${isCurrentUser
                        ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-tr-sm'
                        : 'bg-gray-100 text-gray-800 rounded-tl-sm'
                      }
                    `}
                  >
                    <p className="break-words whitespace-pre-wrap">{message.message}</p>
                  </div>
                  <div className="text-xs text-gray-500 mt-1 px-2">
                    {getTimeAgo(message.created_at)}
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSendMessage} className="p-4 bg-gray-50 border-t border-gray-200">
        <div className="flex gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a festive message..."
            disabled={sending}
            className="flex-1 px-4 py-3 rounded-full border-2 border-gray-300 focus:border-blue-500 outline-none disabled:opacity-50 disabled:cursor-not-allowed"
          />
          <motion.button
            type="submit"
            disabled={!newMessage.trim() || sending}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="bg-gradient-to-r from-red-500 to-green-600 text-white px-6 py-3 rounded-full font-semibold flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transition-shadow"
          >
            <Send size={20} />
            Send
          </motion.button>
        </div>
      </form>

      {/* Teen Elf Powers */}
      {currentUser?.role === 'teen' && (
        <div className="bg-gradient-to-r from-green-500 to-red-600 text-white p-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-bold text-sm">🧝 Elf Power: Secret Messages</h4>
              <p className="text-xs opacity-90">Send anonymous messages to family members!</p>
            </div>
            <button className="bg-white text-green-700 px-4 py-2 rounded-full font-semibold text-sm hover:bg-gray-100 transition-colors">
              Send Secret Message
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
