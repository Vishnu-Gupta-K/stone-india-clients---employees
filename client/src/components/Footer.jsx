import { Link } from 'react-router-dom';
import { FiBatteryCharging, FiMail, FiPhone, FiMapPin, FiLinkedin, FiTwitter, FiInstagram } from 'react-icons/fi';

export default function Footer() {
  return (
    <footer className="bg-slate-900 border-t border-slate-800">
      <div className="container-custom py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link to="/" className="flex items-center gap-2.5 mb-5">
              <div className="w-9 h-9 bg-brand-500 rounded-xl flex items-center justify-center shadow-glow-green">
                <FiBatteryCharging className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="font-display font-bold text-white text-lg leading-none">Stone India</span>
                <p className="text-[10px] text-brand-400 font-medium tracking-wider">PVT. LTD.</p>
              </div>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed mb-6">
              India's trusted EV battery manufacturer. Powering the future of electric mobility with BIS-certified, AIS-compliant battery packs.
            </p>
            <div className="flex gap-3">
              {[FiLinkedin, FiTwitter, FiInstagram].map((Icon, i) => (
                <a key={i} href="#" className="w-9 h-9 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400 hover:text-brand-400 hover:border-brand-500/50 transition-all duration-200">
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-white mb-5">Company</h4>
            <ul className="space-y-3">
              {[
                { label: 'About Us', to: '/about' },
                { label: 'EV Products', to: '/products' },
                { label: 'Manufacturing', to: '/manufacturing' },
                { label: 'Certifications', to: '/certifications' },
                { label: 'Contact', to: '/contact' },
              ].map(link => (
                <li key={link.to}>
                  <Link to={link.to} className="text-slate-400 hover:text-brand-400 text-sm transition-colors duration-200">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Portals */}
          <div>
            <h4 className="font-semibold text-white mb-5">Portals</h4>
            <ul className="space-y-3">
              {[
                { label: 'Client Portal', to: '/client/dashboard' },
                { label: 'Employee Portal', to: '/employee/dashboard' },
                { label: 'Admin Portal', to: '/admin/dashboard' },
                { label: 'Sign In', to: '/login' },
              ].map(link => (
                <li key={link.to}>
                  <Link to={link.to} className="text-slate-400 hover:text-brand-400 text-sm transition-colors duration-200">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-white mb-5">Contact</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <FiMapPin className="w-4 h-4 text-brand-400 mt-0.5 shrink-0" />
                <span className="text-slate-400 text-sm">Plot 42, MIDC Industrial Area,<br />Pune, Maharashtra – 411001</span>
              </li>
              <li className="flex items-center gap-3">
                <FiPhone className="w-4 h-4 text-brand-400 shrink-0" />
                <a href="tel:+919800000000" className="text-slate-400 hover:text-brand-400 text-sm transition-colors">+91 98000 00000</a>
              </li>
              <li className="flex items-center gap-3">
                <FiMail className="w-4 h-4 text-brand-400 shrink-0" />
                <a href="mailto:info@stoneindia.com" className="text-slate-400 hover:text-brand-400 text-sm transition-colors">info@stoneindia.com</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-slate-500 text-sm">© 2024 Stone India Pvt. Ltd. All rights reserved.</p>
          <div className="flex gap-6">
            <span className="text-slate-500 text-xs">CIN: U31100MH2020PTC123456</span>
            <span className="text-slate-500 text-xs">GST: 27ABCDE1234F1Z5</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
