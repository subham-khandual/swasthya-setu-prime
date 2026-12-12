import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  Activity, ArrowRight, Baby, Bone, Bot, Brain, CalendarDays, Check, CheckCircle2,
  Clock, Droplets, FileText, Globe, Headphones, HeartPulse, Hospital, Lock,
  MessageSquare, Pill, Ribbon, Send, ShieldCheck, Sparkles, Stethoscope,
  UserPlus, Zap,
} from 'lucide-react';
import heroImage from '../../assets/landing-hero-medical.jpg';
import heroFloatingIcon from '../../assets/home-floating-icon.jpg';
import homeVitalsImg from '../../assets/home-vitals-circle.jpg';
import homeConsultImg from '../../assets/home-digital-consult.jpg';
import { openFloatingSayraa } from './FloatingSayraaWidget';
import { PublicFaqSection, PublicFooter, PublicHeader } from './PublicPageLayout';
import { usePageSeo } from '../../utils/usePageSeo';
import './LandingPage.css';

gsap.registerPlugin(ScrollTrigger);

const services = [
  { icon: Stethoscope, title: 'Doctor Consultation', text: 'Online & In-Person Consultation', path: '/find-doctors', tone: 'blue' },
  { icon: Pill, title: 'Medicine Services', text: 'Order Medicines Online', path: '/medicines-info', tone: 'green' },
  { icon: Droplets, title: 'Blood Bank', text: 'Find & Donate Blood', path: '/blood-bank-info', tone: 'purple' },
  { icon: ShieldCheck, title: 'Healthcare Support', text: 'Emergency & General Help', path: '/services', tone: 'orange' },
];

const specialtyServices = [
  { icon: Ribbon, title: 'Cancer Care (Oncology)', text: 'Screening, specialist consults & follow-up', path: '/services', tone: 'purple' },
  { icon: Baby, title: 'Gynecology', text: 'Women’s health & maternity support', path: '/services', tone: 'orange' },
  { icon: HeartPulse, title: 'Cardiology', text: 'Heart health & preventive cardiac care', path: '/services', tone: 'blue' },
  { icon: Brain, title: 'Neurology', text: 'Brain, migraine & nerve consultations', path: '/services', tone: 'purple' },
  { icon: Bone, title: 'Orthopedics', text: 'Joint, bone & spine treatment', path: '/services', tone: 'green' },
  { icon: Stethoscope, title: 'Pediatrics', text: 'Child health, growth & vaccinations', path: '/services', tone: 'blue' },
  { icon: Activity, title: 'Physiotherapy', text: 'Mobility rehab & pain recovery therapy', path: '/services', tone: 'green' },
  { icon: Sparkles, title: 'Medical Spa & Wellness', text: 'Holistic stress relief & guided recovery', path: '/services', tone: 'orange' },
];

const steps = [
  { num: '1', icon: UserPlus, title: 'Register', text: 'Create your account in seconds.', tone: 'blue' },
  { num: '2', icon: CalendarDays, title: 'Choose Service', text: 'Book appointment or select service.', tone: 'orange' },
  { num: '3', icon: CheckCircle2, title: 'Get Support', text: 'Receive expert healthcare support.', tone: 'green' },
];

const whyItems = [
  { icon: ShieldCheck, title: 'Verified Doctors', text: 'Trusted & Certified Experts', tone: 'green' },
  { icon: Lock, title: 'Secure Platform', text: 'Your Data is Safe', tone: 'blue' },
  { icon: Zap, title: 'Easy Access', text: 'Anytime, Anywhere', tone: 'purple' },
  { icon: Headphones, title: 'Reliable Support', text: 'Always Here to Help', tone: 'orange' },
];

const impactStats = [
  { icon: Stethoscope, value: '500+', label: 'Verified Doctors & Clinics', tone: 'blue' },
  { icon: FileText, value: '100%', label: 'Digital EHR & Lab Reports', tone: 'green' },
  { icon: Droplets, value: '8 Groups', label: 'Live Blood Bank Matching', tone: 'purple' },
  { icon: Clock, value: '24/7', label: 'Emergency & Ambulance Care', tone: 'orange' },
];

const appHighlights = [
  'Instant doctor appointment & video consultation',
  'Live blood availability & ambulance dispatch tracking',
  'Digital prescriptions, lab reports & transparent billing',
  'Sayraa AI assistant for quick symptom guidance',
];

const sayraaPrompts = [
  {
    label: 'Fever & headache since morning',
    reply: 'Stay hydrated, rest, and monitor temperature. If fever exceeds 101°F or lasts over 48 hours, Sayraa AI Doctor recommends booking a General Physician.',
  },
  {
    label: 'First-aid for minor burn',
    reply: 'Cool the area under running room-temperature water for 15–20 minutes. Avoid ice or butter, and cover loosely with a clean sterile cloth.',
  },
  {
    label: 'Hindi / Odia health guidance',
    reply: 'Sayraa AI Assistant & AI Doctor respond in English, Hindi, Odia, and other regional languages so every citizen gets clear care guidance.',
  },
];

function LandingPage() {
  const [activePrompt, setActivePrompt] = useState(0);
  const pageRef = useRef(null);
  const reducedMotion = useReducedMotion();

  usePageSeo({
    title: 'Swasthya Setu | Connected Healthcare, Ayurveda & Wellness for Odisha',
    description:
      'Consult verified doctors, browse nearby medicine stores, order 42 AyurSetu Ayurvedic formulations, book Medical Spa & Physiotherapy sessions, and access 24/7 emergency ambulance care in Odisha.',
    path: '/',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'What services does Swasthya Setu provide?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Swasthya Setu offers doctor consultations, nearby medicine stores, AyurSetu Ayurvedic medicines, clinical Medical Spa therapies, Physiotherapy, blood bank & donor matching, diagnostic blood tests, EHR health records, and 24/7 ambulance tracking.',
          },
        },
        {
          '@type': 'Question',
          name: 'Can I browse Swasthya Setu services without logging in?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. Anyone can browse the dashboard, doctors, pharmacies, AyurSetu Ayurvedic medicines, Medical Spa, and Physiotherapy without logging in. Authentication is required only when booking, ordering, or submitting requests.',
          },
        },
      ],
    },
  });

  useEffect(() => {
    if (reducedMotion || !pageRef.current) return undefined;
    const page = pageRef.current;
    const context = gsap.context(() => {
      gsap.fromTo(
        '.clay-hero-copy > *',
        { autoAlpha: 0, y: 20 },
        { autoAlpha: 1, y: 0, duration: 0.55, stagger: 0.08, ease: 'power3.out', clearProps: 'all' }
      );
      gsap.utils.toArray('[data-clay-reveal]', page).forEach((el) => {
        gsap.fromTo(
          el,
          { autoAlpha: 0, y: 24 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.6,
            ease: 'power2.out',
            clearProps: 'all',
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          }
        );
      });
      ['.clay-service-card', '.clay-specialty-card', '.clay-step-card', '.clay-why-card', '.clay-impact-card'].forEach((selector) => {
        const items = gsap.utils.toArray(selector, page);
        if (!items.length) return;
        gsap.fromTo(
          items,
          { autoAlpha: 0, y: 20, scale: 0.97 },
          {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            duration: 0.5,
            stagger: 0.06,
            ease: 'power2.out',
            clearProps: 'all',
            scrollTrigger: { trigger: items[0], start: 'top 88%', once: true },
          }
        );
      });
    }, page);
    return () => context.revert();
  }, [reducedMotion]);

  useEffect(() => {
    if (reducedMotion) return undefined;
    const lenis = new Lenis({ autoRaf: false, anchors: true, lerp: 0.09, smoothWheel: true });
    const updateScroll = (time) => lenis.raf(time * 1000);
    const updateScrollTriggers = () => ScrollTrigger.update();
    gsap.ticker.add(updateScroll);
    lenis.on('scroll', updateScrollTriggers);
    return () => {
      gsap.ticker.remove(updateScroll);
      lenis.off('scroll', updateScrollTriggers);
      lenis.destroy();
    };
  }, [reducedMotion]);

  return (
    <main ref={pageRef} className="public-landing clay-v5" id="home">
      <PublicHeader />

      {/* Hero Section */}
      <section className="clay-hero" aria-labelledby="clay-hero-title">
        <img
          src={heroImage}
          alt="Swasthya Setu compassionate healthcare banner"
          className="clay-hero-bg-img"
          fetchpriority="high"
          decoding="sync"
        />
        <div className="clay-hero-overlay" aria-hidden="true" />
        <div className="clay-hero-floating-icon" title="Swasthya Setu Care">
          <img src={heroFloatingIcon} alt="Swasthya Setu care icon" />
        </div>
        <div className="clay-shell clay-hero-grid">
          <div className="clay-hero-copy">
            <span className="clay-pill-badge">
              <ShieldCheck size={15} /> Trusted · Secure · Accessible
            </span>
            <h1 id="clay-hero-title">
              Swasthya Setu
              <span>Your Complete Healthcare Companion</span>
            </h1>
            <p className="clay-hero-sub">
              Consult doctors, get medicines, check blood availability, and access healthcare services, all in one place.
            </p>
            <div className="clay-hero-actions">
              <Link to="/services" className="clay-btn-primary clay-btn-lg">
                <Sparkles size={17} /> Explore Services <ArrowRight size={16} />
              </Link>
              <button type="button" onClick={openFloatingSayraa} className="clay-btn-secondary clay-btn-lg">
                <Bot size={17} /> Ask Sayraa AI
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Our Services + Medical Specialties & Wellness */}
      <section className="clay-section" id="services">
        <div className="clay-shell">
          <div className="clay-section-head" data-clay-reveal>
            <span className="clay-kicker">Our Services</span>
            <h2>Comprehensive Healthcare Services</h2>
          </div>
          <div className="clay-services-grid" data-clay-reveal>
            {services.map(({ icon: Icon, title, text, path, tone }) => (
              <Link to={path} className={`clay-service-card tone-${tone}`} key={title}>
                <article>
                  <span className="clay-service-icon"><Icon size={30} strokeWidth={2} /></span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                  <span className="clay-card-link">Learn More <ArrowRight size={14} /></span>
                </article>
              </Link>
            ))}
          </div>

          <div className="clay-specialty-header" data-clay-reveal>
            <h3>Specialized Departments, Physiotherapy &amp; Medical Spa</h3>
            <Link to="/services" className="clay-card-link">
              View All Services <ArrowRight size={14} />
            </Link>
          </div>
          <div className="clay-specialty-grid" data-clay-reveal>
            {specialtyServices.map(({ icon: Icon, title, text, path, tone }) => (
              <Link to={path} className={`clay-specialty-card tone-${tone}`} key={title}>
                <span className="clay-specialty-icon"><Icon size={22} /></span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="clay-section clay-steps-band" id="how-it-works">
        <div className="clay-shell clay-steps-layout" data-clay-reveal>
          <div className="clay-steps-intro">
            <span className="clay-kicker">How It Works</span>
            <h2>Get Healthcare in 3 Simple Steps</h2>
            <p>Access quality healthcare services quickly and easily from anywhere.</p>
            <Link to="/select-role" className="clay-btn-primary">
              Start Now <ArrowRight size={15} />
            </Link>
            <div className="clay-steps-media-frame">
              <img src={homeVitalsImg} alt="Connected vitals monitoring and clinical care" />
            </div>
          </div>
          <div className="clay-steps-grid">
            {steps.map(({ num, icon: Icon, title, text, tone }, idx) => (
              <article className={`clay-step-card step-${tone}`} key={title}>
                <span className="clay-step-num">{num}</span>
                <span className="clay-step-icon"><Icon size={26} /></span>
                <h3>{title}</h3>
                <p>{text}</p>
                {idx < steps.length - 1 && <ArrowRight className="clay-step-arrow" size={18} aria-hidden="true" />}
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Platform Impact */}
      <section className="clay-section clay-impact-band clay-impact-pink-purple" aria-label="Platform impact">
        <div className="clay-shell" data-clay-reveal>
          <div className="clay-impact-head">
            <div>
              <span className="clay-kicker clay-kicker-light">TRUSTED CARE NETWORK</span>
              <h2>Built for fast, reliable healthcare access</h2>
            </div>
            <p>Connecting patients, doctors, pharmacies, blood banks, and emergency responders in one unified platform.</p>
          </div>
          <div className="clay-impact-grid">
            {impactStats.map(({ icon: Icon, value, label, tone }) => (
              <article className={`clay-impact-card tone-${tone}`} key={label}>
                <span className="clay-impact-icon"><Icon size={24} /></span>
                <div>
                  <strong>{value}</strong>
                  <small>{label}</small>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose + Your Health, Our Priority */}
      <section className="clay-section" id="citizens">
        <div className="clay-shell clay-why-layout" data-clay-reveal>
          <div className="clay-why-block">
            <h2>Why Choose Swasthya Setu?</h2>
            <div className="clay-why-grid">
              {whyItems.map(({ icon: Icon, title, text, tone }) => (
                <article className={`clay-why-item tone-${tone}`} key={title}>
                  <span className="clay-why-icon"><Icon size={22} /></span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </article>
              ))}
            </div>
          </div>

          <aside className="clay-priority-card">
            <span className="clay-priority-icon"><HeartPulse size={28} /></span>
            <div>
              <h3>Your Health, Our Priority</h3>
              <p>Because a healthy you builds a healthier tomorrow.</p>
              <Link to="/services" className="clay-btn-green">
                Learn More <ArrowRight size={15} />
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {/* One-App Experience Preview */}
      <section className="clay-section clay-preview-band" aria-label="One-app healthcare experience">
        <div className="clay-shell clay-preview-layout" data-clay-reveal>
          <div className="clay-preview-copy">
            <span className="clay-kicker">ONE-APP EXPERIENCE</span>
            <h2>All your health tools in one calm workspace</h2>
            <p>Manage appointments, prescriptions, blood requests, and emergency support without switching apps.</p>
            <ul className="clay-preview-list">
              {appHighlights.map((item) => (
                <li key={item}>
                  <span className="clay-check-dot"><Check size={14} strokeWidth={3} /></span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Link to="/dashboard" className="clay-btn-primary clay-btn-lg">
              Launch Dashboard <ArrowRight size={16} />
            </Link>
          </div>

          <div className="clay-preview-stage">
            <div className="clay-device-card">
              <div className="clay-device-top">
                <span className="clay-device-dot" />
                <strong>Swasthya Setu · Patient Hub</strong>
                <span className="clay-device-pill"><Sparkles size={12} /> Live</span>
              </div>
              <div className="clay-device-welcome">
                <small>GOOD HEALTH, SIMPLIFIED</small>
                <h3>Welcome back, Citizen</h3>
              </div>
              <div className="clay-device-tiles">
                <div className="clay-mini-tile tone-blue"><Stethoscope size={20} /><span>Book Doctor</span></div>
                <div className="clay-mini-tile tone-green"><Pill size={20} /><span>Order Meds</span></div>
                <div className="clay-mini-tile tone-purple"><Droplets size={20} /><span>Blood Bank</span></div>
                <div className="clay-mini-tile tone-orange"><Activity size={20} /><span>Emergency SOS</span></div>
              </div>
              <div className="clay-device-footer">
                <span><span className="clay-live-dot" /> Next Appointment · Today, 4:30 PM</span>
                <ArrowRight size={14} />
              </div>
            </div>

            <div className="clay-preview-float">
              <span className="clay-float-badge"><ShieldCheck size={18} /></span>
              <div>
                <strong>Live Care Sync</strong>
                <small>EHR &amp; Reports Ready</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 24/7 Multilingual AI Assistant & AI Doctor — Sayraa */}
      <section className="clay-section clay-sayraa-band" id="sayraa-ai" aria-label="24/7 Multilingual AI Assistant Support Sayraa">
        <div className="clay-shell clay-sayraa-layout" data-clay-reveal>
          <div className="clay-sayraa-card">
            <div className="clay-sayraa-head">
              <span className="clay-sayraa-avatar"><Bot size={22} /></span>
              <div>
                <strong>Sayraa AI Assistant &amp; AI Doctor</strong>
                <small><span className="clay-live-dot" /> 24/7 Online · Multilingual (EN / HI / OR)</small>
              </div>
              <span className="clay-sayraa-badge"><Sparkles size={12} /> Multilingual AI</span>
            </div>

            <div className="clay-sayraa-chat">
              <div className="clay-bubble-user">
                <MessageSquare size={14} />
                <span>{sayraaPrompts[activePrompt].label}</span>
              </div>
              <div className="clay-bubble-ai">
                <strong>Sayraa</strong>
                <p>{sayraaPrompts[activePrompt].reply}</p>
              </div>
            </div>

            <div className="clay-sayraa-pills" role="group" aria-label="Sample Sayraa questions">
              {sayraaPrompts.map((item, idx) => (
                <button
                  key={item.label}
                  type="button"
                  className={`clay-prompt-pill${activePrompt === idx ? ' is-active' : ''}`}
                  onClick={() => setActivePrompt(idx)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="clay-sayraa-copy">
            <span className="clay-kicker clay-kicker-purple">24/7 MULTILINGUAL AI ASSISTANT &amp; AI DOCTOR</span>
            <h2>Instant AI health &amp; doctor guidance in your language</h2>
            <p>
              <strong>Sayraa AI Assistant</strong> and <strong>Sayraa AI Doctor</strong> work together 24/7 as a
              multilingual healthcare companion, offering first-aid steps, symptom triage, and specialist guidance
              in English, Hindi, Odia, and more.
            </p>
            <div className="clay-sayraa-features">
              <div className="clay-sayraa-feat tone-purple">
                <span><Bot size={18} /></span>
                <div>
                  <strong>Sayraa AI Assistant</strong>
                  <small>24/7 rapid first-aid &amp; everyday health guidance</small>
                </div>
              </div>
              <div className="clay-sayraa-feat tone-blue">
                <span><Stethoscope size={18} /></span>
                <div>
                  <strong>Sayraa AI Doctor</strong>
                  <small>Smart symptom triage &amp; specialist recommendations</small>
                </div>
              </div>
              <div className="clay-sayraa-feat tone-orange">
                <span><Globe size={18} /></span>
                <div>
                  <strong>Multilingual Assistant</strong>
                  <small>Communicate comfortably in English, Hindi, Odia &amp; more</small>
                </div>
              </div>
            </div>
            <button type="button" onClick={openFloatingSayraa} className="clay-btn-purple clay-btn-lg">
              <Send size={16} /> Chat with Sayraa <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {/* Connected Digital Care Showcase */}
      <section className="clay-section" aria-label="Connected digital consultation">
        <div className="clay-shell clay-about-feature-grid" data-clay-reveal>
          <div className="clay-about-feature-copy">
            <span className="clay-kicker">WHY SWASTHYA SETU</span>
            <h2>Smart Clinical Consultations &amp; Connected Care</h2>
            <p>
              From verified specialist visits and digital EHR records to instant lab reports and medicine delivery,
              every step of your care stays connected.
            </p>
            <ul className="clay-about-feature-list">
              {whyItems.map(({ title, text }) => (
                <li key={title}>
                  <CheckCircle2 size={18} />
                  <span><strong>{title}:</strong> {text}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="clay-hero-frame">
            <img src={homeConsultImg} alt="Doctor using digital healthcare tools during consultation" />
          </div>
        </div>
      </section>

      <PublicFaqSection />
      <PublicFooter />
    </main>
  );
}

export default LandingPage;
