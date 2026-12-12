import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight, Bell, ChevronDown, Globe, Mail, MapPin, Menu, Minus, Phone, Plus, X,
} from 'lucide-react';
import { FaFacebookF, FaInstagram, FaLinkedinIn } from 'react-icons/fa';
import careImage from '../../assets/landing-care-followup.webp';
import swasthyaLogo from '../../assets/SwasthyaSetuLogo.png';
import FloatingSayraaWidget from './FloatingSayraaWidget';

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'Services', to: '/services' },
  {
    label: 'Care & Doctors',
    to: '/find-doctors',
    children: [
      { label: 'Physiotherapy', to: '/physiotherapy', desc: 'Mobility, Spine & Rehab' },
      { label: 'Medical Spa', to: '/medical-spa', desc: 'Doctor-Guided Stress & Wellness' },
      { label: 'AyurSetu', to: '/ayursetu', desc: 'Jadi Buti, Desi Upachar & Vaidyas' },
    ],
  },
  { label: 'Medicines', to: '/medicines-info' },
  { label: 'Blood Bank', to: '/blood-bank-info' },
  { label: 'About Us', to: '/about-us' },
];

export function PublicHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [careOpen, setCareOpen] = useState(false);
  const dropdownRef = useRef(null);
  const { pathname } = useLocation();
  const closeMenu = () => {
    setMenuOpen(false);
    setCareOpen(false);
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setCareOpen(false);
    };
    const onClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setCareOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  return (
    <header className="clay-header">
      <div className="clay-shell clay-header-inner">
        <Link className="clay-brand" to="/" onClick={closeMenu}>
          <img src={swasthyaLogo} alt="Swasthya Setu Logo" className="clay-brand-logo-img" />
          <span className="clay-brand-text">
            <strong>Swasthya Setu</strong>
            <small>Health for a Better Tomorrow</small>
          </span>
        </Link>

        <button
          type="button"
          className="clay-menu-btn"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((o) => !o)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <nav className={`clay-nav${menuOpen ? ' is-open' : ''}`} aria-label="Main navigation">
          {navLinks.map((item) => {
            if (item.children) {
              const childActive = pathname === item.to || item.children.some((c) => pathname === c.to);
              return (
                <div
                  key={item.label}
                  ref={dropdownRef}
                  className={`clay-nav-dropdown${careOpen ? ' is-open' : ''}`}
                  onMouseEnter={() => setCareOpen(true)}
                  onMouseLeave={() => setCareOpen(false)}
                >
                  <div className={`clay-nav-trigger${childActive ? ' is-active' : ''}`}>
                    <Link
                      to={item.to}
                      className="clay-nav-trigger-link"
                      onClick={closeMenu}
                    >
                      {item.label}
                    </Link>
                    <button
                      type="button"
                      className="clay-nav-chevron-btn"
                      aria-expanded={careOpen}
                      aria-haspopup="menu"
                      aria-label={`Toggle ${item.label} submenu`}
                      onClick={() => setCareOpen((prev) => !prev)}
                    >
                      <ChevronDown size={15} className="clay-nav-chevron" />
                    </button>
                  </div>
                  <div className="clay-nav-submenu" role="menu">
                    {item.children.map((sub) => (
                      <Link
                        key={sub.to}
                        to={sub.to}
                        role="menuitem"
                        className={`clay-nav-sublink${pathname === sub.to ? ' is-active' : ''}`}
                        onClick={closeMenu}
                      >
                        <strong>{sub.label}</strong>
                        <small>{sub.desc}</small>
                      </Link>
                    ))}
                  </div>
                </div>
              );
            }
            return (
              <Link
                key={item.to}
                to={item.to}
                className={pathname === item.to ? 'is-active' : undefined}
                onClick={closeMenu}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="clay-header-actions">
          <Link to="/about-us#faq" className="clay-bell-btn" aria-label="Help and FAQs"><Bell size={17} /></Link>
          <Link to="/login-as-user" className="clay-btn-outline">Login</Link>
          <Link to="/register" className="clay-btn-primary">Register</Link>
        </div>
      </div>
    </header>
  );
}

export const defaultFaqs = [
  ['How do I book an appointment?', 'Sign in or create an account, then choose Doctor Consultation to pick a specialist and preferred time slot.'],
  ['Are online consultations available?', 'Yes, you can connect with verified doctors both online and at nearby partner centres.'],
  ['Is my data safe and secure?', 'Your health records and account sessions are protected with strict access controls and encrypted transport.'],
  ['How can I donate blood?', 'Open Blood Bank from the menu to register as a donor or check live compatible blood availability.'],
  ['What are the charges for consultation?', 'Charges vary by specialist and consultation mode. Exact fees are shown clearly before you confirm.'],
];

export function PublicFaqSection({ faqs = defaultFaqs, subtitle = 'Find answers to common questions about Swasthya Setu.' }) {
  const [openFaq, setOpenFaq] = useState(0);
  const reducedMotion = useReducedMotion();

  return (
    <section className="clay-section clay-faq-band" id="faq">
      <div className="clay-shell clay-faq-layout">
        <div className="clay-faq-photo">
          <img src={careImage} alt="Doctor reviewing health details with a patient" loading="lazy" />
        </div>
        <div className="clay-faq-content">
          <h2>Frequently Asked Questions</h2>
          <p className="clay-faq-sub">{subtitle}</p>
          <div className="clay-faq-list">
            {faqs.map(([q, a], i) => {
              const isOpen = openFaq === i;
              return (
                <div className={`clay-faq-item${isOpen ? ' is-open' : ''}`} key={q}>
                  <button type="button" aria-expanded={isOpen} onClick={() => setOpenFaq(isOpen ? null : i)}>
                    <span>{q}</span>
                    {isOpen ? <Minus size={16} /> : <Plus size={16} />}
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        className="clay-faq-answer"
                        initial={reducedMotion ? false : { height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={reducedMotion ? undefined : { height: 0, opacity: 0 }}
                        transition={{ duration: 0.22, ease: 'easeOut' }}
                      >
                        <p>{a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export function PublicFooter() {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribed(true);
    setNewsletterEmail('');
  };

  return (
    <>
      <footer className="clay-footer">
      <div className="clay-shell clay-footer-grid">
        <div className="clay-footer-brand">
          <Link className="clay-brand" to="/">
            <img src={swasthyaLogo} alt="Swasthya Setu Logo" className="clay-brand-logo-img" />
            <span className="clay-brand-text">
              <strong>Swasthya Setu</strong>
              <small>Health for a Better Tomorrow</small>
            </span>
          </Link>
          <p>Bridging the gap between you and better healthcare. Together for a healthier and stronger India.</p>
          <div className="clay-footer-socials" aria-label="Social links">
            <a
              href="https://www.linkedin.com/in/subham-khandual"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              title="LinkedIn"
            >
              <FaLinkedinIn size={15} />
            </a>
            <a
              href="https://www.instagram.com/mr_subham7.0"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              title="Instagram"
            >
              <FaInstagram size={15} />
            </a>
            <a
              href="https://www.facebook.com/share/1BvyvvJBKA/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              title="Facebook"
            >
              <FaFacebookF size={15} />
            </a>
            <a
              href="https://portfolio-nine-alpha-8nkzp7nnk6.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Portfolio"
              title="Portfolio"
            >
              <Globe size={15} />
            </a>
          </div>
        </div>

        <div className="clay-footer-col">
          <h3>Quick Links</h3>
          <span>Home</span>
          <span>About Us</span>
          <span>Services</span>
          <span>Login</span>
          <span>Register</span>
        </div>

        <div className="clay-footer-col">
          <h3>Services</h3>
          <span>Find Doctors</span>
          <span>Medicines</span>
          <span>Blood Bank</span>
          <span>Sayraa AI</span>
          <span>Emergency Support</span>
        </div>

        <div className="clay-footer-col">
          <h3>Contact Us</h3>
          <span><Phone size={14} /> +91 98765 43210</span>
          <span><Mail size={14} /> support@swasthyasetu.in</span>
          <span><MapPin size={14} /> Bhubaneswar, Odisha</span>
        </div>

        <div className="clay-footer-col">
          <h3>Stay Connected</h3>
          <p className="clay-news-note">Get health tips and updates.</p>
          <form className="clay-newsletter" onSubmit={handleSubscribe}>
            <input
              type="email"
              placeholder="Enter your email"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              aria-label="Email address"
            />
            <button type="submit" aria-label="Subscribe"><ArrowRight size={15} /></button>
          </form>
          {subscribed && <small className="clay-news-ok">Thanks for subscribing!</small>}
        </div>
      </div>
      <div className="clay-shell clay-footer-bottom">
        <span>© {new Date().getFullYear()} Swasthya Setu. All rights reserved.</span>
        <span>Made for a Healthier India</span>
      </div>
      </footer>
      <FloatingSayraaWidget />
    </>
  );
}
