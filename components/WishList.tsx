'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { useUser } from '@/lib/UserContext';
import { User, WishListItem, SecretSantaAssignment } from '@/types/database';
import { Plus, Trash2, ExternalLink, Star } from 'lucide-react';

export default function WishList() {
  const { currentUser } = useUser();
  const [users, setUsers] = useState<User[]>([]);
  const [wishLists, setWishLists] = useState<Record<string, WishListItem[]>>({});
  const [mySecretSantaTarget, setMySecretSantaTarget] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newItem, setNewItem] = useState({
    item_name: '',
    description: '',
    url: '',
    priority: 2,
  });

  useEffect(() => {
    if (currentUser) {
      fetchData();
    }
  }, [currentUser]);

  const fetchData = async () => {
    try {
      await Promise.all([
        fetchUsers(),
        fetchAllWishLists(),
        fetchMySecretSantaTarget(),
      ]);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .in('role', ['adult', 'teen'])
      .order('name');

    if (error) throw error;
    setUsers(data || []);

    // Set current user as selected by default
    if (currentUser && data) {
      setSelectedUser(data.find(u => u.id === currentUser.id) || data[0]);
    }
  };

  const fetchAllWishLists = async () => {
    const { data, error } = await supabase
      .from('wish_list_items')
      .select('*')
      .order('priority', { ascending: true });

    if (error) throw error;

    // Group by user
    const grouped: Record<string, WishListItem[]> = {};
    data?.forEach(item => {
      if (!grouped[item.user_id]) {
        grouped[item.user_id] = [];
      }
      grouped[item.user_id].push(item);
    });

    setWishLists(grouped);
  };

  const fetchMySecretSantaTarget = async () => {
    if (!currentUser) return;

    const { data, error } = await supabase
      .from('secret_santa_assignments')
      .select('receiver_id')
      .eq('giver_id', currentUser.id)
      .eq('revealed', true)
      .single();

    if (error && error.code !== 'PGRST116') {
      console.error('Error fetching Secret Santa target:', error);
      return;
    }

    if (data) {
      const { data: receiver, error: receiverError } = await supabase
        .from('users')
        .select('*')
        .eq('id', data.receiver_id)
        .single();

      if (!receiverError && receiver) {
        setMySecretSantaTarget(receiver);
      }
    }
  };

  const handleAddItem = async () => {
    if (!currentUser || !newItem.item_name.trim()) return;

    try {
      const { error } = await supabase
        .from('wish_list_items')
        .insert({
          user_id: currentUser.id,
          ...newItem,
        });

      if (error) throw error;

      // Reset form
      setNewItem({
        item_name: '',
        description: '',
        url: '',
        priority: 2,
      });
      setShowAddForm(false);

      // Refresh wish lists
      await fetchAllWishLists();
    } catch (error) {
      console.error('Error adding item:', error);
    }
  };

  const handleDeleteItem = async (itemId: string) => {
    try {
      const { error } = await supabase
        .from('wish_list_items')
        .delete()
        .eq('id', itemId);

      if (error) throw error;

      // Refresh wish lists
      await fetchAllWishLists();
    } catch (error) {
      console.error('Error deleting item:', error);
    }
  };

  const getPriorityLabel = (priority: number) => {
    switch (priority) {
      case 1: return '🔥 Must Have';
      case 2: return '⭐ Would Love';
      case 3: return '💭 Nice to Have';
      default: return '';
    }
  };

  const getPriorityColor = (priority: number) => {
    switch (priority) {
      case 1: return 'from-red-500 to-orange-600';
      case 2: return 'from-blue-500 to-purple-600';
      case 3: return 'from-gray-400 to-gray-600';
      default: return 'from-gray-400 to-gray-600';
    }
  };

  if (loading) {
    return (
      <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl p-8 text-center">
        <div className="text-2xl animate-pulse">🎁 Loading wish lists...</div>
      </div>
    );
  }

  if (currentUser?.role === 'toddler' || currentUser?.role === 'baby') {
    return (
      <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl p-8 text-center">
        <div className="text-6xl mb-4">🎄</div>
        <h2 className="text-3xl font-bold text-gray-800 mb-2">So Cute!</h2>
        <p className="text-gray-600">Your wish list is managed by the grown-ups! 💕</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Sidebar - User Selection */}
      <div className="lg:col-span-1">
        <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl p-6 sticky top-4">
          <h3 className="text-2xl font-bold text-gray-800 mb-4">Family Members</h3>

          {/* Highlight Secret Santa target */}
          {mySecretSantaTarget && (
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="mb-4 p-3 bg-gradient-to-r from-red-500 to-green-600 rounded-xl text-white"
            >
              <div className="text-xs font-semibold mb-1">🎅 Your Secret Santa:</div>
              <button
                onClick={() => setSelectedUser(mySecretSantaTarget)}
                className="w-full text-left font-bold hover:opacity-80 transition-opacity"
              >
                {mySecretSantaTarget.avatar_emoji} {mySecretSantaTarget.name}
              </button>
            </motion.div>
          )}

          <div className="space-y-2">
            {users.map(user => (
              <button
                key={user.id}
                onClick={() => setSelectedUser(user)}
                className={`
                  w-full p-3 rounded-xl transition-all text-left flex items-center gap-3
                  ${selectedUser?.id === user.id
                    ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg'
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-800'
                  }
                `}
              >
                <span className="text-2xl">{user.avatar_emoji}</span>
                <span className="font-semibold">{user.name}</span>
                {wishLists[user.id]?.length > 0 && (
                  <span className="ml-auto text-sm opacity-75">
                    {wishLists[user.id].length} items
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content - Wish List */}
      <div className="lg:col-span-2">
        <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl p-8">
          {selectedUser && (
            <>
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <span className="text-5xl">{selectedUser.avatar_emoji}</span>
                  <div>
                    <h2 className="text-3xl font-bold text-gray-800">
                      {selectedUser.id === currentUser?.id ? 'My Wish List' : `${selectedUser.name}'s Wish List`}
                    </h2>
                    <p className="text-gray-600">
                      {selectedUser.id === currentUser?.id
                        ? 'Let everyone know what you want for Christmas!'
                        : 'See what they would love to receive'}
                    </p>
                  </div>
                </div>

                {selectedUser.id === currentUser?.id && (
                  <button
                    onClick={() => setShowAddForm(!showAddForm)}
                    className="bg-gradient-to-r from-green-500 to-red-600 text-white px-6 py-3 rounded-full font-semibold flex items-center gap-2 hover:shadow-lg transition-all"
                  >
                    <Plus size={20} />
                    Add Item
                  </button>
                )}
              </div>

              {/* Add Item Form */}
              {showAddForm && selectedUser.id === currentUser?.id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  className="mb-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6"
                >
                  <h3 className="font-bold text-lg mb-4">Add a New Item</h3>
                  <div className="space-y-4">
                    <input
                      type="text"
                      placeholder="Item name *"
                      value={newItem.item_name}
                      onChange={(e) => setNewItem({ ...newItem, item_name: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border-2 border-gray-300 focus:border-blue-500 outline-none"
                    />
                    <textarea
                      placeholder="Description (optional)"
                      value={newItem.description}
                      onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border-2 border-gray-300 focus:border-blue-500 outline-none resize-none"
                      rows={3}
                    />
                    <input
                      type="url"
                      placeholder="Link (optional)"
                      value={newItem.url}
                      onChange={(e) => setNewItem({ ...newItem, url: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border-2 border-gray-300 focus:border-blue-500 outline-none"
                    />
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Priority
                      </label>
                      <div className="flex gap-2">
                        {[1, 2, 3].map(priority => (
                          <button
                            key={priority}
                            onClick={() => setNewItem({ ...newItem, priority })}
                            className={`
                              flex-1 py-2 px-4 rounded-lg font-semibold transition-all
                              ${newItem.priority === priority
                                ? `bg-gradient-to-r ${getPriorityColor(priority)} text-white`
                                : 'bg-gray-200 text-gray-600'
                              }
                            `}
                          >
                            {getPriorityLabel(priority)}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={handleAddItem}
                        disabled={!newItem.item_name.trim()}
                        className="flex-1 bg-green-600 text-white py-2 rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Add to List
                      </button>
                      <button
                        onClick={() => setShowAddForm(false)}
                        className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg font-semibold hover:bg-gray-400 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Wish List Items */}
              <div className="space-y-4">
                {!wishLists[selectedUser.id] || wishLists[selectedUser.id].length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <div className="text-6xl mb-4">🎁</div>
                    <p>No items in this wish list yet!</p>
                    {selectedUser.id === currentUser?.id && (
                      <p className="text-sm mt-2">Click "Add Item" to get started!</p>
                    )}
                  </div>
                ) : (
                  wishLists[selectedUser.id].map((item, index) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-2xl p-6"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-xl font-bold text-gray-800">{item.item_name}</h3>
                            <span className={`text-xs px-3 py-1 rounded-full bg-gradient-to-r ${getPriorityColor(item.priority)} text-white font-semibold`}>
                              {getPriorityLabel(item.priority)}
                            </span>
                          </div>
                          {item.description && (
                            <p className="text-gray-600 mb-2">{item.description}</p>
                          )}
                          {item.url && (
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 text-sm font-semibold"
                            >
                              <ExternalLink size={16} />
                              View Link
                            </a>
                          )}
                        </div>
                        {selectedUser.id === currentUser?.id && (
                          <button
                            onClick={() => handleDeleteItem(item.id)}
                            className="ml-4 p-2 text-red-500 hover:bg-red-100 rounded-lg transition-colors"
                          >
                            <Trash2 size={20} />
                          </button>
                        )}
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
