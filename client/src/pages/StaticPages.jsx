import { motion } from 'framer-motion';
import { FiMail, FiPhone, FiMapPin, FiSend } from 'react-icons/fi';
import { useState } from 'react';
import toast from 'react-hot-toast';

// ──────────────────────────────────────────────────────────────
// AboutPage
// ──────────────────────────────────────────────────────────────
export function AboutPage() {
  const team = [
    { name:'Arjun Mehta',  role:'Founder & CEO',      img:'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200' },
    { name:'Priya Sharma', role:'Creative Director',  img:'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200' },
    { name:'Karan Nair',   role:'Head of Operations', img:'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200' },
  ];

  return (
    <div className="page-enter">
      {/* Hero */}
      <section className="bg-primary py-20">
        <div className="container-custom text-center">
          <motion.div initial={{ opacity:0,y:30 }} animate={{ opacity:1,y:0 }}>
            <h1 className="font-display text-5xl text-white font-bold mb-4">Our Story</h1>
            <p className="text-gray-400 max-w-xl mx-auto text-lg">
              Born from a passion for premium fashion and a commitment to making quality clothing accessible to everyone.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Mission */}
      <section className="container-custom py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <p className="text-accent font-medium mb-2">Who We Are</p>
            <h2 className="section-title mb-4">Crafting Fashion for Every Moment</h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              ThreadCraft was founded in 2020 with a simple belief: everyone deserves access to premium, well-crafted clothing without breaking the bank. We work directly with artisans and factories across India to bring you fashion that's both beautiful and responsibly made.
            </p>
            <p className="text-gray-600 leading-relaxed mb-6">
              From everyday essentials to statement pieces, our curated collections are designed to make you feel confident and comfortable — whatever the occasion.
            </p>
            <div className="grid grid-cols-3 gap-4">
              {[['50K+','Happy Customers'],['2K+','Products'],['50+','Cities Served']].map(([n,l]) => (
                <div key={l} className="card p-4 text-center">
                  <p className="text-2xl font-bold text-accent">{n}</p>
                  <p className="text-xs text-gray-500">{l}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=600"
              alt="Our Story"
              className="rounded-3xl w-full aspect-square object-cover"
            />
            <div className="absolute -bottom-4 -left-4 bg-accent text-white rounded-2xl p-5 shadow-xl">
              <p className="text-2xl font-bold">Since 2020</p>
              <p className="text-sm text-white/80">Made in India 🇮🇳</p>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="bg-white py-16">
        <div className="container-custom">
          <h2 className="section-title text-center mb-10">Our Values</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { emoji:'🌿', title:'Sustainability',  desc:'We partner with eco-conscious suppliers and use sustainable materials wherever possible.' },
              { emoji:'✨', title:'Quality First',    desc:'Every product goes through rigorous quality checks before it reaches your doorstep.' },
              { emoji:'❤️', title:'Customer Love',    desc:'Our team is dedicated to ensuring you have the best shopping experience, always.' },
            ].map(v => (
              <motion.div key={v.title} whileHover={{ y:-4 }} className="card p-6 text-center">
                <div className="text-4xl mb-4">{v.emoji}</div>
                <h3 className="font-display font-bold text-xl mb-2">{v.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{v.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="container-custom py-16">
        <h2 className="section-title text-center mb-10">Meet the Team</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
          {team.map((m,i) => (
            <motion.div key={m.name} initial={{ opacity:0,y:20 }} whileInView={{ opacity:1,y:0 }} viewport={{ once:true }} transition={{ delay:i*0.1 }}
              className="card p-5 text-center">
              <img src={m.img} alt={m.name} className="w-20 h-20 rounded-full object-cover mx-auto mb-3" />
              <p className="font-semibold">{m.name}</p>
              <p className="text-xs text-accent">{m.role}</p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}

// ──────────────────────────────────────────────────────────────
// ContactPage
// ──────────────────────────────────────────────────────────────
export function ContactPage() {
  const [form, setForm] = useState({ name:'', email:'', subject:'', message:'' });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    await new Promise(r => setTimeout(r, 1200)); // simulate send
    toast.success('Message sent! We\'ll get back to you within 24 hours.');
    setForm({ name:'',email:'',subject:'',message:'' });
    setSending(false);
  };

  return (
    <div className="page-enter">
      {/* Hero */}
      <section className="bg-primary py-16">
        <div className="container-custom text-center">
          <h1 className="font-display text-5xl text-white font-bold mb-3">Get in Touch</h1>
          <p className="text-gray-400 max-w-md mx-auto">Have a question or need help? We're here for you 24/7.</p>
        </div>
      </section>

      <section className="container-custom py-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Contact Info */}
          <div className="space-y-4">
            {[
              { icon:FiMapPin, title:'Visit Us',    text:'42 Fashion Street\nCoimbatore, TN 641001' },
              { icon:FiPhone,  title:'Call Us',     text:'+91 98765 43210\nMon–Sat, 10AM–6PM IST' },
              { icon:FiMail,   title:'Email Us',    text:'support@threadcraft.in\nWe reply within 24h' },
            ].map(c => (
              <div key={c.title} className="card p-5 flex gap-4">
                <div className="w-11 h-11 bg-accent/10 rounded-xl flex items-center justify-center shrink-0">
                  <c.icon className="text-accent text-lg" />
                </div>
                <div>
                  <p className="font-semibold text-sm mb-1">{c.title}</p>
                  <p className="text-gray-500 text-sm whitespace-pre-line">{c.text}</p>
                </div>
              </div>
            ))}

            {/* Map placeholder */}
            <div className="card overflow-hidden h-40 bg-gray-100 flex items-center justify-center text-gray-400 text-sm">
              📍 Coimbatore, Tamil Nadu, India
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="card p-6 space-y-4">
              <h3 className="font-display text-xl font-bold mb-2">Send a Message</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5">Name</label>
                  <input type="text" value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))} required className="input-field" placeholder="Your name" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Email</label>
                  <input type="email" value={form.email} onChange={e=>setForm(p=>({...p,email:e.target.value}))} required className="input-field" placeholder="you@email.com" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Subject</label>
                <select value={form.subject} onChange={e=>setForm(p=>({...p,subject:e.target.value}))} className="input-field">
                  <option value="">Select a topic</option>
                  <option>Order Issue</option>
                  <option>Returns & Exchange</option>
                  <option>Payment Problem</option>
                  <option>Product Query</option>
                  <option>General Enquiry</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Message</label>
                <textarea rows={5} value={form.message} onChange={e=>setForm(p=>({...p,message:e.target.value}))} required className="input-field resize-none" placeholder="Describe your issue or question..." />
              </div>
              <button type="submit" disabled={sending} className="btn-primary flex items-center gap-2">
                {sending
                  ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  : <FiSend />
                }
                {sending ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
