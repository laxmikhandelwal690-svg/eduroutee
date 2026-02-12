import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Medal, Crown, TrendingUp, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface LeaderboardUser {
  _id: string;
  name: string;
  points: number;
  level: string;
  rank: number;
}

export default function Leaderboard() {
  const [users, setUsers] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeFilter, setTimeFilter] = useState('all');
  const { user: currentUser } = useAuth();

  useEffect(() => {
    fetchLeaderboard();
  }, [timeFilter]);

  const fetchLeaderboard = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/leaderboard?period=${timeFilter}`);
      const data = await res.json();
      setUsers(data);
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="w-6 h-6 text-yellow-400" />;
    if (rank === 2) return <Medal className="w-6 h-6 text-gray-300" />;
    if (rank === 3) return <Medal className="w-6 h-6 text-amber-600" />;
    return <span className="text-lg font-bold text-slate-400">#{rank}</span>;
  };

  const getRankBg = (rank: number) => {
    if (rank === 1) return 'from-yellow-500/20 to-amber-500/20 border-yellow-500/50';
    if (rank === 2) return 'from-gray-400/20 to-slate-400/20 border-gray-400/50';
    if (rank === 3) return 'from-amber-600/20 to-orange-600/20 border-amber-600/50';
    return '';
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white pt-20 pb-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <Trophy className="w-10 h-10 text-yellow-400" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
              Leaderboard
            </h1>
          </div>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Top learners ranked by points from roadmaps, assessments, and daily activity
          </p>
        </motion.div>

        {/* Time Filter */}
        <div className="flex justify-center gap-2 mb-8">
          {['all', 'weekly', 'monthly'].map((period) => (
            <button
              key={period}
              onClick={() => setTimeFilter(period)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                timeFilter === period
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {period === 'all' ? 'All Time' : period.charAt(0).toUpperCase() + period.slice(1)}
            </button>
          ))}
        </div>

        {/* Your Rank */}
        {currentUser && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-r from-indigo-900/50 to-purple-900/50 rounded-2xl p-6 mb-8 border border-indigo-500/30"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-indigo-600 rounded-full flex items-center justify-center">
                  <User className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-slate-400 text-sm">Your Rank</p>
                  <p className="text-2xl font-bold">#{users.findIndex(u => u._id === currentUser._id) + 1 || 'N/A'}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-slate-400 text-sm">Total Points</p>
                <p className="text-2xl font-bold text-indigo-400">{currentUser.points || 0}</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Top 3 Podium */}
        {!loading && users.length >= 3 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-center items-end gap-4 mb-8"
          >
            {/* 2nd Place */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className={`text-center p-6 rounded-2xl bg-gradient-to-t ${getRankBg(2)} border`}
            >
              <div className="w-16 h-16 bg-gray-400 rounded-full mx-auto mb-3 flex items-center justify-center text-2xl font-bold text-slate-900">
                {users[1]?.name.charAt(0)}
              </div>
              <p className="font-semibold mb-1">{users[1]?.name}</p>
              <p className="text-yellow-400 font-bold">{users[1]?.points} pts</p>
              <div className="mt-3 flex justify-center">
                <Medal className="w-8 h-8 text-gray-300" />
              </div>
            </motion.div>

            {/* 1st Place */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className={`text-center p-6 rounded-2xl bg-gradient-to-t ${getRankBg(1)} border -mt-8 scale-110`}
            >
              <div className="w-20 h-20 bg-yellow-400 rounded-full mx-auto mb-3 flex items-center justify-center text-3xl font-bold text-slate-900">
                {users[0]?.name.charAt(0)}
              </div>
              <p className="font-semibold mb-1">{users[0]?.name}</p>
              <p className="text-yellow-400 font-bold">{users[0]?.points} pts</p>
              <div className="mt-3 flex justify-center">
                <Crown className="w-10 h-10 text-yellow-400" />
              </div>
            </motion.div>

            {/* 3rd Place */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
              className={`text-center p-6 rounded-2xl bg-gradient-to-t ${getRankBg(3)} border`}
            >
              <div className="w-16 h-16 bg-amber-600 rounded-full mx-auto mb-3 flex items-center justify-center text-2xl font-bold text-slate-900">
                {users[2]?.name.charAt(0)}
              </div>
              <p className="font-semibold mb-1">{users[2]?.name}</p>
              <p className="text-yellow-400 font-bold">{users[2]?.points} pts</p>
              <div className="mt-3 flex justify-center">
                <Medal className="w-8 h-8 text-amber-600" />
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Leaderboard List */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
              <div key={i} className="bg-slate-800/50 rounded-2xl h-20 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {users.map((user, index) => (
              <motion.div
                key={user._id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`flex items-center gap-4 p-4 rounded-2xl bg-slate-800/50 border ${
                  user._id === currentUser?._id ? 'border-indigo-500/50 bg-indigo-900/20' : 'border-slate-700/50'
                }`}
              >
                <div className="w-10 flex justify-center">
                  {getRankIcon(user.rank || index + 1)}
                </div>
                <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-full flex items-center justify-center font-bold">
                  {user.name.charAt(0)}
                </div>
                <div className="flex-1">
                  <p className="font-medium">{user.name}</p>
                  <p className="text-sm text-slate-400 capitalize">{user.level || 'Beginner'}</p>
                </div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-green-400" />
                  <span className="font-bold text-indigo-400">{user.points} pts</span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
