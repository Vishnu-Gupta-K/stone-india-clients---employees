import { useState, useEffect } from 'react';
import api from '../../services/api';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { Link } from 'react-router-dom';
import { FiZap, FiSearch, FiFilter } from 'react-icons/fi';

const categoryColors = { '2W/3W': 'badge-green', 'Fleet': 'badge-blue', 'Grid/BESS': 'badge-purple', 'R&D': 'badge-yellow', 'Industrial': 'badge-gray' };
const CATEGORIES = ['All', '2W/3W', 'Fleet', 'Grid/BESS', 'R&D', 'Industrial'];

export default function Products() {
  const [batteries, setBatteries] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/batteries').then(r => {
      setBatteries(r.data.data); setFiltered(r.data.data);
    }).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let f = batteries;
    if (category !== 'All') f = f.filter(b => b.category === category);
    if (search) f = f.filter(b => b.name.toLowerCase().includes(search.toLowerCase()) || b.sku.toLowerCase().includes(search.toLowerCase()));
    setFiltered(f);
  }, [category, search, batteries]);

  return (
    <div className="min-h-screen">
      <Navbar />
      {/* Hero */}
      <section className="pt-32 pb-16 px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950 to-slate-900" />
        <div className="absolute inset-0 bg-gradient-radial from-brand-500/8 to-transparent" />
        <div className="container-custom relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-500/10 border border-brand-500/30 mb-6">
            <span className="text-brand-400 text-sm font-medium">EV Battery Catalogue</span>
          </div>
          <h1 className="font-display font-black text-4xl md:text-6xl mb-4">
            Stone India <span className="gradient-text">Battery Range</span>
          </h1>
          <p className="text-slate-400 text-xl max-w-2xl mx-auto">
            BIS & AIS certified LFP and NMC battery packs for 2W, 3W, fleet vehicles, and grid storage.
          </p>
        </div>
      </section>

      {/* Filters */}
      <section className="py-8 px-4 border-b border-slate-800 bg-slate-900 sticky top-16 md:top-20 z-30">
        <div className="container-custom flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 max-w-md">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
            <input className="input pl-11 py-2.5" placeholder="Search batteries..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(c => (
              <button key={c} onClick={() => setCategory(c)}
                className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all ${
                  category === c ? 'bg-brand-500 border-brand-500 text-white' : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-brand-500/50 hover:text-white'
                }`}>{c}</button>
            ))}
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <section className="section bg-slate-950">
        <div className="container-custom">
          {loading ? (
            <div className="flex justify-center py-20"><div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" /></div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20 text-slate-500">No batteries found matching your filters.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filtered.map(b => (
                <div key={b._id} className="card card-hover group flex flex-col">
                  {b.image && (
                    <div className="rounded-xl overflow-hidden mb-4 h-48 bg-slate-800">
                      <img src={b.image} alt={b.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    </div>
                  )}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <span className={categoryColors[b.category] || 'badge-gray'}>{b.category}</span>
                    {b.isFeatured && <span className="badge bg-yellow-500/20 text-yellow-400">⭐ Featured</span>}
                  </div>
                  <h3 className="font-display font-bold text-white text-xl mb-1">{b.name}</h3>
                  <span className="text-xs font-mono text-slate-500 mb-3">SKU: {b.sku}</span>

                  {/* Key Specs Grid */}
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    {[
                      { label: 'Voltage', val: b.specs?.voltage },
                      { label: 'Capacity', val: b.specs?.capacity },
                      { label: 'Chemistry', val: b.specs?.chemistry },
                      { label: 'Cycle Life', val: b.specs?.cycleLife },
                      { label: 'Charge Time', val: b.specs?.chargingTime },
                      { label: 'Protection', val: b.specs?.protection },
                    ].filter(s => s.val).slice(0, 6).map(s => (
                      <div key={s.label} className="bg-slate-800/80 rounded-lg p-2 text-center">
                        <div className="text-white font-semibold text-xs">{s.val}</div>
                        <div className="text-slate-500 text-[10px]">{s.label}</div>
                      </div>
                    ))}
                  </div>

                  <p className="text-slate-400 text-sm leading-relaxed mb-4 flex-1">{b.description}</p>

                  {/* Operating Temp */}
                  {b.specs?.operatingTemp && (
                    <div className="text-xs text-slate-500 mb-3">🌡️ Operating Temp: {b.specs.operatingTemp}</div>
                  )}

                  {/* Compatible vehicles */}
                  {b.specs?.compatibleVehicles?.length > 0 && (
                    <div className="mb-3">
                      <div className="text-xs text-slate-500 mb-1.5">Compatible with:</div>
                      <div className="flex flex-wrap gap-1">
                        {b.specs.compatibleVehicles.map(v => (
                          <span key={v} className="text-[10px] bg-slate-700 text-slate-400 px-2 py-0.5 rounded">{v}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Features */}
                  {b.features?.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-4">
                      {b.features.map(f => (
                        <span key={f} className="text-[10px] bg-brand-500/10 text-brand-400 px-2 py-0.5 rounded border border-brand-500/20">{f}</span>
                      ))}
                    </div>
                  )}

                  {/* Certifications */}
                  {b.certifications?.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-4">
                      {b.certifications.map(c => (
                        <span key={c} className="text-[10px] bg-yellow-500/10 text-yellow-400 px-2 py-0.5 rounded">🏅 {c}</span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-700/50">
                    <div>
                      <div className="text-brand-400 font-bold text-xl">₹{b.price?.toLocaleString('en-IN')}</div>
                      <div className="text-slate-500 text-xs">+{b.gstRate}% GST • Min qty: {b.minOrderQty}</div>
                    </div>
                    <div className="flex gap-2">
                      <Link to="/contact" className="btn-secondary btn-sm text-xs">Get Quote</Link>
                      <Link to="/login" className="btn-primary btn-sm flex items-center gap-1 text-xs">
                        <FiZap className="w-3 h-3" /> Order
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
      <Footer />
    </div>
  );
}
