import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Clock, Users, Star } from 'lucide-react';

interface CourseCardProps {
  course: {
    id: number;
    title: string;
    description: string;
    thumbnail: string;
    teacher_name: string;
    teacher_avatar: string;
    category: string;
    level: string;
    price: number;
    duration_hours: number;
    enrollment_count: number;
    avg_rating?: number;
    review_count?: number;
  };
  index?: number;
}

export default function CourseCard({ course, index = 0 }: CourseCardProps) {
  const levelColors = {
    beginner: 'level-beginner',
    intermediate: 'level-intermediate',
    advanced: 'level-advanced',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
    >
      <Link to={`/courses/${course.id}`} className="group block">
        <div className="card card-hover overflow-hidden">
          {/* Thumbnail */}
          <div className="relative aspect-video overflow-hidden">
            <img
              src={course.thumbnail || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80'}
              alt={course.title}
              className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent" />
            
            {/* Level Badge */}
            <span className={`absolute top-3 left-3 badge ${levelColors[course.level as keyof typeof levelColors] || 'level-beginner'}`}>
              {course.level}
            </span>

            {/* Price */}
            <div className="absolute top-3 right-3">
              {course.price === 0 ? (
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-sm font-semibold">
                  Free
                </span>
              ) : (
                <span className="px-3 py-1 rounded-full bg-slate-900/80 backdrop-blur text-white text-sm font-semibold">
                  ${course.price.toFixed(2)}
                </span>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="p-5">
            {/* Category */}
            <p className="text-xs font-medium text-indigo-400 mb-2">{course.category}</p>

            {/* Title */}
            <h3 className="text-lg font-semibold text-white mb-2 line-clamp-2 group-hover:text-indigo-400 transition-colors">
              {course.title}
            </h3>

            {/* Description */}
            <p className="text-sm text-slate-400 mb-4 line-clamp-2">
              {course.description}
            </p>

            {/* Teacher */}
            <div className="flex items-center gap-2 mb-4">
              <img
                src={course.teacher_avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${course.teacher_name}`}
                alt={course.teacher_name}
                className="w-6 h-6 rounded-full"
              />
              <span className="text-sm text-slate-400">{course.teacher_name}</span>
            </div>

            {/* Stats */}
            <div className="flex items-center justify-between text-sm text-slate-400 pt-4 border-t border-slate-700/50">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {course.duration_hours}h
                </span>
                <span className="flex items-center gap-1">
                  <Users className="w-4 h-4" />
                  {course.enrollment_count}
                </span>
              </div>
              {course.avg_rating && (
                <span className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                  {course.avg_rating.toFixed(1)}
                  <span className="text-slate-500">({course.review_count})</span>
                </span>
              )}
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
