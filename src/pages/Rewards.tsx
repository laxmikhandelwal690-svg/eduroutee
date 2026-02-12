import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Gift, Star, Trophy, Lock, Check, ExternalLink } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface Reward {
  _id: string;
  title: string;
  description: string;
  discount: string;
  partner: string;
  imageUrl: string;
  requiredPoints: number;
  category: string;
  expiresAt: string;
}

export default function Rewards() {
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const { user } = useAuth();

  useEffect(() => {
    fetchRewards();
  }, [categoryFilter]);

  const fetchRewards = async () => {
    try {
      const params = categoryFilter !== 'all' ? `?category=${categoryFilter}` : '';
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/rewards${params}`);
      const data = await res.json();
      setRewards(data);
    } catch (error) {
      console.error('Failed to fetch rewards:', error);
    } finally {
      setLoading(false);
    }
  };

  const userPoints = user?.points ?? 0;
  const categories = ['all', 'Courses', 'Workshops', 'Products', 'Services'];

  const handleClaim = async (rewardId: string) => {
    if (userPoints < rewards.find(r => r._id === rewardId)?.requiredPoints ?? 0) {
      alert('Not enough points to claim this reward!');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/rewards/${rewardId}/claim`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        alert('Reward claimed successfully! Check your email for the voucher.');
      } else {
        const data = await res.json();
        alert(data.message || 'Failed to claim reward');
      }
    } catch (error) {
      console.error('Failed to claim reward:', error);
      alert('Failed to claim reward. Please try again.');
    }
  };

  const getRewardColor = (category: string) => {
    switch (category) {
      case 'Courses': return 'from-blue-600 to-cyan-600';
      case 'Workshops': return 'from-purple-600 to-pink-600';
      case 'Products': return 'from-green-600 to-emerald-600';
      case 'Services': return 'from-amber-600 to-orange-600';
      default: return 'from-indigo-600 to-purple-600';
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <Gift className="w-10 h-10 text-purple-400" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
              Rewards & Achievements
            </h1>
          </div>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Redeem your hard-earned points for exclusive rewards from our partners
          </p>
        </motion.div>

        {/* User Points */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-indigo-900/50 to-purple-900/50 rounded-2xl p-6 mb-8 border border-indigo-500/30"
        >
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-indigo-600 rounded-xl">
                <Star className="w-6 h-6" />
              </div>
              <div>
                <p className="text-slate-400 text-sm">Your Points Balance</p>
                <p className="text-3xl font-bold">{userPoints}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-slate-400 text-sm">How to earn more?</p>
              <ul className="text-sm text-slate-300 mt-1">
                <li>Complete roadmap tasks: +10 pts each</li>
                <li>Pass assessments: +50-100 pts</li>
                <li>Daily login streak: +5 pts/day</li>
              </ul>
            </div>
          </div>
        </motion.div>

        {/* Category Filter */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setCategoryFilter(category)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                categoryFilter === category
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {category === 'all' ? 'All Rewards' : category}
            </button>
          ))}
        </div>

        {/* Rewards Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-slate-800/50 rounded-2xl h-80 animate-pulse" />
            ))}
          </div>
        ) : rewards.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <Gift className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-400 mb-2">No rewards available</h3>
            <p className="text-slate-500">Check back later for new rewards</p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {rewards.map((reward, index) => {
              const canClaim = userPoints >= reward.requiredPoints;
              return (
                <motion.div
                  key={reward._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`bg-slate-800/50 backdrop-blur-sm rounded-2xl overflow-hidden border border-slate-700/50 transition-all ${
                    !canClaim ? 'opacity-60' : 'hover:border-indigo-500/50'
                  }`}
                >
                  <div className={`h-32 bg-gradient-to-br ${getRewardColor(reward.category)} relative`}>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Gift className="w-12 h-12 text-white/50" />
                    </div>
                    <div className="absolute top-4 right-4">
                      <span className="px-3 py-1 bg-white/20 rounded-full text-sm font-medium backdrop-blur-sm">
                        {reward.discount}
                      </span>
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-lg font-semibold mb-1">{reward.title}</h3>
                        <p className="text-sm text-slate-400">{reward.partner}</p>
                      </div>
                    </div>

                    <p className="text-slate-400 text-sm mb-4 line-clamp-2">
                      {reward.description}
                    </p>

                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <Star className="w-4 h-4 text-yellow-400" />
                        <span className="font-bold">{reward.requiredPoints} pts</span>
                      </div>
                      {reward.expiresAt && (
                        <span className="text-xs text-slate-500">
                          Expires: {new Date(reward.expiresAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>

                    <button
                      onClick={() => handleClaim(reward._id)}
                      disabled={!canClaim}
                      className={`w-full py-3 rounded-xl font-medium transition-all flex items-center justify-center gap-2 ${
                        canClaim
                          ? 'bg-indigo-600 hover:bg-indigo-700'
                          : 'bg-slate-700 cursor-not-allowed'
                      }`}
                    >
                      {canClaim ? (
                        <>
                          <Check className="w-4 h-4" />
                          Claim Reward
                        </>
                      ) : (
                        <>
                          <Lock className="w-4 h-4" />
                          Need {reward.requiredPoints - userPoints} more points
                        </>
                      )}
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Top Performers */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-12"
        >
          <div className="flex items-center justify-center gap-2 mb-6">
            <Trophy className="w-6 h-6 text-yellow-400" />
            <h2 className="text-2xl font-bold">Top Performers This Month</h2>
          </div>
          <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700/50">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { name: 'Aisha Patel', points: 2450, badge: '🥇' },
                { name: 'Raj Kumar', points: 2180, badge: '🥈' },
                { name: 'Sneha Reddy', points: 1920, badge: '🥉' },
              ].map((performer, index) => (
                <div
                  key={performer.name}
                  className={`text-center p-4 rounded-xl ${
                    index === 0 ? 'bg-yellow-500/10 border border-yellow-500/30' :
                    index === 1 ? 'bg-gray-400/10 border border-gray-400/30' :
                    'bg-amber-600/10 border border-amber-600/30'
                  }`}
                >
                  <span className="text-3xl mb-2 block">{performer.badge}</span>
                  <p className="font-semibold">{performer.name}</p>
                  <p className="text-indigo-400 font-bold">{performer.points} pts</p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
