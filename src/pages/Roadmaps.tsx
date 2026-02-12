import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Map, Code, Database, Shield, Palette, Brain, ArrowRight, Clock, Star } from 'lucide-react';

interface Roadmap {
  _id: string;
  roleId: string;
  title: string;
  description: string;
  icon: string;
  level: string;
  moduleCount: number;
  taskCount: number;
}

export default function Roadmaps() {
  const [roadmaps, setRoadmaps] = useState<Roadmap[]>([]);
  const [loading, setLoading] = useState(true);
  const [levelFilter, setLevelFilter] = useState('all');
  const navigate = useNavigate();

  useEffect(() => {
    fetchRoadmaps();
  }, [levelFilter]);

  const fetchRoadmaps = async () => {
    try {
      const params = levelFilter !== 'all' ? `?level=${levelFilter}` : '';
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/roadmaps${params}`);
      const data = await res.json();
      setRoadmaps(data);
    } catch (error) {
      console.error('Failed to fetch roadmaps:', error);
    } finally {
      setLoading(false);
    }
  };

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'code': return Code;
      case 'database': return Database;
      case 'shield': return Shield;
      case 'palette': return Palette;
      case 'brain': return Brain;
      default: return Code;
    }
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'Beginner': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'Intermediate': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'Pro': return 'bg-red-500/20 text-red-400 border-red-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const levels = ['all', 'Beginner', 'Intermediate', 'Pro'];

  return (
    <div className="min-h-screen bg-slate-900 text-white pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <Map className="w-10 h-10 text-indigo-400" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
              Learning Roadmaps
            </h1>
          </div>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Follow structured paths to master in-demand skills and accelerate your career
          </p>
        </motion.div>

        {/* Level Filter */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {levels.map((level) => (
            <button
              key={level}
              onClick={() => setLevelFilter(level)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                levelFilter === level
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {level === 'all' ? 'All Levels' : level}
            </button>
          ))}
        </div>

        {/* Roadmaps Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-slate-800/50 rounded-2xl h-72 animate-pulse" />
            ))}
          </div>
        ) : roadmaps.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <Map className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-400 mb-2">No roadmaps found</h3>
            <p className="text-slate-500">Check back later for new roadmaps</p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {roadmaps.map((roadmap, index) => {
              const IconComponent = getIcon(roadmap.icon);
              return (
                <motion.div
                  key={roadmap._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  onClick={() => navigate(`/roadmaps/${roadmap.roleId}`)}
                  className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50 hover:border-indigo-500/50 transition-all cursor-pointer group"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-14 h-14 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center group-hover:scale-110 transition-transform`}>
                      <IconComponent className="w-7 h-7" />
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getLevelColor(roadmap.level)}`}>
                      {roadmap.level}
                    </span>
                  </div>

                  <h3 className="text-lg font-semibold mb-2 group-hover:text-indigo-400 transition-colors">
                    {roadmap.title}
                  </h3>
                  <p className="text-slate-400 text-sm mb-4 line-clamp-2">
                    {roadmap.description}
                  </p>

                  <div className="flex items-center gap-4 text-sm text-slate-400 mb-4">
                    <span className="flex items-center gap-1">
                      <Star className="w-4 h-4" />
                      {roadmap.moduleCount} modules
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {roadmap.taskCount} tasks
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-700/50">
                    <span className="text-sm text-slate-400">Start learning →</span>
                    <ArrowRight className="w-5 h-5 text-indigo-400 group-hover:translate-x-1 transition-transform" />
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
