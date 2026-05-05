import {
  ArrowRight,
  Bot,
  CheckCircle2,
  LayoutDashboard,
  Mail,
  MessageSquareText,
  ShieldCheck,
  Workflow
} from 'lucide-react';
import ChatWidget from '../components/ChatWidget.jsx';

const services = [
  {
    icon: Bot,
    title: 'AI Website Chatbot',
    copy: 'Answers visitor questions using your saved FAQ and business knowledge.'
  },
  {
    icon: Workflow,
    title: 'Lead Capture Flow',
    copy: 'Collects name, email, phone, and requirement during real conversations.'
  },
  {
    icon: LayoutDashboard,
    title: 'Admin Knowledge Panel',
    copy: 'Lets your team update chatbot answers without touching the codebase.'
  }
];

const outcomes = ['FAQ automation', 'Lead storage in MySQL', 'Session memory', 'Admin dashboard'];

export default function WebsiteDemo({ navigate }) {
  return (
    <main className="site-page">
      <nav className="top-nav">
        <button className="brand-button" type="button" onClick={() => navigate('/')}>
          <MessageSquareText size={22} />
          <span>AssistFlow AI</span>
        </button>
        <div className="nav-actions">
          <button type="button" onClick={() => navigate('/admin')} className="ghost-button">
            Admin Panel
          </button>
          <a className="primary-link" href="#contact">
            Request Demo
          </a>
        </div>
      </nav>

      <section className="hero-section">
        <div className="hero-content">
          <p className="eyebrow">AI chatbot demo for service businesses</p>
          <h1>Turn website visitors into qualified enquiries.</h1>
          <p className="hero-copy">
            This demo shows a production-style website chatbot connected to a knowledge base, short
            session memory, admin controls, and lead capture.
          </p>
          <div className="hero-actions">
            <a className="primary-button" href="#contact">
              <Mail size={18} />
              Start a Project
            </a>
            <button className="secondary-button" type="button" onClick={() => navigate('/admin')}>
              <ShieldCheck size={18} />
              View Admin
            </button>
          </div>
        </div>
      </section>

      <section className="section-band">
        <div className="section-heading">
          <p className="eyebrow">What the chatbot can do</p>
          <h2>Helpful answers, practical handoff, clean admin control.</h2>
        </div>
        <div className="service-grid">
          {services.map((service) => {
            const Icon = service.icon;
            return (
              <article className="service-card" key={service.title}>
                <span className="service-icon">
                  <Icon size={22} />
                </span>
                <h3>{service.title}</h3>
                <p>{service.copy}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="proof-band" id="contact">
        <div>
          <p className="eyebrow">Client-ready project scope</p>
          <h2>Built for demos, discovery calls, and portfolio review.</h2>
        </div>
        <div className="outcome-list">
          {outcomes.map((item) => (
            <span key={item}>
              <CheckCircle2 size={18} />
              {item}
            </span>
          ))}
        </div>
        <a className="primary-button compact" href="mailto:hello@example.com">
          Contact Sales
          <ArrowRight size={17} />
        </a>
      </section>

      <ChatWidget />
    </main>
  );
}
