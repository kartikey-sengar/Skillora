import Link from 'next/link';
import {
  Zap, ArrowRight, CheckCircle, TrendingUp, Users, Award,
  BookOpen, Briefcase, DollarSign, Shield, BarChart2, ChevronRight,
  Star, Clock, Target
} from 'lucide-react';

const stats = [
  { label: 'Students Enrolled', value: '2,400+' },
  { label: 'Opportunities Created', value: '850+' },
  { label: 'Total Earnings Verified', value: '₹18L+' },
  { label: 'Projects Completed', value: '1,200+' },
];

const features = [
  {
    icon: BookOpen,
    title: 'Structured Training',
    desc: 'Learn through curated modules designed by industry experts, progressing from beginner to expert.',
  },
  {
    icon: Briefcase,
    title: 'Opportunity Marketplace',
    desc: 'Browse real projects from external clients, filtered by your skill level and capability tier.',
  },
  {
    icon: Target,
    title: 'Bid Desk System',
    desc: 'Submit competitive proposals, get shortlisted, and earn by delivering quality work.',
  },
  {
    icon: DollarSign,
    title: 'Verified Earnings',
    desc: 'Every earning is verified by coordinators, building a credible financial track record.',
  },
  {
    icon: Shield,
    title: 'Academic Safeguards',
    desc: 'Automatic work restrictions during exams ensure academics always come first.',
  },
  {
    icon: BarChart2,
    title: 'Programme Analytics',
    desc: 'Real-time institutional analytics help coordinators measure programme outcomes.',
  },
];

const steps = [
  { step: '01', title: 'Register & Get Approved', desc: 'Create your account with your student credentials. Get approved by your programme coordinator.' },
  { step: '02', title: 'Train & Build Skills', desc: 'Complete assigned training modules and build your capability profile from beginner to expert.' },
  { step: '03', title: 'Discover Opportunities', desc: 'Browse real freelance projects posted by your institution on behalf of external clients.' },
  { step: '04', title: 'Bid & Get Allocated', desc: 'Submit your proposal, get reviewed by coordinators, and earn project allocation.' },
  { step: '05', title: 'Deliver & Earn', desc: 'Complete projects, submit deliverables, and get your earnings verified by the institution.' },
];

export const metadata = {
  title: 'SKILLORA – Learn. Earn. Grow.',
  description: 'Student Earning, Freelancing and Venture Tracking Platform',
};

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-bg-main text-text-main">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-bg-main/80 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-accent-primary flex items-center justify-center">
                <Zap className="w-4 h-4 text-bg-main" />
              </div>
              <span className="font-heading font-bold text-xl text-text-main">SKILLORA</span>
            </div>

            <div className="hidden md:flex items-center gap-6">
              <a href="#features" className="text-sm text-text-secondary hover:text-text-main transition-colors">Features</a>
              <a href="#how-it-works" className="text-sm text-text-secondary hover:text-text-main transition-colors">How It Works</a>
              <a href="#about" className="text-sm text-text-secondary hover:text-text-main transition-colors">About</a>
            </div>

            <div className="flex items-center gap-3">
              <Link href="/login" className="text-sm text-text-secondary hover:text-text-main transition-colors px-4 py-2">
                Login
              </Link>
              <Link
                href="/register"
                className="btn-primary flex items-center gap-2"
              >
                Get Started <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-accent-primary/10 border border-accent-primary/20 rounded-full px-4 py-1.5 mb-6">
              <Star className="w-3.5 h-3.5 text-accent-primary" />
              <span className="text-xs text-accent-primary font-medium">Student Earning Platform</span>
            </div>

            <h1 className="font-heading text-5xl sm:text-6xl lg:text-7xl font-bold text-text-main leading-tight mb-6">
              Your Skills Deserve<br />
              <span className="text-accent-primary">Real Opportunities.</span>
            </h1>

            <p className="text-text-secondary text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed mb-10">
              Learn valuable skills, discover real-world projects, earn through your abilities and
              build your professional journey with SKILLORA.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/register" className="btn-primary text-base px-8 py-3 flex items-center gap-2 shadow-glow">
                Get Started <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="#how-it-works" className="btn-secondary text-base px-8 py-3">
                Explore Platform
              </Link>
            </div>
          </div>

          {/* Dashboard preview */}
          <div className="relative max-w-5xl mx-auto">
            <div className="absolute inset-0 bg-accent-primary/5 blur-3xl rounded-full" />
            <div className="relative bg-bg-card border border-border rounded-2xl p-6 shadow-glow">
              {/* Mini dashboard preview */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                {[
                  { label: 'Total Earnings', value: '₹24,500', up: true },
                  { label: 'Active Projects', value: '3', up: true },
                  { label: 'Pending Bids', value: '5', up: false },
                  { label: 'Weekly Hours', value: '12/15', up: true },
                ].map((stat) => (
                  <div key={stat.label} className="bg-bg-card-secondary rounded-xl p-4 border border-border">
                    <p className="text-text-secondary text-xs mb-2">{stat.label}</p>
                    <p className="font-heading text-xl font-bold text-text-main">{stat.value}</p>
                    <div className={`flex items-center gap-1 mt-1 text-xs ${stat.up ? 'text-success' : 'text-warning'}`}>
                      <TrendingUp className="w-3 h-3" />
                      <span>{stat.up ? '+12% this month' : 'Awaiting review'}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Chart preview bar */}
              <div className="bg-bg-card-secondary rounded-xl p-4 border border-border">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-heading font-semibold">Earnings Overview</span>
                  <span className="badge-success">+28% vs last month</span>
                </div>
                <div className="flex items-end gap-2 h-20">
                  {[30, 55, 40, 70, 60, 85, 75, 90, 65, 80, 95, 100].map((h, i) => (
                    <div
                      key={i}
                      className="flex-1 rounded-t"
                      style={{
                        height: `${h}%`,
                        background: i === 11
                          ? 'linear-gradient(to top, #00E59B, #B8F36B)'
                          : i > 8
                          ? 'rgba(0, 229, 155, 0.4)'
                          : 'rgba(0, 229, 155, 0.15)',
                      }}
                    />
                  ))}
                </div>
                <div className="flex justify-between mt-2">
                  {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m) => (
                    <span key={m} className="text-[10px] text-text-secondary/60">{m}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 border-y border-border">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="font-heading text-4xl font-bold text-accent-primary mb-2">{stat.value}</p>
                <p className="text-text-secondary text-sm">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="font-heading text-4xl font-bold text-text-main mb-4">
              Everything you need to succeed
            </h2>
            <p className="text-text-secondary text-lg max-w-2xl mx-auto">
              From training to earnings verification, SKILLORA covers every step of your professional journey.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="card hover:border-accent-primary/30 hover:shadow-glow-sm transition-all duration-300 group">
                  <div className="w-10 h-10 rounded-lg bg-accent-primary/10 flex items-center justify-center mb-4 group-hover:bg-accent-primary/20 transition-colors">
                    <Icon className="w-5 h-5 text-accent-primary" />
                  </div>
                  <h3 className="font-heading text-base font-semibold text-text-main mb-2">{f.title}</h3>
                  <p className="text-text-secondary text-sm leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8 bg-bg-sidebar border-y border-border">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="font-heading text-4xl font-bold text-text-main mb-4">
              How SKILLORA works
            </h2>
            <p className="text-text-secondary text-lg">
              A structured journey from registration to verified earnings.
            </p>
          </div>

          <div className="space-y-6">
            {steps.map((step, i) => (
              <div
                key={step.step}
                className={`flex gap-6 items-start ${i % 2 === 1 ? 'flex-row-reverse' : ''} max-w-4xl mx-auto`}
              >
                <div className="flex-shrink-0 w-14 h-14 rounded-2xl bg-accent-primary/10 border border-accent-primary/20 flex items-center justify-center">
                  <span className="font-heading text-accent-primary font-bold text-base">{step.step}</span>
                </div>
                <div className={`card flex-1 ${i % 2 === 1 ? 'text-right' : ''}`}>
                  <h3 className="font-heading text-base font-semibold text-text-main mb-1">{step.title}</h3>
                  <p className="text-text-secondary text-sm leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center">
          <div className="bg-bg-card border border-accent-primary/20 rounded-2xl p-10 shadow-glow">
            <div className="w-14 h-14 rounded-2xl bg-accent-primary flex items-center justify-center mx-auto mb-6">
              <Zap className="w-7 h-7 text-bg-main" />
            </div>
            <h2 className="font-heading text-4xl font-bold text-text-main mb-4">
              Ready to start earning?
            </h2>
            <p className="text-text-secondary text-lg mb-8">
              Join hundreds of students who are building real skills and earning real money through SKILLORA.
            </p>
            <Link href="/register" className="btn-primary text-base px-10 py-3 inline-flex items-center gap-2 shadow-glow">
              Create Your Account <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-accent-primary flex items-center justify-center">
              <Zap className="w-3 h-3 text-bg-main" />
            </div>
            <span className="font-heading font-bold text-text-main">SKILLORA</span>
            <span className="text-text-secondary text-sm">— Learn. Earn. Grow.</span>
          </div>
          <p className="text-text-secondary text-sm">
            © {new Date().getFullYear()} SKILLORA. Built for student excellence.
          </p>
        </div>
      </footer>
    </div>
  );
}
