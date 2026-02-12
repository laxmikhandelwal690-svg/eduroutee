import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, CheckCircle, Circle, ArrowLeft, Video, FileText, Code, Clock, Star } from 'lucide-react';

interface Task {
  id: string;
  title: string;
  type: 'video' | 'article' | 'quiz' | 'project';
  resourceUrl?: string;
  duration: string;
  description: string;
}

interface Module {
  id: string;
  title: string;
  description: string;
  tasks: Task[];
}

interface Roadmap {
  _id: string;
  roleId: string;
  title: string;
  description: string;
  icon: string;
  level: string;
  modules: Module[];
}

export default function RoadmapDetail() {
  const { role } = useParams<{ role: string }>();
  const navigate = useNavigate();
  const [roadmap, setRoadmap] = useState<Roadmap | null>(null);
  const [loading, setLoading] = useState(true);
  const [completedTasks, setCompletedTasks] = useState<string[]>([]);
  const [activeModule, setActiveModule] = useState(0);
  const [videoModal, setVideoModal] = useState<string | null>(null);

  useEffect(() => {
    fetchRoadmap();
    fetchProgress();
  }, [role]);

  const fetchRoadmap = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/roadmaps/${role}`);
      if (res.ok) {
        const data = await res.json();
        setRoadmap(data);
      }
    } catch (error) {
      console.error('Failed to fetch roadmap:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchProgress = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/users/progress`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      const progress = data.roadmapProgress?.find((p: { roleId: string }) => p.roleId === role);
      if (progress) {
        setCompletedTasks(progress.completedTasks || []);
      }
    } catch (error) {
      console.error('Failed to fetch progress:', error);
    }
  };

  const markTaskComplete = async (taskId: string) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login', { state: { from: `/roadmaps/${role}` } });
        return;
      }

      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/roadmaps/${role}/progress`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ taskId }),
      });

      if (res.ok) {
        setCompletedTasks([...completedTasks, taskId]);
      }
    } catch (error) {
      console.error('Failed to update progress:', error);
    }
  };

  const getTaskIcon = (type: string) => {
    switch (type) {
      case 'video': return Video;
      case 'article': return FileText;
      case 'quiz': return Code;
      case 'project': return Code;
      default: return FileText;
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

  const progress = roadmap ? Math.round((completedTasks.length / roadmap.modules.reduce((acc, m) => acc + m.tasks.length, 0)) * 100) : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 pt-20">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-slate-800 rounded w-1/3" />
            <div className="h-4 bg-slate-800 rounded w-2/3" />
            <div className="h-64 bg-slate-800 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!roadmap) {
    return (
      <div className="min-h-screen bg-slate-900 pt-20">
        <div className="max-w-4xl mx-auto px-4 py-16 text-center">
          <h2 className="text-2xl font-bold text-white mb-4">Roadmap not found</h2>
          <button
            onClick={() => navigate('/roadmaps')}
            className="text-indigo-400 hover:text-indigo-300"
          >
            ← Back to Roadmaps
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white pt-20 pb-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <button
            onClick={() => navigate('/roadmaps')}
            className="flex items-center gap-2 text-slate-400 hover:text-white mb-6 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Roadmaps
          </button>

          <div className="flex items-start justify-between flex-wrap gap-4 mb-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getLevelColor(roadmap.level)}`}>
                  {roadmap.level}
                </span>
              </div>
              <h1 className="text-3xl font-bold mb-2">{roadmap.title}</h1>
              <p className="text-slate-400 max-w-xl">{roadmap.description}</p>
            </div>
            <div className="text-right">
              <p className="text-slate-400 text-sm mb-1">Progress</p>
              <p className="text-3xl font-bold text-indigo-400">{progress}%</p>
            </div>
          </div>

          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden mb-8">
            <motion.div
              className="h-full bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </motion.div>

        {/* Modules */}
        <div className="space-y-4">
          {roadmap.modules.map((module, moduleIndex) => (
            <motion.div
              key={module.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: moduleIndex * 0.1 }}
              className="bg-slate-800/50 rounded-2xl border border-slate-700/50 overflow-hidden"
            >
              <button
                onClick={() => setActiveModule(activeModule === moduleIndex ? -1 : moduleIndex)}
                className="w-full p-6 flex items-center justify-between hover:bg-slate-800/50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${
                    moduleIndex < activeModule || completedTasks.some(t => module.tasks.some(mt => mt.id === t))
                      ? 'bg-green-600 text-white'
                      : 'bg-slate-700 text-slate-400'
                  }`}>
                    {moduleIndex + 1}
                  </div>
                  <div className="text-left">
                    <h3 className="font-semibold text-lg">{module.title}</h3>
                    <p className="text-sm text-slate-400">{module.tasks.length} tasks</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-slate-400">
                    {module.tasks.filter(t => completedTasks.includes(t.id)).length}/{module.tasks.length} completed
                  </span>
                </div>
              </button>

              <AnimatePresence>
                {activeModule === moduleIndex && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="px-6 pb-6 border-t border-slate-700/50">
                      <p className="text-slate-400 py-4">{module.description}</p>
                      <div className="space-y-3">
                        {module.tasks.map((task, taskIdx) => {
                          const isCompleted = completedTasks.includes(task.id);
                          const TaskIcon = getTaskIcon(task.type);
                          return (
                            <motion.div
                              key={task.id}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: taskIdx * 0.05 }}
                              className={`p-4 rounded-xl border transition-all ${
                                isCompleted
                                  ? 'bg-green-500/10 border-green-500/30'
                                  : 'bg-slate-900/50 border-slate-700/50 hover:border-indigo-500/50'
                              }`}
                            >
                              <div className="flex items-start gap-4">
                                <button
                                  onClick={() => markTaskComplete(task.id)}
                                  className={`mt-1 ${isCompleted ? 'text-green-400' : 'text-slate-500 hover:text-indigo-400'}`}
                                >
                                  {isCompleted ? <CheckCircle className="w-6 h-6" /> : <Circle className="w-6 h-6" />}
                                </button>
                                <div className="flex-1">
                                  <div className="flex items-start justify-between gap-4">
                                    <div>
                                      <h4 className={`font-medium mb-1 ${isCompleted ? 'text-green-400 line-through' : ''}`}>
                                        {task.title}
                                      </h4>
                                      <p className="text-sm text-slate-400">{task.description}</p>
                                    </div>
                                    <div className="flex items-center gap-3 shrink-0">
                                      <span className="flex items-center gap-1 text-sm text-slate-400">
                                        <Clock className="w-4 h-4" />
                                        {task.duration}
                                      </span>
                                      <span className="p-2 bg-slate-700 rounded-lg">
                                        <TaskIcon className="w-4 h-4 text-slate-400" />
                                      </span>
                                    </div>
                                  </div>
                                  {task.type === 'video' && task.resourceUrl && (
                                    <button
                                      onClick={() => setVideoModal(task.resourceUrl || null)}
                                      className="mt-3 flex items-center gap-2 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-sm transition-colors"
                                    >
                                      <Play className="w-4 h-4" />
                                      Watch Video
                                    </button>
                                  )}
                                </div>
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Video Modal */}
      <AnimatePresence>
        {videoModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setVideoModal(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-slate-800 rounded-2xl p-6 max-w-2xl w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-xl font-semibold mb-4">Video Resource</h3>
              <div className="aspect-video bg-slate-900 rounded-xl flex items-center justify-center mb-4">
                <div className="text-center">
                  <Video className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                  <p className="text-slate-400">Video placeholder</p>
                  <p className="text-sm text-slate-500 mt-2">{videoModal}</p>
                </div>
              </div>
              <button
                onClick={() => setVideoModal(null)}
                className="w-full py-3 bg-slate-700 hover:bg-slate-600 rounded-xl transition-colors"
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
