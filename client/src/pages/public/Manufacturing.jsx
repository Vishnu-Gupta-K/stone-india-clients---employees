import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { FiArrowRight, FiCheck } from 'react-icons/fi';

const steps = [
  { step: '01', title: 'Incoming Material QC', desc: 'All raw materials and cells are tested for voltage, capacity, and internal resistance before entering production.', icon: '🔬', color: 'from-brand-600 to-brand-400' },
  { step: '02', title: 'Cell Sorting & Matching', desc: 'Cells are sorted by capacity and IR using automated equipment to ensure uniform performance in packs.', icon: '⚙️', color: 'from-blue-600 to-blue-400' },
  { step: '03', title: 'Pack Assembly', desc: 'Cells are assembled into modules in our clean-room facility by trained technicians using certified tooling.', icon: '🔧', color: 'from-purple-600 to-purple-400' },
  { step: '04', title: 'BMS Integration', desc: 'Smart Battery Management System is programmed, calibrated, and tested for protection parameters and communication.', icon: '💻', color: 'from-teal-600 to-teal-400' },
  { step: '05', title: 'Formation & Aging', desc: 'Each pack goes through controlled formation cycling to stabilize chemistry and verify capacity.', icon: '⚡', color: 'from-yellow-600 to-yellow-400' },
  { step: '06', title: 'QC Testing', desc: 'Comprehensive digital QC checklist: voltage, capacity, temperature, insulation, safety, and packaging checks.', icon: '✅', color: 'from-brand-600 to-brand-400' },
  { step: '07', title: 'Certification & Labelling', desc: 'Approved batches receive batch ID, QR code traceability label, and compliance documentation.', icon: '🏅', color: 'from-orange-600 to-orange-400' },
  { step: '08', title: 'Dispatch & Delivery', desc: 'Packed in protective packaging with transport-safe UN38.3 compliance. Dispatched with full documentation.', icon: '🚚', color: 'from-red-600 to-red-400' },
];

const facilities = [
  { stat: '10,000 sq ft', label: 'Manufacturing Floor' },
  { stat: '500 units/day', label: 'Production Capacity' },
  { stat: '100% Digital', label: 'QC Tracking' },
  { stat: '<0.8%', label: 'Defect Rate' },
];

export default function Manufacturing() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <section className="pt-32 pb-16 px-4 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950 to-slate-900" />
        <div className="container-custom relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-500/10 border border-brand-500/30 mb-6">
            <span className="text-brand-400 text-sm font-medium">Manufacturing Excellence</span>
          </div>
          <h1 className="font-display font-black text-4xl md:text-6xl mb-6">
            From Cells to <span className="gradient-text">Certified Pack</span>
          </h1>
          <p className="text-slate-400 text-xl max-w-2xl mx-auto">
            An 8-step precision manufacturing process with 100% digital QC tracking ensures every Stone India battery is ready for Indian roads.
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 bg-slate-900 border-y border-slate-800">
        <div className="container-custom">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {facilities.map(f => (
              <div key={f.label} className="text-center">
                <div className="text-3xl font-bold font-display gradient-text mb-1">{f.stat}</div>
                <div className="text-slate-400 text-sm">{f.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Process Steps */}
      <section className="section bg-slate-950">
        <div className="container-custom">
          <div className="text-center mb-16">
            <h2 className="section-title font-display">Manufacturing <span className="gradient-text">Process</span></h2>
          </div>
          <div className="relative">
            {/* Vertical line on desktop */}
            <div className="hidden lg:block absolute left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-brand-500 via-slate-700 to-transparent -translate-x-1/2" />

            <div className="space-y-12">
              {steps.map((s, i) => (
                <div key={s.step} className={`flex items-center gap-8 flex-col lg:flex-row ${i % 2 === 1 ? 'lg:flex-row-reverse' : ''}`}>
                  {/* Content */}
                  <div className="flex-1">
                    <div className={`card card-hover group ${i % 2 === 1 ? 'lg:text-right' : ''}`}>
                      <div className={`flex items-center gap-3 mb-4 ${i % 2 === 1 ? 'lg:flex-row-reverse' : ''}`}>
                        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center text-2xl shrink-0 group-hover:scale-110 transition-transform`}>{s.icon}</div>
                        <div>
                          <div className="text-brand-400 text-xs font-mono font-bold">Step {s.step}</div>
                          <h3 className="text-white font-bold text-lg">{s.title}</h3>
                        </div>
                      </div>
                      <p className="text-slate-400 text-sm leading-relaxed">{s.desc}</p>
                    </div>
                  </div>
                  {/* Center node */}
                  <div className="hidden lg:flex w-12 h-12 bg-slate-900 border-2 border-brand-500 rounded-full items-center justify-center shrink-0 z-10">
                    <span className="text-brand-400 font-bold text-xs">{s.step}</span>
                  </div>
                  <div className="flex-1 hidden lg:block" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Battery Traceability */}
      <section className="section bg-slate-900">
        <div className="container-custom text-center">
          <h2 className="section-title font-display mb-4">Full <span className="gradient-text">Batch Traceability</span></h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto mb-10">
            Every battery gets a unique Batch ID with complete production history — from raw cells to final dispatch.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
            {[
              { icon: '🔍', title: 'Batch ID', desc: 'Unique traceable ID on every pack (e.g. SI-BATCH-2024-0042)' },
              { icon: '📱', title: 'QR Code', desc: 'Scan to get full production history, QC results, and certificates' },
              { icon: '🛡️', title: 'Warranty Link', desc: 'Batch ID linked to warranty system for rapid claim resolution' },
            ].map(t => (
              <div key={t.title} className="card card-hover text-center">
                <div className="text-4xl mb-4">{t.icon}</div>
                <h3 className="text-white font-bold mb-2">{t.title}</h3>
                <p className="text-slate-400 text-sm">{t.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}
