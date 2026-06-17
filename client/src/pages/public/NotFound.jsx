import { Link } from 'react-router-dom';
import { FiHome, FiMessageSquare, FiAlertCircle } from 'react-icons/fi';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-950">
      <Navbar />
      
      <main className="flex-1 flex items-center justify-center px-4 pt-20">
        <div className="max-w-2xl w-full text-center relative">
          {/* Background decoration */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-brand-500/10 blur-[120px] rounded-full -z-10" />
          
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-500/10 border border-red-500/30 mb-8 animate-bounce">
            <FiAlertCircle className="text-red-400" />
            <span className="text-red-400 text-sm font-medium">Error 404</span>
          </div>
          
          <h1 className="font-display font-black text-7xl md:text-9xl text-white mb-6 tracking-tighter">
            Lost in <span className="gradient-text">Space?</span>
          </h1>
          
          <p className="text-slate-400 text-xl mb-12 max-w-lg mx-auto leading-relaxed">
            The page you're looking for was either moved, deleted, or never existed in the first place. Let's get you back on track.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/" className="btn-primary flex items-center gap-2 px-8 py-4">
              <FiHome /> Back to Home
            </Link>
            <Link to="/contact" className="btn-secondary flex items-center gap-2 px-8 py-4">
              <FiMessageSquare /> Contact Support
            </Link>
          </div>
          
          <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-4 text-left">
            {[
              { label: 'Products', path: '/products' },
              { label: 'About Us', path: '/about' },
              { label: 'Manufacturing', path: '/manufacturing' },
              { label: 'Careers', path: '/careers' },
            ].map(link => (
              <Link key={link.path} to={link.path} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-brand-500/50 transition-colors group">
                <div className="text-slate-500 text-xs mb-1">Quick Link</div>
                <div className="text-white font-bold group-hover:text-brand-400 transition-colors">{link.label}</div>
              </Link>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
