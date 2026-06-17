import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import api from '../../services/api';
import { FiMail, FiPhone, FiMapPin, FiSend, FiCheck, FiClock } from 'react-icons/fi';
import toast from 'react-hot-toast';

const contactInfo = [
  { icon: FiMapPin, label: 'Address', value: 'Plot 42, MIDC Industrial Area, Chinchwad, Pune, Maharashtra – 411019', color: 'text-brand-400', bg: 'bg-brand-500/10' },
  { icon: FiPhone, label: 'Phone', value: '+91 98000 00000', color: 'text-blue-400', bg: 'bg-blue-500/10' },
  { icon: FiMail, label: 'Email', value: 'info@stoneindia.com', color: 'text-purple-400', bg: 'bg-purple-500/10' },
  { icon: FiClock, label: 'Working Hours', value: 'Mon – Sat: 9:00 AM – 6:00 PM IST', color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
];

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', company: '', subject: '', message: '', type: 'General Enquiry' });
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/public/contact', form);
      setSent(true);
      toast.success('Message sent! Our team will contact you within 24 hours.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send message. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const enquiryTypes = ['General Enquiry', 'Product Quote', 'Technical Support', 'Partnership', 'Warranty', 'Career'];

  return (
    <div className="min-h-screen">
      <Helmet>
        <title>Contact Us | Stone India Pvt. Ltd. - EV Battery Experts</title>
        <meta name="description" content="Get in touch with Stone India for battery quotes, technical support, or partnership inquiries. Located in MIDC Chinchwad, Pune." />
      </Helmet>
      <Navbar />
      <section className="pt-32 pb-16 px-4 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950 to-slate-900" />
        <div className="container-custom relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-500/10 border border-brand-500/30 mb-6">
            <span className="text-brand-400 text-sm font-medium">Contact Us</span>
          </div>
          <h1 className="font-display font-black text-4xl md:text-6xl mb-4">Get In <span className="gradient-text">Touch</span></h1>
          <p className="text-slate-400 text-xl max-w-xl mx-auto">Questions about our batteries? Request a quote, technical support, or partnership discussions.</p>
        </div>
      </section>

      <section className="section bg-slate-950">
        <div className="container-custom">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            {/* Contact Info */}
            <div className="space-y-5">
              <h2 className="text-white font-bold text-xl mb-6">Contact Information</h2>
              {contactInfo.map(c => (
                <div key={c.label} className="flex items-start gap-4 p-4 card card-hover group">
                  <div className={`w-10 h-10 rounded-xl ${c.bg} flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform`}>
                    <c.icon className={`w-5 h-5 ${c.color}`} />
                  </div>
                  <div>
                    <div className="text-slate-400 text-xs mb-0.5">{c.label}</div>
                    <div className="text-white text-sm font-medium">{c.value}</div>
                  </div>
                </div>
              ))}

              {/* Map placeholder */}
              <div className="rounded-2xl overflow-hidden h-48 bg-slate-800 border border-slate-700 flex items-center justify-center">
                <div className="text-center">
                  <FiMapPin className="w-8 h-8 text-brand-400 mx-auto mb-2" />
                  <p className="text-slate-400 text-sm">MIDC Chinchwad, Pune</p>
                  <p className="text-slate-500 text-xs">Maharashtra, India</p>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-2">
              {sent ? (
                <div className="card flex flex-col items-center justify-center py-16 text-center shadow-2xl shadow-brand-500/5">
                  <div className="w-20 h-20 bg-brand-500/20 rounded-full flex items-center justify-center mb-6 animate-pulse">
                    <FiCheck className="w-10 h-10 text-brand-400" />
                  </div>
                  <h3 className="text-white font-bold text-2xl mb-3">Message Sent!</h3>
                  <p className="text-slate-400 max-w-sm">Thank you for reaching out. Our team will get back to you within 24 business hours.</p>
                  <button onClick={() => { setSent(false); setForm({ name: '', email: '', phone: '', company: '', subject: '', message: '', type: 'General Enquiry' }); }}
                    className="btn-outline mt-8">Send Another Message</button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="card space-y-5 shadow-2xl shadow-slate-950/50">
                  <h2 className="text-white font-bold text-xl">Send us a Message</h2>

                  {/* Enquiry Type */}
                  <div>
                    <label className="label">Enquiry Type</label>
                    <div className="flex flex-wrap gap-2">
                      {enquiryTypes.map(t => (
                        <button key={t} type="button" onClick={() => setForm({ ...form, type: t })}
                          className={`px-4 py-2 rounded-xl text-xs font-medium border transition-all ${
                            form.type === t ? 'bg-brand-500 border-brand-500 text-white' : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-brand-500/50'
                          }`}>{t}</button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div><label className="label">Full Name *</label><input id="contact-name" className="input" placeholder="Your name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></div>
                    <div><label className="label">Email *</label><input id="contact-email" type="email" className="input" placeholder="your@email.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required /></div>
                    <div><label className="label">Phone</label><input id="contact-phone" className="input" placeholder="+91 9800000000" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></div>
                    <div><label className="label">Company / Organisation</label><input id="contact-company" className="input" placeholder="Your company name" value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} /></div>
                  </div>

                  <div><label className="label">Subject *</label><input id="contact-subject" className="input" placeholder="Brief subject of your enquiry" value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} required /></div>

                  <div><label className="label">Message *</label>
                    <textarea id="contact-message" className="input resize-none" rows={5}
                      placeholder="Describe your requirements, quantity needed, vehicle application, timeline, etc."
                      value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} required />
                  </div>

                  <button type="submit" id="contact-submit" disabled={loading}
                    className="btn-primary w-full flex items-center justify-center gap-3 py-4 text-base shadow-lg shadow-brand-500/20 active:scale-[0.98] transition-all">
                    {loading ? (
                      <><div className="w-5 h-5 border-2 border-white/50 border-t-white rounded-full animate-spin" /> Sending...</>
                    ) : (
                      <><FiSend className="w-5 h-5" /> Send Message</>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}
