import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, Lightbulb, Users, Presentation, CheckCircle, Play } from 'lucide-react';

interface Lesson {
  _id: string;
  title: string;
  description: string;
  category: string;
  duration: string;
  content: string;
  videoUrl?: string;
}

export default function SoftSkills() {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);

  useEffect(() => {
    fetchLessons();
  }, [selectedCategory]);

  const fetchLessons = async () => {
    try {
      const params = selectedCategory !== 'all' ? `?category=${selectedCategory}` : '';
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/soft-skills${params}`);
      const data = await res.json();
      setLessons(data);
    } catch (error) {
      console.error('Failed to fetch lessons:', error);
    } finally {
      setLoading(false);
    }
  };

  const markComplete = async (lessonId: string) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/soft-skills/${lessonId}/complete`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      setCompletedLessons([...completedLessons, lessonId]);
    } catch (error) {
      console.error('Failed to mark complete:', error);
    }
  };

  const categories = ['all', 'Communication', 'Leadership', 'Teamwork', 'Presentation', 'Time Management'];
  const categoryIcons: Record<string, React.ElementType> = {
    Communication: MessageSquare,
    Leadership: Lightbulb,
    Teamwork: Users,
    Presentation: Presentation,
    'Time Management': Clock,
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
            <Users className="w-10 h-10 text-cyan-400" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
              Soft Skills Development
            </h1>
          </div>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Master essential interpersonal skills that complement your technical abilities
          </p>
        </motion.div>

        {/* Category Filter */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                selectedCategory === category
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {category === 'all' ? 'All Skills' : category}
            </button>
          ))}
        </div>

        {/* Active Lesson View */}
        {activeLesson ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl mx-auto"
          >
            <button
              onClick={() => setActiveLesson(null)}
              className="mb-6 text-slate-400 hover:text-white transition-colors"
            >
              ← Back to Lessons
            </button>

            <div className="bg-slate-800/50 rounded-2xl border border-slate-700/50 overflow-hidden">
              {activeLesson.videoUrl && (
                <div className="aspect-video bg-gradient-to-br from-indigo-900/50 to-purple-900/50 flex items-center justify-center">
                  <button className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center hover:scale-110 transition-transform">
                    <Play className="w-10 h-10 text-white ml-1" />
                  </button>
                </div>
              )}

              <div className="p-8">
                <span className="px-3 py-1 bg-cyan-600/20 text-cyan-400 rounded-full text-sm font-medium">
                  {activeLesson.category}
                </span>
                <h2 className="text-2xl font-bold mt-4 mb-4">{activeLesson.title}</h2>
                <p className="text-slate-400 mb-6">{activeLesson.description}</p>
                <div className="prose prose-invert max-w-none mb-8">
                  <p>{activeLesson.content}</p>
                </div>

                <div className="flex items-center justify-between pt-6 border-t border-slate-700/50">
                  <span className="text-sm text-slate-400">
                    Duration: {activeLesson.duration}
                  </span>
                  <button
                    onClick={() => markComplete(activeLesson._id)}
                    disabled={completedLessons.includes(activeLesson._id)}
                    className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${
                      completedLessons.includes(activeLesson._id)
                        ? 'bg-green-600 cursor-not-allowed'
                        : 'bg-indigo-600 hover:bg-indigo-700'
                    }`}
                  >
                    {completedLessons.includes(activeLesson._id) ? (
                      <>
                        <CheckCircle className="w-5 h-5" />
                        Completed
                      </>
                    ) : (
                      'Mark as Complete'
                    )}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          /* Lessons Grid */
          <>
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="bg-slate-800/50 rounded-2xl h-48 animate-pulse" />
                ))}
              </div>
            ) : lessons.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-16"
              >
                <Users className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-slate-400 mb-2">No lessons found</h3>
                <p className="text-slate-500">Check back later for new content</p>
              </motion.div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {lessons.map((lesson, index) => {
                  const IconComponent = categoryIcons[lesson.category] || MessageSquare;
                  const isCompleted = completedLessons.includes(lesson._id);
                  return (
                    <motion.div
                      key={lesson._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      onClick={() => setActiveLesson(lesson)}
                      className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50 hover:border-indigo-500/50 transition-all cursor-pointer group"
                    >
                      <div className="flex items-start gap-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                          isCompleted ? 'bg-green-600' : 'bg-gradient-to-br from-indigo-600 to-purple-600'
                        }`}>
                          {isCompleted ? (
                            <CheckCircle className="w-6 h-6" />
                          ) : (
                            <IconComponent className="w-6 h-6" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="text-xs text-indigo-400 font-medium">{lesson.category}</span>
                              <h3 className="font-semibold text-lg group-hover:text-indigo-400 transition-colors">
                                {lesson.title}
                              </h3>
                            </div>
                          </div>
                          <p className="text-slate-400 text-sm mt-1 line-clamp-2">{lesson.description}</p>
                          <span className="text-xs text-slate-500 mt-2 block">{lesson.duration}</span>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function Clock(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}
