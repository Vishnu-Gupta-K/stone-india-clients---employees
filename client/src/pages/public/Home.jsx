import { Link } from 'react-router-dom';
import { FiBatteryCharging, FiArrowRight, FiShield, FiAward, FiTruck, FiZap } from 'react-icons/fi';
import { HiOutlineLightningBolt } from 'react-icons/hi';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

const stats = [
  { value: '500+', label: 'Batteries Deployed' },
  { value: '50+', label: 'Fleet Clients' },
  { value: '99.2%', label: 'QC Pass Rate' },
  { value: '8+', label: 'Years Experience' },
];

const features = [
  {
    icon: FiShield,
    title: 'BIS & AIS Certified',
    desc: 'Every battery meets mandatory BIS and AIS 038/048 safety standards for Indian roads.',
    color: 'text-brand-400',
    bg: 'bg-brand-500/10',
  },
  {
    icon: FiBatteryCharging,
    title: 'LFP & NMC Chemistry',
    desc: 'Industry-leading Lithium Ferro Phosphate and NMC cells for maximum cycle life and safety.',
    color: 'text-blue-400',
    bg: 'bg-blue-500/10',
  },
  {
    icon: FiZap,
    title: 'Smart BMS',
    desc: 'Advanced Battery Management System with real-time monitoring, cell balancing, and CAN bus.',
    color: 'text-yellow-400',
    bg: 'bg-yellow-500/10',
  },
  {
    icon: FiTruck,
    title: 'Fleet Solutions',
    desc: 'Custom battery packs for 2W, 3W, buses, trucks, and grid storage with warranty support.',
    color: 'text-purple-400',
    bg: 'bg-purple-500/10',
  },
];

const products = [
  { name: '2W / 3W Packs', range: '48V–60V | 20–40Ah', img: '⚡', color: 'from-brand-600 to-brand-400' },
  { name: 'Fleet Batteries', range: '72V–96V | 60–200Ah', img: '🚌', color: 'from-blue-600 to-blue-400' },
  { name: 'Grid / BESS', range: '48V–400V | Custom', img: '🏭', color: 'from-purple-600 to-purple-400' },
  { name: 'R&D Custom', range: 'Fully configurable', img: '🔬', color: 'from-orange-600 to-orange-400' },
];

export default function Home() {
  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="relative min-h-screen flex items-center overflow-hidden hero-pattern">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950" />
        <div className="absolute inset-0 bg-gradient-radial from-brand-500/10 via-transparent to-transparent" />

        {/* Animated orbs */}
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-brand-500/5 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-1/4 left-1/4 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }} />

        <div className="container-custom relative z-10 py-32">
          <div className="max-w-4xl">
            {/* Tag */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-500/10 border border-brand-500/30 mb-8 animate-fade-in">
              <div className="w-2 h-2 rounded-full bg-brand-400 animate-pulse" />
              <span className="text-brand-400 text-sm font-medium">India's Premier EV Battery Manufacturer</span>
            </div>

            {/* Headline */}
            <h1 className="font-display font-black text-5xl md:text-7xl leading-[1.05] mb-6 animate-slide-up">
              Powering India's{' '}
              <span className="gradient-text">Electric</span>{' '}
              Future
            </h1>
            <p className="text-slate-400 text-xl md:text-2xl leading-relaxed mb-10 max-w-2xl animate-slide-up" style={{ animationDelay: '0.1s' }}>
              BIS & AIS certified LFP and NMC battery packs engineered for Indian roads.
              From 2-wheelers to fleet vehicles and grid storage.
            </p>

            {/* CTA */}
            <div className="flex flex-wrap gap-4 animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <Link to="/products" className="btn-primary flex items-center gap-2 text-base">
                Explore Battery Catalogue <FiArrowRight className="w-5 h-5" />
              </Link>
              <Link to="/contact" className="btn-secondary flex items-center gap-2 text-base">
                Request Quote
              </Link>
              <Link to="/login" className="btn-outline flex items-center gap-2 text-base">
                Client Login <FiArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-20 animate-slide-up" style={{ animationDelay: '0.3s' }}>
            {stats.map((s) => (
              <div key={s.label} className="glass rounded-2xl p-6 text-center">
                <div className="text-3xl md:text-4xl font-bold font-display gradient-text mb-1">{s.value}</div>
                <div className="text-slate-400 text-sm">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="section bg-slate-900">
        <div className="container-custom">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-500/10 border border-brand-500/30 mb-4">
              <span className="text-brand-400 text-sm font-medium">Why Stone India</span>
            </div>
            <h2 className="section-title font-display">Built for Performance.<br className="hidden md:block" />
              <span className="gradient-text"> Certified for Safety.</span>
            </h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              Every battery that leaves our facility undergoes rigorous testing to meet Indian and international standards.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f) => (
              <div key={f.title} className="card card-hover group">
                <div className={`w-12 h-12 rounded-xl ${f.bg} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300`}>
                  <f.icon className={`w-6 h-6 ${f.color}`} />
                </div>
                <h3 className="font-semibold text-white mb-2">{f.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Product Categories */}
      <section className="section">
        <div className="container-custom">
          <div className="text-center mb-16">
            <h2 className="section-title font-display">
              Battery <span className="gradient-text">Catalogue</span>
            </h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              Engineered for every application — from personal e-scooters to industrial grid storage.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((p) => (
              <div key={p.name} className="card card-hover group cursor-pointer" onClick={() => window.location.href = '/products'}>
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${p.color} flex items-center justify-center text-3xl mb-5 group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
                  {p.img}
                </div>
                <h3 className="font-semibold text-white mb-1">{p.name}</h3>
                <p className="text-brand-400 text-sm font-medium mb-3">{p.range}</p>
                <div className="flex items-center gap-1 text-slate-500 text-sm group-hover:text-brand-400 transition-colors">
                  <span>View Products</span>
                  <FiArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-10">
            <Link to="/products" className="btn-primary inline-flex items-center gap-2">
              View Full Catalogue <FiArrowRight />
            </Link>
          </div>
        </div>
      </section>

      {/* Certifications Bar */}
      <section className="py-12 bg-slate-900 border-y border-slate-800">
        <div className="container-custom">
          <div className="flex flex-wrap items-center justify-center gap-8 md:gap-16">
            {['BIS Certified', 'AIS 038/048', 'ISO 9001:2015', 'UN38.3', 'IEC 62619', 'ISO 26262'].map((cert) => (
              <div key={cert} className="flex items-center gap-2">
                <FiAward className="w-5 h-5 text-brand-400" />
                <span className="text-slate-300 font-medium text-sm">{cert}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section">
        <div className="container-custom">
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-brand-900/50 to-slate-800 border border-brand-500/20 p-12 text-center">
            <div className="absolute inset-0 bg-gradient-radial from-brand-500/10 to-transparent" />
            <div className="relative z-10">
              <h2 className="section-title font-display mb-4">
                Ready to Power Your EV Fleet?
              </h2>
              <p className="text-slate-400 text-lg mb-8 max-w-xl mx-auto">
                Get a custom quote for your requirements. Our engineers will design the perfect battery solution.
              </p>
              <div className="flex flex-wrap gap-4 justify-center">
                <Link to="/contact" className="btn-primary flex items-center gap-2">
                  Get a Quote <FiArrowRight />
                </Link>
                <Link to="/login" className="btn-secondary flex items-center gap-2">
                  Client Portal <FiArrowRight />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
