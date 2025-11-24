'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { useUser } from '@/lib/UserContext';
import { User, VotingQuestion, Vote } from '@/types/database';
import { Trophy, CheckCircle, Clock } from 'lucide-react';

interface VoteResult {
  user: User;
  voteCount: number;
}

export default function Voting() {
  const { currentUser } = useUser();
  const [questions, setQuestions] = useState<VotingQuestion[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [votes, setVotes] = useState<Record<string, string>>({});
  const [results, setResults] = useState<Record<string, VoteResult[]>>({});
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState<'vote' | 'leaderboard'>('vote');

  useEffect(() => {
    if (currentUser) {
      fetchData();
    }
  }, [currentUser]);

  const fetchData = async () => {
    try {
      await Promise.all([
        fetchQuestions(),
        fetchUsers(),
        fetchUserVotes(),
      ]);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchQuestions = async () => {
    const { data, error } = await supabase
      .from('voting_questions')
      .select('*')
      .lte('unlock_date', new Date().toISOString())
      .eq('is_active', true)
      .order('unlock_date', { ascending: false });

    if (error) throw error;
    setQuestions(data || []);

    // Fetch results for each question
    if (data) {
      for (const question of data) {
        await fetchQuestionResults(question.id);
      }
    }
  };

  const fetchUsers = async () => {
    // Only fetch adults and teens for voting
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .in('role', ['adult', 'teen'])
      .order('name');

    if (error) throw error;
    setUsers(data || []);
  };

  const fetchUserVotes = async () => {
    if (!currentUser) return;

    const { data, error } = await supabase
      .from('votes')
      .select('question_id, voted_for_id')
      .eq('voter_id', currentUser.id);

    if (error) throw error;

    const votesMap: Record<string, string> = {};
    data?.forEach(vote => {
      votesMap[vote.question_id] = vote.voted_for_id;
    });
    setVotes(votesMap);
  };

  const fetchQuestionResults = async (questionId: string) => {
    const { data, error } = await supabase
      .from('votes')
      .select('voted_for_id')
      .eq('question_id', questionId);

    if (error) {
      console.error('Error fetching results:', error);
      return;
    }

    // Count votes for each user
    const voteCounts: Record<string, number> = {};
    data?.forEach(vote => {
      voteCounts[vote.voted_for_id] = (voteCounts[vote.voted_for_id] || 0) + 1;
    });

    // Convert to array and sort
    const resultsArray: VoteResult[] = Object.entries(voteCounts)
      .map(([userId, count]) => ({
        user: users.find(u => u.id === userId)!,
        voteCount: count,
      }))
      .filter(r => r.user)
      .sort((a, b) => b.voteCount - a.voteCount);

    setResults(prev => ({ ...prev, [questionId]: resultsArray }));
  };

  const handleVote = async (questionId: string, votedForId: string) => {
    if (!currentUser) return;

    try {
      // Upsert vote
      const { error } = await supabase
        .from('votes')
        .upsert({
          question_id: questionId,
          voter_id: currentUser.id,
          voted_for_id: votedForId,
        }, {
          onConflict: 'question_id,voter_id'
        });

      if (error) throw error;

      // Update local state
      setVotes(prev => ({ ...prev, [questionId]: votedForId }));

      // Refresh results
      await fetchQuestionResults(questionId);
    } catch (error) {
      console.error('Error voting:', error);
    }
  };

  const getOverallLeaderboard = () => {
    const totalWins: Record<string, number> = {};

    Object.values(results).forEach(questionResults => {
      if (questionResults.length > 0) {
        const winner = questionResults[0];
        totalWins[winner.user.id] = (totalWins[winner.user.id] || 0) + 1;
      }
    });

    return Object.entries(totalWins)
      .map(([userId, wins]) => ({
        user: users.find(u => u.id === userId)!,
        wins,
      }))
      .filter(r => r.user)
      .sort((a, b) => b.wins - a.wins);
  };

  if (loading) {
    return (
      <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl p-8 text-center">
        <div className="text-2xl animate-pulse">🗳️ Loading voting questions...</div>
      </div>
    );
  }

  if (currentUser?.role === 'toddler' || currentUser?.role === 'baby') {
    return (
      <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl p-8 text-center">
        <div className="text-6xl mb-4">🎄</div>
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Too Young to Vote!</h2>
        <p className="text-gray-600">But you're still adorable! 💕</p>
      </div>
    );
  }

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl p-8">
      <div className="mb-6">
        <h2 className="text-4xl font-bold text-gray-800 mb-4 text-center">
          🗳️ Most Likely To...
        </h2>

        {/* View Toggle */}
        <div className="flex gap-2 justify-center mb-6">
          <button
            onClick={() => setActiveView('vote')}
            className={`px-6 py-2 rounded-full font-semibold transition-all ${
              activeView === 'vote'
                ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white'
                : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
            }`}
          >
            Vote
          </button>
          <button
            onClick={() => setActiveView('leaderboard')}
            className={`px-6 py-2 rounded-full font-semibold transition-all ${
              activeView === 'leaderboard'
                ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white'
                : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
            }`}
          >
            <Trophy size={18} className="inline mr-2" />
            Leaderboard
          </button>
        </div>
      </div>

      {activeView === 'vote' ? (
        <div className="space-y-6">
          {questions.length === 0 ? (
            <div className="text-center py-12">
              <Clock size={48} className="mx-auto mb-4 text-gray-400" />
              <p className="text-gray-600">No questions unlocked yet! Check back soon! 🎄</p>
            </div>
          ) : (
            questions.map((question, index) => (
              <motion.div
                key={question.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6"
              >
                <h3 className="text-xl font-bold text-gray-800 mb-4">
                  {question.question}
                </h3>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 mb-4">
                  {users.map(user => {
                    const isSelected = votes[question.id] === user.id;
                    const voteCount = results[question.id]?.find(r => r.user.id === user.id)?.voteCount || 0;

                    return (
                      <motion.button
                        key={user.id}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleVote(question.id, user.id)}
                        className={`
                          relative p-4 rounded-xl transition-all
                          ${isSelected
                            ? 'bg-gradient-to-br from-green-500 to-blue-600 text-white shadow-lg'
                            : 'bg-white hover:bg-gray-50 text-gray-800'
                          }
                        `}
                      >
                        <div className="text-3xl mb-2">{user.avatar_emoji}</div>
                        <div className="font-semibold text-sm">{user.name}</div>
                        {voteCount > 0 && (
                          <div className="mt-1 text-xs opacity-75">
                            {voteCount} vote{voteCount !== 1 ? 's' : ''}
                          </div>
                        )}
                        {isSelected && (
                          <CheckCircle
                            size={20}
                            className="absolute top-2 right-2"
                          />
                        )}
                      </motion.button>
                    );
                  })}
                </div>

                {/* Show top 3 for this question */}
                {results[question.id] && results[question.id].length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-300">
                    <h4 className="text-sm font-semibold text-gray-600 mb-2">Top Picks:</h4>
                    <div className="flex gap-4">
                      {results[question.id].slice(0, 3).map((result, idx) => (
                        <div key={result.user.id} className="flex items-center gap-2">
                          <span className="text-2xl">
                            {idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉'}
                          </span>
                          <span className="font-semibold">{result.user.name}</span>
                          <span className="text-sm text-gray-600">({result.voteCount})</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            ))
          )}
        </div>
      ) : (
        <div className="max-w-2xl mx-auto">
          <h3 className="text-2xl font-bold text-center mb-6 text-gray-800">
            🏆 Christmas Champions 🏆
          </h3>
          <div className="space-y-3">
            {getOverallLeaderboard().map((entry, index) => (
              <motion.div
                key={entry.user.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`
                  flex items-center gap-4 p-4 rounded-xl
                  ${index === 0 ? 'bg-gradient-to-r from-yellow-400 to-yellow-600 text-white shadow-lg scale-105' :
                    index === 1 ? 'bg-gradient-to-r from-gray-300 to-gray-400 text-gray-800' :
                    index === 2 ? 'bg-gradient-to-r from-orange-400 to-orange-600 text-white' :
                    'bg-white'
                  }
                `}
              >
                <div className="text-3xl font-bold w-8">
                  {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}.`}
                </div>
                <div className="text-4xl">{entry.user.avatar_emoji}</div>
                <div className="flex-1">
                  <div className="font-bold text-xl">{entry.user.name}</div>
                  <div className="text-sm opacity-75">
                    {entry.wins} win{entry.wins !== 1 ? 's' : ''}
                  </div>
                </div>
                {index < 3 && <Trophy size={32} className="opacity-50" />}
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Teen Elf Powers */}
      {currentUser?.role === 'teen' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 bg-gradient-to-r from-green-500 to-red-600 rounded-2xl p-6 text-white"
        >
          <h3 className="text-xl font-bold mb-2">🧝 Elf Power: Create Custom Questions</h3>
          <p className="text-sm mb-4 opacity-90">
            As a Christmas Elf, you can submit custom "Most Likely To" questions!
          </p>
          <button className="bg-white text-green-700 px-6 py-2 rounded-full font-semibold hover:bg-gray-100 transition-colors">
            Submit a Question
          </button>
        </motion.div>
      )}
    </div>
  );
}
