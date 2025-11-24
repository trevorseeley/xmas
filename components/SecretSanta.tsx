'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { useUser } from '@/lib/UserContext';
import { User, SecretSantaAssignment } from '@/types/database';
import { Gift, Eye } from 'lucide-react';

export default function SecretSanta() {
  const { currentUser } = useUser();
  const [assignment, setAssignment] = useState<SecretSantaAssignment | null>(null);
  const [receiver, setReceiver] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [revealing, setRevealing] = useState(false);

  useEffect(() => {
    if (currentUser) {
      checkAssignment();
    }
  }, [currentUser]);

  const checkAssignment = async () => {
    if (!currentUser) return;

    // Only adults participate in Secret Santa
    if (currentUser.group_type === 'none') {
      setLoading(false);
      return;
    }

    try {
      // Check if user already has an assignment
      const { data: existingAssignment, error: fetchError } = await supabase
        .from('secret_santa_assignments')
        .select('*')
        .eq('giver_id', currentUser.id)
        .single();

      if (fetchError && fetchError.code !== 'PGRST116') {
        throw fetchError;
      }

      if (existingAssignment) {
        setAssignment(existingAssignment);

        // If already revealed, fetch the receiver info
        if (existingAssignment.revealed) {
          await fetchReceiver(existingAssignment.receiver_id);
        }
      } else {
        // Check if assignments exist for this group
        const { data: allUsers } = await supabase
          .from('users')
          .select('*')
          .eq('group_type', currentUser.group_type);

        const { data: existingAssignments } = await supabase
          .from('secret_santa_assignments')
          .select('giver_id')
          .in('giver_id', allUsers?.map(u => u.id) || []);

        // If no assignments exist yet for this group, create them all
        if (!existingAssignments || existingAssignments.length === 0) {
          await createAssignmentsForGroup(currentUser.group_type);
          await checkAssignment(); // Recursive call to get the new assignment
        }
      }
    } catch (error) {
      console.error('Error checking assignment:', error);
    } finally {
      setLoading(false);
    }
  };

  const createAssignmentsForGroup = async (groupType: string) => {
    try {
      // Get all users in this group
      const { data: groupUsers, error: usersError } = await supabase
        .from('users')
        .select('*')
        .eq('group_type', groupType);

      if (usersError) throw usersError;
      if (!groupUsers || groupUsers.length < 2) return;

      // Shuffle the users to create random assignments
      const shuffled = [...groupUsers];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }

      // Create assignments in a circle (each person gives to the next)
      const assignments = shuffled.map((giver, index) => ({
        giver_id: giver.id,
        receiver_id: shuffled[(index + 1) % shuffled.length].id,
        revealed: false,
      }));

      const { error: insertError } = await supabase
        .from('secret_santa_assignments')
        .insert(assignments);

      if (insertError) throw insertError;
    } catch (error) {
      console.error('Error creating assignments:', error);
    }
  };

  const fetchReceiver = async (receiverId: string) => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', receiverId)
        .single();

      if (error) throw error;
      setReceiver(data);
    } catch (error) {
      console.error('Error fetching receiver:', error);
    }
  };

  const handleReveal = async () => {
    if (!assignment || revealing) return;

    setRevealing(true);

    try {
      // Update assignment as revealed
      const { error: updateError } = await supabase
        .from('secret_santa_assignments')
        .update({ revealed: true, revealed_at: new Date().toISOString() })
        .eq('id', assignment.id);

      if (updateError) throw updateError;

      // Fetch receiver info
      await fetchReceiver(assignment.receiver_id);

      setAssignment({ ...assignment, revealed: true });
    } catch (error) {
      console.error('Error revealing assignment:', error);
    } finally {
      setRevealing(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl p-8 text-center">
        <div className="text-2xl animate-pulse">🎁 Loading Secret Santa...</div>
      </div>
    );
  }

  if (currentUser?.group_type === 'none') {
    return (
      <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl p-8 text-center">
        <div className="text-6xl mb-4">🎄</div>
        <h2 className="text-3xl font-bold text-gray-800 mb-2">
          {currentUser.role === 'teen' ? '🧝 Elf Observer' : '👀 Observer Mode'}
        </h2>
        <p className="text-gray-600">
          {currentUser.role === 'teen'
            ? "You're not participating in Secret Santa, but you have special elf powers in the other tabs!"
            : "You're not participating in Secret Santa this year, but enjoy the festivities!"}
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl p-8">
      <div className="text-center mb-8">
        <h2 className="text-4xl font-bold text-gray-800 mb-2">
          🎅 Secret Santa Assignment
        </h2>
        <p className="text-gray-600">
          You're in the <span className="font-semibold capitalize">{currentUser?.group_type}'s</span> group
        </p>
      </div>

      {!assignment?.revealed ? (
        <motion.div
          className="max-w-md mx-auto"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <div className="bg-gradient-to-br from-red-500 to-green-600 rounded-2xl p-8 text-white text-center shadow-2xl">
            <Gift size={64} className="mx-auto mb-4" />
            <h3 className="text-2xl font-bold mb-4">
              Ready to discover who you're buying for?
            </h3>
            <p className="mb-6 opacity-90">
              Click the button below to reveal your Secret Santa assignment!
            </p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleReveal}
              disabled={revealing}
              className="bg-white text-red-600 px-8 py-4 rounded-full font-bold text-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50 flex items-center gap-2 mx-auto"
            >
              <Eye size={24} />
              {revealing ? 'Revealing...' : 'Reveal My Person!'}
            </motion.button>
          </div>
        </motion.div>
      ) : receiver ? (
        <motion.div
          className="max-w-md mx-auto"
          initial={{ opacity: 0, rotateY: -90 }}
          animate={{ opacity: 1, rotateY: 0 }}
          transition={{ duration: 0.6, type: 'spring' }}
        >
          <div className="bg-gradient-to-br from-green-500 to-red-600 rounded-2xl p-8 text-white text-center shadow-2xl">
            <div className="text-8xl mb-4">{receiver.avatar_emoji}</div>
            <h3 className="text-3xl font-bold mb-2">You're buying for...</h3>
            <p className="text-5xl font-bold mb-6">{receiver.name}!</p>
            <div className="bg-white/20 rounded-xl p-4 backdrop-blur-sm">
              <p className="text-sm mb-2">💡 Pro Tip:</p>
              <p className="text-sm opacity-90">
                Check their wish list in the Wish List tab to see what they'd love to receive!
              </p>
            </div>
          </div>
        </motion.div>
      ) : null}
    </div>
  );
}
