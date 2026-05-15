import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Activity, Users, Zap, BarChart2 } from 'lucide-react';

const features = [
  {
    icon: <Zap className="w-6 h-6 text-yellow-500" />,
    title: 'Real-time Updates',
    description: 'Watch the votes roll in live as participants answer your questions in real-time.',
  },
  {
    icon: <Users className="w-6 h-6 text-blue-500" />,
    title: 'Anonymous & Authenticated',
    description: 'Flexible polling options. Require login or keep it totally anonymous.',
  },
  {
    icon: <BarChart2 className="w-6 h-6 text-green-500" />,
    title: 'Beautiful Analytics',
    description: 'Get deep insights with stunning charts and exportable data reports.',
  },
];

export function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground overflow-hidden">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col items-center text-center">
        {/* Glow Effects */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-2xl h-[400px] opacity-30 pointer-events-none">
          <div className="absolute inset-0 bg-primary/40 blur-[100px] rounded-full mix-blend-screen" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative z-10"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-sm mb-8 text-primary font-medium">
            <Activity className="w-4 h-4" />
            <span>PulseBoard 1.0 is now live</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-8 bg-gradient-to-br from-white to-white/50 bg-clip-text text-transparent max-w-4xl">
            Live Polling & Feedback <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-400">Done Right.</span>
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            Create engaging polls, gather feedback instantly, and watch the results unfold in real-time. The modern platform for making data-driven decisions.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/register">
              <Button size="lg" className="h-14 px-8 text-lg bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/25 rounded-full font-medium">
                Start Polling for Free
              </Button>
            </Link>
            <Link to="/login">
              <Button size="lg" variant="outline" className="h-14 px-8 text-lg rounded-full border-white/10 hover:bg-white/5 font-medium">
                View Dashboard
              </Button>
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="py-24 relative z-10 border-t border-white/5 bg-white/[0.02]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="p-8 rounded-3xl bg-white/5 border border-white/5 backdrop-blur-sm hover:bg-white/[0.07] transition-colors"
              >
                <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center mb-6">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
