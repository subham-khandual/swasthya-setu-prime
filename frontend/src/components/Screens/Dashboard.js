import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Activity,
  Apple,
  Ambulance,
  AlertTriangle,
  Droplet,
  FileText,
  Heart,
  Hospital,
  Leaf,
  Pill,
  Smile,
  Sparkles,
  Stethoscope,
  TestTube,
  User,
} from 'lucide-react';

// Assets from components/assets
import img1 from '../assets/1.png'; // Blood Donation
import img2 from '../assets/2.png'; // Accident Alert
import nutriImg from '../assets/Swasthyasetu/nutrition.jpg';
import hospImg from '../assets/Swasthyasetu/emergency.jpg';
import recordImg from '../assets/interactional-dialogue.png';
import profileImg from '../assets/user1.jpg';
import logoImg from '../assets/SwasthyaSetuLogo.png';

// Assets from src/assets (Generated)
import docsImg from '../../assets/doctors_banner.png';
import bloodTestImg from '../../assets/blood_test_banner.png';
import medicineStoreImg from '../../assets/medicine_store_banner.png';
import ehrImg from '../../assets/ehr_health_data_banner.png';
import ambImg from '../../assets/ambulance_banner.png';
import spaImg from '../../assets/spa-shirodhara.webp';
import physioImg from '../../assets/physio-hero-bg.jpg';
import ayurvedaImg from '../../assets/ayurveda-hero.jpg';

import styles from './Dashboard.module.css';
import ChatBot from '../Chat/Chatbot';
import { usePageSeo } from '../../utils/usePageSeo';

const MotionLink = motion.create(Link);

function Dashboard() {
  usePageSeo({
    title: 'Explore Healthcare Services | Swasthya Setu Dashboard',
    description:
      'Browse Doctors, Nearby Medicine Stores, AyurSetu Ayurvedic Medicines, Medical Spa, Physiotherapy, Blood Bank, Blood Tests, Hospitals, Nutrition, and 24/7 Ambulance services.',
    path: '/dashboard',
  });
  const reducedMotion = useReducedMotion();
  const slideNodes = useRef([]);

  const dashboardItems = [
    { title: 'Blood Donation', path: '/blood-donate-receive', icon: <Droplet />, desc: 'Manage blood donation and receiving', img: img1 },
    { title: 'Accident Alert', path: '/accident-alert', icon: <AlertTriangle />, desc: 'Monitor emergency accident alerts', img: img2 },
    { title: 'Doctors', path: '/doctors', icon: <Stethoscope />, desc: 'Find and consult with doctors', img: docsImg },
    { title: 'Blood Test', path: '/blood-test', icon: <TestTube />, desc: 'Schedule and track blood tests', img: bloodTestImg },
    { title: 'Medicine Store', path: '/medicine-stores', icon: <Pill />, desc: 'Browse nearby medicine stores', img: medicineStoreImg },
    { title: 'Medical Spa', path: '/medical-spa', icon: <Sparkles />, desc: 'Explore clinical & restorative massage therapies', img: spaImg },
    { title: 'Physiotherapy', path: '/physiotherapy', icon: <Activity />, desc: 'Mobility recovery, posture & pain therapy', img: physioImg },
    { title: 'AyurSetu Medicines', path: '/ayursetu-medicines', icon: <Leaf />, desc: 'Browse & order verified Ayurvedic medicines', img: ayurvedaImg },
    { title: 'EHR Health Data', path: '/EHRHealthData', icon: <Heart />, desc: 'View health records', img: ehrImg },
    { title: 'Ambulance', path: '/ambulance', icon: <Ambulance />, desc: 'Request emergency services', img: ambImg },
    { title: 'Hospitals', path: '/hospitals', icon: <Hospital />, desc: 'Explore hospital services', img: hospImg },
    { title: 'Nutrition', path: '/nutrition', icon: <Apple />, desc: 'Access diet plans', img: nutriImg },
    { title: 'Medical History', path: '/medicine', icon: <FileText />, desc: 'Review your medical records', img: recordImg },
    { title: 'Profile', path: '/profile', icon: <User />, desc: 'Manage your account', img: profileImg },
    { title: 'Welcome', path: '/welcome', icon: <Smile />, desc: 'Start your journey with us', img: logoImg },
  ];

  useEffect(() => {
    const slides = slideNodes.current.filter(Boolean);
    if (!('IntersectionObserver' in window)) {
      slides.forEach((slide) => slide.classList.add(styles.isVisible));
      return undefined;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add(styles.isVisible);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    slides.forEach((slide) => observer.observe(slide));
    return () => observer.disconnect();
  }, []);

  return (
    <div className={styles.dashboardWrapper}>
      <div className={styles.mainContent}>
        <motion.h1
          className={styles.dashboardHeader}
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.45, ease: 'easeOut' }}
        >
          Dashboard
        </motion.h1>

        <section className={styles.servicesSection} aria-label="Healthcare services">
          <div className={styles.carouselHeader}>
            <div>
              <span className={styles.sectionKicker}>YOUR CARE, IN ONE PLACE</span>
              <h2 className={styles.sectionTitle}>Explore services</h2>
              <p className={styles.sectionDescription}>Choose a service to continue.</p>
            </div>
          </div>

          <div className={styles.servicesGrid} role="region" aria-label="Healthcare services">
            {dashboardItems.map((item, index) => (
              <div
                className={styles.revealSlide}
                key={item.title}
                ref={(node) => { slideNodes.current[index] = node; }}
              >
                  <MotionLink
                    to={item.path}
                    className={styles.featureCard}
                    whileHover={reducedMotion ? undefined : { y: -5, scale: 1.01 }}
                    whileTap={reducedMotion ? undefined : { scale: 0.985 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                    aria-label={`${item.title}: ${item.desc}`}
                  >
                    <div className={styles.cardHeader}>
                      <div className={styles.featureIcon}>{React.cloneElement(item.icon, { size: 22 })}</div>
                      <h3 className={styles.featureTitle}>{item.title}</h3>
                    </div>
                    <p className={styles.featureDesc}>{item.desc}</p>
                    <div className={styles.imageWrapper}>
                      {item.img ? (
                        <img
                          src={item.img}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          width="400"
                          height="225"
                          className={styles.cardImage}
                          style={{
                            ...(item.title === 'Profile' ? { objectPosition: 'center' } : {}),
                            ...(item.title === 'Welcome' ? { objectFit: 'contain' } : {}),
                          }}
                        />
                      ) : (
                        <div className={styles.placeholderImage}>
                          {React.cloneElement(item.icon, { size: 64, className: styles.placeholderIcon, color: '#94a3b8' })}
                          <span>{item.title.toUpperCase()}</span>
                        </div>
                      )}
                    </div>
                    <span className={styles.goBtn}>Go to {item.title}</span>
                  </MotionLink>
                </div>
              ))}
          </div>
        </section>
      </div>
      <ChatBot />
    </div>
  );
}

export default Dashboard;
