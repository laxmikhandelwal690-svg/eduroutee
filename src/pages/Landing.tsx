import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import {
  GraduationCap,
  BookOpen,
  Award,
  Users,
  ArrowRight,
  Play,
  Star,
  CheckCircle,
  Sparkles,
  Code,
  Brain,
  Palette,
  Cloud,
} from 'lucide-react';

export default function Landing() {
  const [courses, setCourses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:3001/api/courses')
      .then((res) => res.json())
      .then((data) => {
        setCourses(data.slice(0, 3));
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, []);

  const features = [
    {
      icon: BookOpen,
      title: 'Interactive Courses',
      description: 'Learn by doing with hands-on projects and real-world applications.',
      color: 'from-indigo-500 to-purple-500',
    },
    {
      icon: Award,
      title: 'Certificates',
      description: 'Earn recognized certificates upon course completion.',
      color: 'from-emerald-500 to-teal-500',
    },
    {
      icon: Users,
      title: 'Expert Instructors',
      description: 'Learn from industry professionals with years of experience.',
      color: 'from-amber-500 to-orange-500',
    },
    {
      icon: Brain,
      title: 'AI-Powered Learning',
      description: 'Personalized learning paths adapted to your pace and style.',
      color: 'from-pink-500 to-rose-500',
    },
  ];

  const categories = [
    { name: 'Web Development', icon: Code, count: 45 },
    { name: 'Data Science', icon: Brain, count: 32 },
    { name: 'UI/UX Design', icon: Palette, count: 28 },
    { name: 'Cloud Computing', icon: Cloud, count: 24 },
  ];

  const stats = [
    { value: '50K+', label: 'Active Learners' },
    { value: '200+', label: 'Expert Courses' },
    { value: '95%', label: 'Satisfaction Rate' },
    { value: '10K+', label: 'Certificates Issued' },
  ];

  const testimonials = [
    {
      name: 'Alex Johnson',
      role: 'Frontend Developer at Google',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alex',
      content: 'EDUROUTE transformed my career. The hands-on projects and expert guidance helped me land my dream job.',
      rating: 5,
    },
    {
      name: 'Emily Chen',
      role: 'Data Scientist at Meta',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=emily',
      content: 'The ML courses are phenomenal. Complex concepts explained simply with real-world applications.',
      rating: 5,
    },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
        {/* Animated Background */}
        <div className="absolute inset-0 animated-bg" />
        <div className="absolute inset-0 grid-bg" />
        
        {/* Floating Orbs */}
        <motion.div
          animate={{ y: [0, -30, 0] }}
          transition={{ duration: 6, repeat: Infinity }}
          className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl"
        />
        <motion.div
          animate={{ y: [0, 30, 0] }}
          transition={{ duration: 8, repeat: Infinity }}
          className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-emerald-500/20 rounded-full blur-3xl"
        />
        <motion.div
          animate={{ y: [0, -20, 0] }}
          transition={{ duration: 7, repeat: Infinity }}
          className="absolute top-1/2 right-1/3 w-64 h-64 bg-amber-500/15 rounded-full blur-3xl"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-8"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span className="text-sm text-slate-300">The Future of Learning is Here</span>
            </motion.div>

            {/* Heading */}
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
              <span className="text-white">Master New Skills</span>
              <br />
              <span className="gradient-text">Unlock Your Potential</span>
            </h1>

            {/* Subheading */}
            <p className="text-xl text-slate-400 mb-10 max-w-2xl mx-auto">
              Join thousands of learners transforming their careers with expert-led courses, 
              hands-on projects, and a supportive community.
            </p>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link
                to="/register"
                className="btn btn-primary text-lg px-8 py-4"
              >
                Start Learning Free
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/courses"
                className="btn btn-secondary text-lg px-8 py-4"
              >
                <Play className="w-5 h-5" />
                Browse Courses
              </Link>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-16"
            >
              {stats.map((stat, index) => (
                <div key={index} className="text-center">
                  <div className="text-3xl md:text-4xl font-bold gradient-text mb-1">{stat.value}</div>
                  <div className="text-sm text-slate-400">{stat.label}</div>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <div className="w-6 h-10 rounded-full border-2 border-slate-600 flex items-start justify-center p-2">
            <motion.div
              animate={{ y: [0, 12, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-1 h-2 bg-indigo-500 rounded-full"
            />
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="py-24 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-white mb-4">
              Why Choose <span className="gradient-text">EDUROUTE</span>?
            </h2>
            <p className="text-xl text-slate-400 max-w-2xl mx-auto">
              We combine cutting-edge technology with proven learning methods to deliver 
              an unmatched educational experience.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="card p-6 group"
              >
                <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <feature.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-slate-400 text-sm">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-24 bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-white mb-4">Explore Categories</h2>
            <p className="text-xl text-slate-400 max-w-2xl mx-auto">
              Choose from a wide range of disciplines and find your perfect learning path.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((category, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.02 }}
              >
                <Link
                  to={`/courses?category=${encodeURIComponent(category.name)}`}
                  className="card p-6 flex items-center gap-4 group"
                >
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center group-hover:from-indigo-500/30 group-hover:to-purple-500/30 transition-colors">
                    <category.icon className="w-7 h-7 text-indigo-400" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-white group-hover:text-indigo-400 transition-colors">
                      {category.name}
                    </h3>
                    <p className="text-sm text-slate-400">{category.count} courses</p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-slate-500 group-hover:text-indigo-400 group-hover:translate-x-1 transition-all" />
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Courses */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-col md:flex-row md:items-end justify-between mb-12"
          >
            <div>
              <h2 className="text-4xl font-bold text-white mb-4">Featured Courses</h2>
              <p className="text-xl text-slate-400">Handpicked courses to kickstart your learning journey.</p>
            </div>
            <Link
              to="/courses"
              className="mt-4 md:mt-0 btn btn-secondary"
            >
              View All Courses
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>

          {isLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="card animate-pulse">
                  <div className="aspect-video bg-slate-800" />
                  <div className="p-5 space-y-3">
                    <div className="h-4 bg-slate-800 rounded w-1/4" />
                    <div className="h-6 bg-slate-800 rounded w-3/4" />
                    <div className="h-4 bg-slate-800 rounded w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map((course: any, index: number) => (
                <CoursePreviewCard key={course.id} course={course} index={index} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-white mb-4">What Our Learners Say</h2>
            <p className="text-xl text-slate-400 max-w-2xl mx-auto">
              Join thousands of satisfied learners who have transformed their careers.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="card p-6"
              >
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <p className="text-slate-300 mb-6">"{testimonial.content}"</p>
                <div className="flex items-center gap-3">
                  <img
                    src={testimonial.avatar}
                    alt={testimonial.name}
                    className="w-12 h-12 rounded-full"
                  />
                  <div>
                    <p className="font-semibold text-white">{testimonial.name}</p>
                    <p className="text-sm text-slate-400">{testimonial.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-900/20 via-purple-900/20 to-emerald-900/20" />
        <div className="absolute inset-0 grid-bg opacity-30" />
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Ready to Start Your Learning Journey?
          </h2>
          <p className="text-xl text-slate-400 mb-10 max-w-2xl mx-auto">
            Join EDUROUTE today and get access to hundreds of courses, expert instructors, 
            and a supportive community of learners.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/register" className="btn btn-primary text-lg px-8 py-4">
              Get Started Free
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/courses" className="btn btn-ghost text-lg px-8 py-4">
              Explore Courses
            </Link>
          </div>

          <div className="flex items-center justify-center gap-8 mt-12">
            {[
              'No credit card required',
              'Free courses available',
              'Certificate on completion',
            ].map((item, index) => (
              <div key={index} className="flex items-center gap-2 text-slate-400">
                <CheckCircle className="w-5 h-5 text-emerald-400" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-emerald-500 flex items-center justify-center">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold text-white">EDUROUTE</span>
            </div>
            <p className="text-sm text-slate-400">
              © 2024 EDUROUTE. All rights reserved. Built with ❤️ for learners.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

// Course Preview Card Component
function CoursePreviewCard({ course, index }: { course: any; index: number }) {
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
          <div className="relative aspect-video overflow-hidden">
            <img
              src={course.thumbnail || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80'}
              alt={course.title}
              className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent" />
            <span className={`absolute top-3 left-3 badge ${levelColors[course.level as keyof typeof levelColors] || 'level-beginner'}`}>
              {course.level}
            </span>
            {course.price === 0 ? (
              <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-sm font-semibold">
                Free
              </span>
            ) : (
              <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-slate-900/80 backdrop-blur text-white text-sm font-semibold">
                ${course.price.toFixed(2)}
              </span>
            )}
          </div>
          <div className="p-5">
            <p className="text-xs font-medium text-indigo-400 mb-2">{course.category}</p>
            <h3 className="text-lg font-semibold text-white mb-2 line-clamp-2 group-hover:text-indigo-400 transition-colors">
              {course.title}
            </h3>
            <div className="flex items-center gap-2">
              <img
                src={course.teacher_avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${course.teacher_name}`}
                alt={course.teacher_name}
                className="w-6 h-6 rounded-full"
              />
              <span className="text-sm text-slate-400">{course.teacher_name}</span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
