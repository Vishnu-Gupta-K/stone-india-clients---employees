import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { FiBatteryCharging, FiMail, FiLock, FiEye, FiEyeOff, FiArrowRight } from 'react-icons/fi';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      const redirectMap = {
        admin: '/admin/dashboard',
        manager: '/manager/dashboard',
        client: '/client/dashboard',
        employee: '/employee/dashboard'
      };
      navigate(redirectMap[user.role] || '/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const demoLogins = [
    { role: 'Admin', email: 'admin@stoneindia.com', password: 'Admin@123', color: 'text-red-400 border-red-500/30 bg-red-500/5' },
    { role: 'Manager', email: 'amit@stoneindia.com', password: 'Employee@123', color: 'text-orange-400 border-orange-500/30 bg-orange-500/5' },
    { role: 'Client', email: 'client@stoneindia.com', password: 'Client@123', color: 'text-brand-400 border-brand-500/30 bg-brand-500/5' },
    { role: 'Employee', email: 'employee@stoneindia.com', password: 'Employee@123', color: 'text-yellow-400 border-yellow-500/30 bg-yellow-500/5' },
  ];

  return (
    <div className="min-h-screen bg-slate-950 flex">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-slate-900 to-slate-950">
        <div className="absolute inset-0 bg-gradient-radial from-brand-500/15 via-transparent to-transparent" />
        <div className="absolute top-20 right-20 w-80 h-80 bg-brand-500/5 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-20 left-20 w-60 h-60 bg-blue-500/5 rounded-full blur-3xl animate-pulse-slow" />

        <div className="relative z-10 flex flex-col justify-between p-16 w-full">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3">
            <div className="w-11 h-11 bg-brand-500 rounded-xl flex items-center justify-center shadow-glow-green">
              <FiBatteryCharging className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="font-display font-bold text-white text-xl">Stone India</div>
              <div className="text-[11px] text-brand-400 tracking-widest font-medium">PVT. LTD.</div>
            </div>
          </Link>

          {/* Content */}
          <div>
            <h2 className="font-display font-black text-5xl text-white leading-tight mb-6">
              Multi-Role<br />
              <span className="gradient-text">Secure Portal</span>
            </h2>
            <p className="text-slate-400 text-lg leading-relaxed mb-10">
              One login. Your role is detected automatically — client, employee, or admin.
            </p>

            <div className="space-y-4">
              {[
                { role: 'Client Portal', desc: 'Order batteries, track shipments, pay invoices', icon: '🟩' },
                { role: 'Employee Portal', desc: 'Tasks, QC checklists, batch logs, shift schedule', icon: '🟨' },
                { role: 'Manager Portal', desc: 'Track employees, manage tasks, approve leaves', icon: '🟧' },
                { role: 'Admin Portal', desc: 'Full control — users, orders, inventory, analytics', icon: '🟥' },
              ].map(p => (
                <div key={p.role} className="flex items-start gap-4 glass rounded-xl p-4">
                  <span className="text-xl">{p.icon}</span>
                  <div>
                    <div className="text-white font-semibold text-sm">{p.role}</div>
                    <div className="text-slate-400 text-xs mt-0.5">{p.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="text-slate-600 text-sm">© 2024 Stone India Pvt. Ltd.</p>
        </div>
      </div>

      {/* Right Panel — Form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <Link to="/" className="flex lg:hidden items-center gap-2.5 mb-10 justify-center">
            <div className="w-9 h-9 bg-brand-500 rounded-xl flex items-center justify-center">
              <FiBatteryCharging className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-white text-lg">Stone India Pvt. Ltd.</span>
          </Link>

          <div className="mb-8">
            <h1 className="font-display font-bold text-3xl text-white mb-2">Sign In</h1>
            <p className="text-slate-400">Enter your credentials to access your portal.</p>
          </div>

          {/* Demo Quick Login */}
          <div className="mb-6">
            <p className="text-xs text-slate-500 mb-3 uppercase tracking-wider font-medium">Quick Demo Login</p>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
              {demoLogins.map(d => (
                <button
                  key={d.role}
                  type="button"
                  onClick={() => setForm({ email: d.email, password: d.password })}
                  className={`text-xs font-medium px-3 py-2 rounded-lg border transition-all duration-200 ${d.color} hover:opacity-80`}
                >
                  {d.role}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="form-group">
              <label className="label">Email Address</label>
              <div className="relative">
                <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  id="email"
                  type="email"
                  className="input pl-11"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <div className="flex items-center justify-between mb-1.5">
                <label className="label mb-0">Password</label>
                <Link to="/forgot-password" className="text-xs text-brand-400 hover:text-brand-300 transition-colors">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  id="password"
                  type={showPass ? 'text' : 'password'}
                  className="input pl-11 pr-12"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                >
                  {showPass ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              id="login-btn"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 text-base py-3.5"
            >
              {loading ? (
                <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Signing in...</>
              ) : (
                <>Sign In <FiArrowRight className="w-5 h-5" /></>
              )}
            </button>
          </form>

          <p className="text-center text-slate-500 text-sm mt-8">
            Need access?{' '}
            <Link to="/contact" className="text-brand-400 hover:text-brand-300 transition-colors font-medium">
              Contact Stone India
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
