import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, Trophy, Target, Flame, ChevronRight, Calendar } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface RoadmapProgress {
  roleId: string;
  completedTasks: string[];
  currentModule: number;
}

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [roadmapProgress, setRoadmapProgress] = useState<RoadmapProgress[]>([]);
  const [stats, setStats] = useState({
    completedTasks: 0,
    totalPoints: 0,
    assessmentsTaken: 0,
    streak: 0,
  });

  useEffect(() => {
    if (user) {
      fetchProgress();
      fetchStats();
    }
  }, [user]);

  const fetchProgress = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/users/progress`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setRoadmapProgress(data.roadmapProgress || []);
    } catch (error) {
      console.error('Failed to fetch progress:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/users/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setStats({
        completedTasks: data.roadmapProgress?.reduce((acc: number, rp: RoadmapProgress) => acc + rp.completedTasks.length, 0) || 0,
        totalPoints: data.points || 0,
        assessmentsTaken: 12,
        streak: 7,
      });
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const quickLinks = [
    { title: 'Continue Learning', icon: BookOpen, path: '/roadmaps', color: 'from-indigo-600 to-purple-600' },
    { title: 'Take Assessment', icon: Target, path: '/assessments', color: 'from-cyan-600 to-blue-600' },
    { title: 'Leaderboard', icon: Trophy, path: '/leaderboard', color: 'from-amber-600 to-orange-600' },
    { title: 'Find Internships', icon: Calendar, path: '/internships', color: 'from-green-600 to-emerald-600' },
  ];

  const roadmapLinks = [
    { id: 'frontend-dev', title: 'Frontend Developer', progress: 65 },
    { id: 'backend-dev', title: 'Backend Developer', progress: 40 },
    { id: 'data-analyst', title: 'Data Analyst', progress: 25 },
    { id: 'cybersecurity', title: 'Cybersecurity', progress: 10 },
  ];

  return (
    <div className="min-h-screen bg-slate-900 text-white pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Welcome Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold mb-2">
            Welcome back, <span className="text-indigo-400">{user?.name || 'Learner'}</span>!
          </h1>
          <p className="text-slate-400">Continue your learning journey where you left off</p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Points', value: stats.totalPoints, icon: Trophy, color: 'from-amber-500 to-orange-500' },
            { label: 'Tasks Done', value: stats.completedTasks, icon: BookOpen, color: 'from-indigo-500 to-purple-500' },
            { label: 'Assessments', value: stats.assessmentsTaken, icon: Target, color: 'from-cyan-500 to-blue-500' },
            { label: 'Day Streak', value: stats.streak, icon: Flame, color: 'from-red-500 to-pink-500' },
          ].map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-slate-800/50 rounded-2xl p-5 border border-slate-700/50"
            >
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center mb-3`}>
                <stat.icon className="w-5 h-5" />
              </div>
              <p className="text-2xl font-bold mb-1">{stat.value}</p>
              <p className="text-sm text-slate-400">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {quickLinks.map((link) => (
              <button
                key={link.title}
                onClick={() => navigate(link.path)}
                className="group p-5 bg-slate-800/50 rounded-2xl border border-slate-700/50 hover:border-indigo-500/50 transition-all"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${link.color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                  <link.icon className="w-6 h-6" />
                </div>
                <p className="font-medium">{link.title}</p>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Active Roadmaps */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Your Roadmaps</h2>
            <button
              onClick={() => navigate('/roadmaps')}
              className="text-indigo-400 hover:text-indigo-300 text-sm flex items-center gap-1"
            >
              View All <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {roadmapLinks.map((roadmap) => (
              <button
                key={roadmap.id}
                onClick={() => navigate(`/roadmaps/${roadmap.id}`)}
                className="group p-5 bg-slate-800/50 rounded-2xl border border-slate-700/50 hover:border-indigo-500/50 transition-all text-left"
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold group-hover:text-indigo-400 transition-colors">{roadmap.title}</h3>
                  <span className="text-sm text-slate-400">{roadmap.progress}%</span>
                </div>
                <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full transition-all"
                    style={{ width: `${roadmap.progress}%` }}
                  />
                </div>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-8"
        >
          <h2 className="text-xl font-semibold mb-4">Recent Activity</h2>
          <div className="bg-slate-800/50 rounded-2xl border border-slate-700/50 overflow-hidden">
            {[
              { action: 'Completed task', item: 'React Hooks Deep Dive', time: '2 hours ago', points: '+10' },
              { action: 'Started assessment', item: 'JavaScript Fundamentals', time: '5 hours ago', points: '' },
              { action: 'Earned badge', item: 'Week Streak Master', time: '1 day ago', points: '+50' },
              { action: 'Applied to internship', item: 'Frontend Developer at TechCorp', time: '2 days ago', points: '' },
            ].map((activity, index) => (
              <div
                key={index}
                className={`flex items-center justify-between p-4 ${index !== 3 ? 'border-b border-slate-700/50' : ''}`}
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-slate-400" />
                  </div>
                  <div>
                    <p className="font-medium">{activity.action}</p>
                    <p className="text-sm text-slate-400">{activity.item}</p>
                  </div>
                </div>
                <div className="text-right">
                  {activity.points && (
                    <span className="text-green-400 font-medium">{activity.points}</span>
                  )}
                  <p className="text-sm text-slate-500">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
