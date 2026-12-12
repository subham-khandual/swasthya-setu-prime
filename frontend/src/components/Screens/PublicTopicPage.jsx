import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  Activity, ArrowRight, Baby, Bone, Bot, Brain, CalendarDays, CheckCircle2,
  Droplets, FileText, Flame, Globe, HeartPulse, Hospital, Leaf, Lock, Microscope, Pill,
  Play, Ribbon, ShieldCheck, Sparkles, Stethoscope, Truck, UserCheck, Users, Wind, Zap,
} from 'lucide-react';
import { openFloatingSayraa } from './FloatingSayraaWidget';
import { defaultFaqs, PublicFaqSection, PublicFooter, PublicHeader } from './PublicPageLayout';
import { useAuth } from '../../context/AuthContext';
import API_BASE_URL from '../../apiConfig';
import { usePageSeo } from '../../utils/usePageSeo';
import servicesHeroImg from '../../assets/services-hero.jpg';
import servicesHeroBgImg from '../../assets/services-hero-bg.jpg';
import servicesMiddleImg from '../../assets/services-middle-care.jpg';
import doctorsBannerHeroImg from '../../assets/doctors-banner-hero.jpg';
import doctorsCareWheelImg from '../../assets/doctors-care-wheel.jpg';
import sayraaSpaLogoImg from '../../assets/sayraa-spa-logo.webp';
import sayraaSpaCircleImg from '../../assets/sayraa-spa-circle.webp';
import spaFloatingLogoImg from '../../assets/spa-floating-logo.webp';
import sayraaPhysioLogoImg from '../../assets/sayraa-physio-logo.webp';
import physioHeroBgImg from '../../assets/physio-hero-bg.jpg';
import medicinesHeroImg from '../../assets/medicines-hero.jpg';
import medicinesBannerHeroImg from '../../assets/medicines-banner-hero.jpg';
import bloodBankLogoImg from '../../assets/blood-bank-logo.png';
import bloodBankHeroImg from '../../assets/blood-bank-hero.jpg';
import bloodBankMiddleImg from '../../assets/blood-bank-middle.jpg';
import aboutHeroImg from '../../assets/about-hero.jpg';
import aboutCommunityImg from '../../assets/about-community.jpg';
import ayurvedaHeroImg from '../../assets/ayurveda-hero.jpg';
import ayurvedaEmblemImg from '../../assets/ayurveda-emblem.webp';
import spaSwedishImg from '../../assets/spa-swedish.webp';
import spaDeepTissueImg from '../../assets/spa-deep-tissue.webp';
import spaHotStoneImg from '../../assets/spa-hot-stone.webp';
import spaAromatherapyImg from '../../assets/spa-aromatherapy.webp';
import spaLymphaticImg from '../../assets/spa-lymphatic.webp';
import spaShirodharaImg from '../../assets/spa-shirodhara.webp';
import herbInternalCareImg from '../../assets/herb-internal-care.webp';
import herbDetoxCareImg from '../../assets/herb-detox-care.jpg';
import herbStressImmunityImg from '../../assets/herb-stress-immunity.webp';
import herbJointPainImg from '../../assets/herb-joint-pain.webp';
import herbWomenChildImg from '../../assets/herb-women-child.webp';
import herbDailyHealthImg from '../../assets/herb-daily-health.webp';
import physioManualImg from '../../assets/physio-manual-therapy.jpg';
import physioElectroImg from '../../assets/physio-electrotherapy.jpg';
import physioOrthoImg from '../../assets/physio-ortho-rehab.jpg';
import physioSportsImg from '../../assets/physio-sports-needling.jpg';
import physioSpineImg from '../../assets/physio-spine-posture.jpg';
import physioNeuroImg from '../../assets/physio-neuro-rehab.jpg';
import './LandingPage.css';

gsap.registerPlugin(ScrollTrigger);

const AYURVEDA_BRANCHES = [
  {
    icon: Stethoscope,
    title: 'Sugar, Gas & Cough Care',
    subtitle: 'Internal Medicine (Kayachikitsa)',
    text: 'Diabetes / Blood Sugar, Acidity, Gas, aur Khansi-Zukam ka jad se upachar natural Jadi Buti ke saath.',
    tone: 'blue',
    image: herbInternalCareImg,
    imageAlt: 'Gudmar, Jamun Beej, Methi, Mulethi, Tulsi and Adrak herbs',
    remedies: [
      {
        rog: 'Diabetes & Blood Sugar (Madhumeha)',
        jadiButi: 'Gudmar, Jamun Beej, Vijaysar, Methi Dana',
        upachar: 'Raat ko 1 tsp Methi dana aur Vijaysar bhigokar subah paani piyen, aur khane se pehle 1/2 tsp Jamun beej powder lein.',
      },
      {
        rog: 'Acidity, Gas & Indigestion (Amlapitta)',
        jadiButi: 'Triphala, Saunf, Mulethi, Ajwain',
        upachar: 'Khane ke baad gunguna Mulethi-Saunf paani piyen aur raat ko sone se pehle 1/2 tsp Triphala gungune paani ke saath lein.',
      },
      {
        rog: 'Cough, Cold & Breathing (Khansi-Zukam)',
        jadiButi: 'Tulsi, Adrak (Ginger), Kali Mirch, Vasaka',
        upachar: '5-6 Tulsi patte, kuta hua Adrak aur 2 Kali Mirch paani mein ubaal kar gunguna kadha shehad (honey) ke saath piyen.',
      },
    ],
  },
  {
    icon: Droplets,
    title: 'Liver, Skin & Migraine Detox',
    subtitle: 'Body Detox (Panchakarma)',
    text: 'Fatty Liver safai, Migraine / Sinus dard, aur purani Skin Allergy / Khujli ke liye herbal body detox.',
    tone: 'green',
    image: herbDetoxCareImg,
    imageAlt: 'Bhumi Amla, Kutki, Neem, Manjistha and Haldi detox herbs',
    remedies: [
      {
        rog: 'Fatty Liver & Body Toxins (Ama Detox)',
        jadiButi: 'Kutki, Bhumi Amla, Punarnava, Haritaki',
        upachar: 'Vaidya ki salah se subah gunguna Kutki aur Punarnava kwath (kadha) lein taaki liver clean rahe aur susti door ho.',
      },
      {
        rog: 'Migraine, Sinus & Sir Dard',
        jadiButi: 'Brahmi, Shankhpushpi, Anu Taila',
        upachar: 'Subah naak mein 2 boond gunguna Anu Taila (Nasya) daalein aur din mein Brahmi-Shankhpushpi herbal tea piyen.',
      },
      {
        rog: 'Skin Allergy, Daad & Eczema',
        jadiButi: 'Neem, Manjistha, Haldi, Sariva',
        upachar: 'Khoon saaf karne ke liye Manjistha-Neem ka kadha aur bahari aaram ke liye Neem-Haldi ke paani se dhoayein.',
      },
    ],
  },
  {
    icon: Sparkles,
    title: 'Stress, Sleep & Immunity',
    subtitle: 'Energy & Brain (Rasayana)',
    text: 'Kamzori, low immunity, neend na aana (Insomnia), stress, aur memory badhane ke liye taqatwar Jadi Buti.',
    tone: 'purple',
    image: herbStressImmunityImg,
    imageAlt: 'Ashwagandha, Giloy, Amla, Brahmi and Shankhpushpi herbs',
    remedies: [
      {
        rog: 'Kamzori & Low Immunity (Thakan)',
        jadiButi: 'Ashwagandha, Shatavari, Amla, Giloy',
        upachar: 'Rozana 1/2 tsp Ashwagandha aur Amla churna gungune doodh ya paani ke saath lene se stamina aur immunity badhti hai.',
      },
      {
        rog: 'Neend na Aana & Stress (Insomnia)',
        jadiButi: 'Jatamansi, Brahmi, Tagara, Shankhpushpi',
        upachar: 'Sone se 30 minute pehle gunguna Brahmi-Jatamansi kadha piyen aur talwon (feet) par til ke tel ki malish karein.',
      },
      {
        rog: 'Memory & Focus (Dimagi Taqat)',
        jadiButi: 'Brahmi, Gotu Kola (Mandukaparni), Vacha',
        upachar: 'Subah 4 bhige hue badam ke saath Brahmi herbal tonic lene se concentration aur dimagi shanti milti hai.',
      },
    ],
  },
  {
    icon: Bone,
    title: 'Joint, Knee & Back Pain',
    subtitle: 'Pain Relief (Asthi & Marma)',
    text: 'Ghutno ka dard (Arthritis), kamar dard, sciatica aur muscle akdan ke liye herbal tel aur Jadi Buti.',
    tone: 'orange',
    image: herbJointPainImg,
    imageAlt: 'Shallaki, Guggulu, Nirgundi, Rasna and herbal massage oil',
    remedies: [
      {
        rog: 'Ghutno & Jodon ka Dard (Arthritis)',
        jadiButi: 'Shallaki, Guggulu, Nirgundi, Rasna',
        upachar: 'Gungune Mahanarayan ya Nirgundi tel se jodon ki malish karein aur Shallaki-Guggulu se sujan kam karein.',
      },
      {
        rog: 'Kamar Dard & Sciatica',
        jadiButi: 'Dashamoola, Eranda (Castor Root), Bala',
        upachar: 'Gunguna Dashamoola-Eranda kadha piyen aur kamar par gungune herbal tel se Kati Basti (sek) karwayein.',
      },
      {
        rog: 'Muscle Stiffness & Moch (Sprain)',
        jadiButi: 'Haldi (Turmeric), Rasna, Devdaru, Kapoor',
        upachar: 'Gungune til ke tel aur Haldi ka lep dard wali jagah par lagane se sujan aur akdan mein turant aaram milta hai.',
      },
    ],
  },
  {
    icon: Baby,
    title: 'Women & Child Wellness',
    subtitle: 'PCOS & Child Care',
    text: 'PCOS, periods balance, delivery ke baad ki kamzori aur bachon ki bhookh-immunity ke liye gentle herbs.',
    tone: 'blue',
    image: herbWomenChildImg,
    imageAlt: 'Shatavari, Ashok Chhal, Dashmool, Tulsi and saffron herbs',
    remedies: [
      {
        rog: 'PCOS & Hormonal Imbalance',
        jadiButi: 'Shatavari, Ashok Chhal, Lodhra, Kanchnar',
        upachar: 'Doctor ki salah se Shatavari aur Kanchnar support ke saath subah gunguna jeera-ajwain paani aur yoga karein.',
      },
      {
        rog: 'Delivery ke Baad ki Kamzori',
        jadiButi: 'Dashamoola, Shatavari, Methi, Pippali',
        upachar: 'Gungune doodh mein Shatavari aur thoda desi ghee ya Dashamoola tonic lene se sharir ko taqat milti hai.',
      },
      {
        rog: 'Bachon ki Immunity & Bhookh',
        jadiButi: 'Amla, Tulsi, Giloy, Vacha',
        upachar: '1 saal se bade bachon ko halka gunguna Amla-Tulsi paani thode shehad ke saath dene se immunity mazboot hoti hai.',
      },
    ],
  },
  {
    icon: Leaf,
    title: 'Digestion, Heart & Hair Care',
    subtitle: 'Daily Health (Dinacharya)',
    text: 'Rozana pet aur hajma, heart & cholesterol care, aur baalon ke jhadne (hair fall) se bachav ki Jadi Buti.',
    tone: 'green',
    image: herbDailyHealthImg,
    imageAlt: 'Triphala, Jeera, Arjuna bark, Bhringraj and Amla herbs',
    remedies: [
      {
        rog: 'Pet Saaf & Hajma (Daily Gut Care)',
        jadiButi: 'Triphala, Jeera, Dhaniya, Saunf',
        upachar: 'Subah khali pet Jeera-Saunf-Dhaniya ka paani peene se pet halka rehta hai aur gas/bloating nahi hoti.',
      },
      {
        rog: 'Heart & Cholesterol Care',
        jadiButi: 'Arjun Chhal (Arjuna Bark), Guggulu, Lasuna',
        upachar: '1 tsp kuti hui Arjun chhal ko paani ya doodh mein aadha rehne tak ubaal kar gunguna peena dil ke liye labhdayak hai.',
      },
      {
        rog: 'Hair Fall & Aankhon ki Roshni',
        jadiButi: 'Bhringraj, Amla, Triphala',
        upachar: 'Hafte mein 2 baar gungune Bhringraj tel se sir ki malish karein aur rozana 1 taaza Amla ya Amla juice lein.',
      },
    ],
  },
];

const SPA_MASSAGE_TYPES = [
  {
    title: 'Swedish Relaxation Massage',
    duration: '45–60 Min',
    summary: 'Gentle long-stroke therapy for full-body calm, circulation, and deep stress relief.',
    image: spaSwedishImg,
    idealFor: 'Working professionals, mild muscle fatigue, burnout & sleep trouble.',
    benefits: [
      'Lowers cortisol levels and calms mental stress & anxiety',
      'Improves blood circulation and oxygen delivery to fatigued muscles',
      'Promotes deeper, more restorative night-time sleep quality',
    ],
  },
  {
    title: 'Deep Tissue Myofascial Release',
    duration: '45–60 Min',
    summary: 'Targeted deep pressure for chronic neck, shoulder, and lower-back muscle knots.',
    image: spaDeepTissueImg,
    idealFor: 'Desk-posture stiffness, chronic back tension & post-workout soreness.',
    benefits: [
      'Releases stubborn trigger points in neck, shoulders & lower back',
      'Breaks down tight fascia adhesions and improves posture mobility',
      'Accelerates recovery from repetitive strain & athletic fatigue',
    ],
  },
  {
    title: 'Hot Stone Thermal Therapy',
    duration: '60 Min',
    summary: 'Heated basalt stones placed along the spine to melt deep muscular tension.',
    image: spaHotStoneImg,
    idealFor: 'Joint stiffness, cold-weather muscle tightness & chronic tiredness.',
    benefits: [
      'Deep radiant heat relaxes rigid muscles without uncomfortable pressure',
      'Boosts local blood flow and eases chronic joint & spine stiffness',
      'Balances the nervous system for profound physical & mental calm',
    ],
  },
  {
    title: 'Aromatherapy Oil Massage',
    duration: '45–60 Min',
    summary: 'Therapeutic essential oils (lavender, eucalyptus, chamomile) paired with soothing bodywork.',
    image: spaAromatherapyImg,
    idealFor: 'Tension headaches, sinus heaviness, mood fatigue & skin dryness.',
    benefits: [
      'Calms headaches, emotional burnout, and autonomic tension',
      'Eucalyptus & botanical vapors ease sinus and breathing heaviness',
      'Deeply nourishes skin barrier while uplifting mood & energy',
    ],
  },
  {
    title: 'Lymphatic Drainage Massage',
    duration: '45 Min',
    summary: 'Light rhythmic strokes to clear fluid retention, puffiness, and metabolic sluggishness.',
    image: spaLymphaticImg,
    idealFor: 'Water retention, facial/limb puffiness & post-recovery swelling.',
    benefits: [
      'Reduces bloating, puffiness, and localized water retention naturally',
      'Supports healthy lymphatic circulation and immune detoxification',
      'Leaves the body feeling noticeably lighter and refreshed',
    ],
  },
  {
    title: 'Ayurvedic Abhyanga & Shirodhara',
    duration: '60 Min',
    summary: 'Warm herbal sesame oil stream & full-body grounding ritual for total rebalance.',
    image: spaShirodharaImg,
    idealFor: 'Insomnia, migraine stress, Vata dryness & holistic rejuvenation.',
    benefits: [
      'Calms racing thoughts, insomnia, and stress-induced migraines',
      'Lubricates stiff joints and deeply revitalizes dry, tired skin',
      'Restores mind-body equilibrium and parasympathetic relaxation',
    ],
  },
];

const PHYSIO_THERAPY_TYPES = [
  {
    title: 'Manual Therapy & Joint Mobilization',
    duration: '35–45 Min',
    summary: 'Hands-on joint mobilization aur soft-tissue release — frozen shoulder, stiff neck aur tight joints kholne ke liye.',
    image: physioManualImg,
    idealFor: 'Frozen shoulder, stiff joints, neck lock, aur purani muscle tightness.',
    steps: [
      'Pehle 10 min: Physiotherapist aapke joint movement aur pain point ka physical checkup karega.',
      'Gentle hands-on mobilization se jammed joint aur tight muscles ko dheela kiya jayega.',
      'Myofascial release aur targeted stretching se blood flow aur range of motion badhaya jayega.',
      'Last mein ghar par karne ke liye 3 aasan mobility exercises batayi jayengi.',
    ],
  },
  {
    title: 'Electrotherapy (TENS, IFT & Ultrasound)',
    duration: '25–30 Min',
    summary: 'Safe medical waves (IFT, TENS, Ultrasound) se bina painkiller ke tez nerve pain aur swelling kam karein.',
    image: physioElectroImg,
    idealFor: 'Slip disc, sciatica nerve pain, knee swelling, aur acute lower back pain.',
    steps: [
      'Pain area ko clean karke gel aur soft electrode pads lagaye jaate hain.',
      'Halki soothing vibration / warmth (IFT ya Ultrasound) se deep tissue inflammation shaant hoti hai.',
      'Nerve pain signals block hone se muscles relax hoti hain aur turant rahat milti hai.',
      'Session ke baad ice/heat pack aur safe movement tips diye jaate hain.',
    ],
  },
  {
    title: 'Orthopedic & Post-Surgery Rehab',
    duration: '45–60 Min',
    summary: 'Knee replacement, ACL ligament, ya fracture ke baad chalne-phirne aur strength wapas laane ka guided plan.',
    image: physioOrthoImg,
    idealFor: 'Knee/hip replacement recovery, ACL/meniscus repair, aur post-fracture stiffness.',
    steps: [
      'Surgery report aur doctor notes dekhkar safe weight-bearing limit set ki jaati hai.',
      'Gradual knee/joint bending exercises aur muscle activation shuru karwayi jaati hai.',
      'Resistance bands aur balance training se leg/arm strength wapas build hoti hai.',
      'Har hafte progress track karke normal walking aur stairs climbing ki training di jaati hai.',
    ],
  },
  {
    title: 'Sports Injury & Dry Needling',
    duration: '40–50 Min',
    summary: 'Muscle tear, ankle sprain, tennis elbow aur deep muscle knots (trigger points) ko fast recover karne ki therapy.',
    image: physioSportsImg,
    idealFor: 'Ankle sprain, runner’s knee, tennis elbow, gym strain, aur muscle knots.',
    steps: [
      'Injury grade aur damaged ligament/muscle ka assessment kiya jaata hai.',
      'Tight trigger points par dry needling ya deep release se muscle spasm khola jaata hai.',
      'Kinesio taping (support tape) lagakar injured joint ko stabilize kiya jaata hai.',
      'Safe return-to-sport agility aur strengthening drills sikhai jaati hain.',
    ],
  },
  {
    title: 'Spine, Slip-Disc & Posture Correction',
    duration: '40 Min',
    summary: 'Cervical spondylosis, kamar dard aur desk-job posture theek karne ke liye spinal decompression & core stability.',
    image: physioSpineImg,
    idealFor: 'Cervical neck pain, L4-L5 slip disc, sciatica, aur long sitting posture pain.',
    steps: [
      'Spinal posture aur nerve compression (SLR / neck test) check kiya jaata hai.',
      'Gentle spinal traction / McKenzie extension se disc pressure kam kiya jaata hai.',
      'Deep core aur upper-back strengthening se spine ko natural support milta hai.',
      'Laptop/chair ergonomics aur sleeping posture ke simple rules sikhaye jaate hain.',
    ],
  },
  {
    title: 'Neuro & Stroke Mobility Rehab',
    duration: '45–60 Min',
    summary: 'Paralysis, stroke recovery, aur balance problems mein hath-pair ki movement aur confidence wapas laane ki therapy.',
    image: physioNeuroImg,
    idealFor: 'Post-stroke weakness, paralysis recovery, Parkinson’s balance care, aur nerve weakness.',
    steps: [
      'Muscle tone, balance aur daily movement capability ka gentle baseline test hota hai.',
      'Assisted limb movement aur mirror/task-based exercises se brain-muscle connection jagaya jaata hai.',
      'Sitting-to-standing aur supported gait (walking) training karwayi jaati hai.',
      'Family caregiver ko ghar par daily safe support aur exercise routine sikhaya jaata hai.',
    ],
  },
];

const SPA_SPECIALISTS = [
  { name: 'Dr. Ananya Verma (MD Wellness)', role: 'Clinical Spa & Stress Therapy', exp: '9 yrs', rating: '4.9', fee: '₹799' },
  { name: 'Meera Nair (Ayush Spa Lead)', role: 'Abhyanga, Shirodhara & Aroma', exp: '11 yrs', rating: '4.8', fee: '₹899' },
  { name: 'Rohan Kapoor (Myofascial Lead)', role: 'Deep Tissue & Lymphatic Care', exp: '7 yrs', rating: '4.7', fee: '₹749' },
];

const PHYSIO_SPECIALISTS = [
  { name: 'Dr. Siddharth Rao (MPT Ortho)', role: 'Joint, Knee & Post-Surgery Rehab', exp: '10 yrs', rating: '4.9', fee: '₹599' },
  { name: 'Dr. Priya Menon (MPT Sports)', role: 'Sports Injury & Dry Needling', exp: '8 yrs', rating: '4.8', fee: '₹649' },
  { name: 'Dr. Kabir Joshi (Spine Specialist)', role: 'Slip-Disc, Sciatica & Posture', exp: '12 yrs', rating: '4.9', fee: '₹699' },
  { name: 'Dr. Neha Kulkarni (MPT Neuro)', role: 'Neuro, Stroke & Gait Recovery', exp: '9 yrs', rating: '4.8', fee: '₹649' },
];

const THERAPY_TIME_SLOTS = ['10:00 AM', '11:30 AM', '02:00 PM', '04:30 PM', '06:00 PM'];

const TOPIC_CONFIG = {
  services: {
    kicker: 'COMPREHENSIVE CARE',
    title: 'All Medical, Specialty & Wellness Services',
    subtitle: 'From Cancer care and Gynecology to Physiotherapy, Medical Spa, Diagnostics, and 24/7 Emergency support.',
    heroImage: servicesHeroImg,
    heroAlt: 'Doctor holding heart with glowing medical cross',
    heroShape: 'circle',
    heroBg: servicesHeroBgImg,
    featureSection: {
      kicker: 'INTEGRATED CARE HUB',
      title: 'Hospital, Emergency & Wellness Under One Roof',
      text: 'Coordinate doctor consultations, ambulance dispatch, pharmacy orders, and preventive wellness without switching platforms.',
      points: [
        '24/7 emergency ambulance and hospital coordination',
        'Verified specialists across clinical, physio, and wellness care',
        'Connected digital prescriptions, lab reports, and medicines',
      ],
      image: servicesMiddleImg,
      imageAlt: 'Hospital care team with ambulance, doctor, nurse, and medical shield',
    },
    section1Kicker: 'CORE HEALTHCARE',
    section1Title: 'Everyday Medical Essentials',
    cards: [
      { icon: Stethoscope, title: 'Doctor Consultation', text: 'Online video and in-clinic visits with verified specialists.', tone: 'blue' },
      { icon: Pill, title: 'Pharmacy & Medicines', text: 'Order genuine medicines with prescription scanning.', tone: 'green' },
      { icon: Droplets, title: 'Blood Bank & Donors', text: 'Live compatible donor matching across 8 blood groups.', tone: 'purple' },
      { icon: Truck, title: '24/7 Ambulance & SOS', text: 'Instant dispatch and live GPS emergency tracking.', tone: 'orange' },
    ],
    section2Kicker: 'SPECIALIZED DEPARTMENTS',
    section2Title: 'Focused Medical Specialties & Wellness',
    specialties: [
      { icon: Ribbon, title: 'Oncology (Cancer Care)', text: 'Screening, oncology consultations, and treatment follow-up.', tone: 'purple' },
      { icon: Baby, title: 'Gynecology & Maternity', text: 'Women’s health, prenatal care, and specialist advice.', tone: 'orange' },
      { icon: HeartPulse, title: 'Cardiology', text: 'Heart health checkups, ECG/lipid tracking, and cardiac care.', tone: 'blue' },
      { icon: Brain, title: 'Neurology', text: 'Migraine, nerve care, and neurological consultations.', tone: 'purple' },
      { icon: Bone, title: 'Orthopedics', text: 'Joint, bone & spine treatment and recovery guidance.', tone: 'green' },
      { icon: UserCheck, title: 'Pediatrics', text: 'Child wellness, vaccinations, and pediatric care.', tone: 'blue' },
      { icon: Activity, title: 'Physiotherapy & Rehab', text: 'Post-surgery mobility, sports injury, and pain therapy.', tone: 'green' },
      { icon: Sparkles, title: 'Medical Spa & Wellness', text: 'Stress relief, holistic recovery, and guided wellness care.', tone: 'orange' },
    ],
    statsKicker: 'SERVICE COVERAGE',
    statsTitle: 'Built for complete family care',
    statsSubtitle: 'Every clinical, diagnostic, wellness, and emergency service connected in one platform.',
    stats: [
      { icon: Hospital, value: '12+', label: 'Medical & Wellness Departments', tone: 'blue' },
      { icon: FileText, value: '100%', label: 'Digital EHR & Lab Reports', tone: 'green' },
      { icon: Globe, value: '24 / 7', label: 'Multilingual Sayraa AI Care', tone: 'purple' },
      { icon: Activity, value: 'Physio & Spa', label: 'Holistic Recovery Programs', tone: 'orange' },
    ],
    stepsKicker: 'HOW CARE FLOWS',
    stepsTitle: '3 Simple Steps to Start Care',
    steps: [
      { num: '1', icon: Stethoscope, title: 'Choose Department', text: 'Pick Oncology, Gynecology, Physio, Spa, or General Care.', tone: 'blue' },
      { num: '2', icon: CalendarDays, title: 'Book or Consult', text: 'Select online video visit or nearby partner center.', tone: 'orange' },
      { num: '3', icon: CheckCircle2, title: 'Track Recovery', text: 'Keep reports, prescriptions, and follow-ups together.', tone: 'green' },
    ],
    section3Title: 'Need help choosing the right specialist?',
    section3Text: 'Talk to Sayraa AI Assistant & AI Doctor 24/7 in English, Hindi, or Odia for instant guidance.',
    section3BtnLabel: 'Chat with Sayraa',
    section3BtnTo: '/sayraa',
  },
  doctors: {
    kicker: 'Trusted Healthcare. Better Tomorrow.',
    title: 'Connect with Verified Medical Specialists',
    subtitle: 'Get expert medical advice, book appointments and take care of your health, all in one place.',
    doctorsHero: true,
    heroImage: doctorsBannerHeroImg,
    heroAlt: 'Verified Indian medical specialists team',
    statsTheme: 'pink-purple',
    highlights: [
      { icon: ShieldCheck, label: 'Verified Doctors' },
      { icon: CalendarDays, label: 'Easy Appointments' },
      { icon: Zap, label: 'Quick Consultation' },
    ],
    heroStats: [
      { icon: Users, value: '10L+', label: 'Happy Patients' },
      { icon: Stethoscope, value: '5K+', label: 'Verified Doctors' },
      { icon: ShieldCheck, value: '98%', label: 'Patient Satisfaction' },
      { icon: Activity, value: '24/7', label: 'Healthcare Support' },
    ],
    featureSection: {
      kicker: 'CONNECTED CARE',
      title: 'Everything Your Doctor Visit Connects To',
      text: 'Every consultation links seamlessly with diagnostics, e-prescriptions, medicines, blood bank support, and 24/7 emergency care.',
      points: [
        'Verified specialists across 15+ medical departments',
        'Instant digital prescriptions and lab report sync',
        'Direct medicine ordering and emergency ambulance link',
      ],
      image: doctorsCareWheelImg,
      imageAlt: 'Doctor surrounded by connected healthcare services wheel',
      imageContain: true,
    },
    section1Kicker: 'SPECIALTIES',
    section1Title: 'Top Clinical Departments',
    cards: [
      { icon: HeartPulse, title: 'Cardiology & General', text: 'Routine checkups, blood pressure, and chronic care.', tone: 'blue' },
      { icon: Ribbon, title: 'Cancer & Gynecology', text: 'Dedicated oncology and women’s health specialists.', tone: 'purple' },
      { icon: Bone, title: 'Orthopedics & Joint Care', text: 'Bone, spine, fracture, and sports injury specialists.', tone: 'green' },
      { icon: Brain, title: 'Neurology & Pediatrics', text: 'Specialized brain, nerve, and child health doctors.', tone: 'orange' },
    ],
    wellnessSection: [
      {
        kicker: 'PHYSIOTHERAPY CARE',
        title: 'Physiotherapy & Rehabilitation',
        subtitle: 'Certified physiotherapists for mobility recovery, posture correction, pain relief, and post-surgery rehab.',
        tone: 'green',
        sectionClass: 'clay-physio-purple-band',
        image: sayraaPhysioLogoImg,
        imageAlt: 'Sayraa PhysioCare - Move Better, Live Healthier',
        ctaLabel: 'Book Physiotherapist',
        ctaTo: '/doctors',
        cards: [
          { icon: Activity, title: 'Orthopedic & Joint Rehab', text: 'Knee, shoulder, and arthritis mobility restoration programs.' },
          { icon: Bone, title: 'Spine & Posture Therapy', text: 'Targeted relief for back pain, cervical strain, and disc recovery.' },
          { icon: Zap, title: 'Sports Injury Recovery', text: 'Guided muscle strengthening and safe return-to-sport plans.' },
          { icon: HeartPulse, title: 'Post-Surgery Mobility', text: 'Structured clinic and home follow-up rehabilitation.' },
        ],
      },
      {
        kicker: 'MEDICAL SPA & WELLNESS',
        title: 'Medical Spa & Restorative Wellness',
        subtitle: 'Doctor-supervised therapeutic spa treatments for stress relief, muscle recovery, and holistic rejuvenation.',
        tone: 'purple',
        image: sayraaSpaLogoImg,
        imageAlt: 'Sayraa AI Spa and Wellness - Relax, Rejuvenate, Rebalance',
        ctaLabel: 'Explore Medical Spa',
        ctaTo: '/doctors',
        cards: [
          { icon: Sparkles, title: 'Stress & Burnout Recovery', text: 'Calming clinical therapies for deep relaxation and better sleep.' },
          { icon: Droplets, title: 'Hydro & Thermal Care', text: 'Doctor-guided hydrotherapy for soreness and circulation.' },
          { icon: ShieldCheck, title: 'Lymphatic & Muscle Relief', text: 'Therapeutic bodywork to ease chronic tension and fatigue.' },
          { icon: CheckCircle2, title: 'Skin & Holistic Wellness', text: 'Safe preventive skin and wellness programs under medical care.' },
        ],
      },
    ],
    section2Kicker: 'HOW CONSULTATION WORKS',
    section2Title: 'Book in 4 Simple Steps',
    specialties: [
      { icon: Stethoscope, title: '1. Pick a Specialty', text: 'Filter verified doctors by department, hospital, and experience.', tone: 'blue' },
      { icon: CalendarDays, title: '2. Choose Time & Mode', text: 'Select online video consultation or in-person clinic visit.', tone: 'orange' },
      { icon: FileText, title: '3. Digital Prescription', text: 'Receive e-prescriptions and follow-up plans in your EHR.', tone: 'green' },
      { icon: Bot, title: '4. AI Pre-Triage', text: 'Use Sayraa AI Doctor anytime to find the right department.', tone: 'purple' },
    ],
    statsKicker: 'DOCTOR NETWORK',
    statsTitle: 'Trusted clinical expertise across Odisha',
    statsSubtitle: 'Verified credentials, clear consultation fees, and connected digital follow-ups.',
    stats: [
      { icon: Stethoscope, value: '500+', label: 'Verified Doctors & Specialists', tone: 'blue' },
      { icon: Ribbon, value: '15+', label: 'Clinical & Wellness Specialties', tone: 'purple' },
      { icon: CalendarDays, value: 'Video & Clinic', label: 'Flexible Consultation Modes', tone: 'green' },
      { icon: FileText, value: 'Instant', label: 'Digital E-Prescriptions', tone: 'orange' },
    ],
    stepsKicker: 'VERIFICATION STANDARDS',
    stepsTitle: 'Why Patients Trust Our Doctors',
    steps: [
      { num: '1', icon: ShieldCheck, title: 'Council Verified', text: 'Medical registration and licenses checked before listing.', tone: 'blue' },
      { num: '2', icon: CheckCircle2, title: 'Transparent Fees', text: 'Online and offline consultation fees shown upfront.', tone: 'orange' },
      { num: '3', icon: HeartPulse, title: 'Care Continuity', text: 'Follow-up notes and prescriptions saved in your EHR.', tone: 'green' },
    ],
    section3Title: 'Are you a healthcare professional?',
    section3Text: 'Register your doctor profile to manage consultations, schedules, and patient care.',
    section3BtnLabel: 'Doctor Registration',
    section3BtnTo: '/register-as-doctor',
  },
  medicines: {
    kicker: 'PHARMACY & PRESCRIPTIONS',
    title: 'Safe, Fast Medicine Ordering & Lab Support',
    subtitle: 'Browse medicines, scan prescriptions, and track orders with verified billing.',
    medicinesHero: true,
    heroImage: medicinesBannerHeroImg,
    heroAlt: 'Sayraa AI Medicine - Trusted Healthcare Platform',
    featureSection: {
      kicker: 'VERIFIED PHARMACY SHIELD',
      title: 'Authentic Medicines & Diagnostic Care',
      text: 'Every medicine order and lab test on Swasthya Setu goes through live stock verification, prescription matching, and encrypted checkout.',
      points: [
        'Genuine pharmacy inventory with server-verified pricing',
        'Instant PDF/DOC prescription scanning & medicine matching',
        'Real-time order tracking from dispatch to doorstep delivery',
      ],
      image: medicinesHeroImg,
      imageAlt: 'Pharmacy medicines, heart care, and medical shield emblem',
      imageContain: true,
    },
    section1Kicker: 'PHARMACY CATEGORIES',
    section1Title: 'Everything Your Recovery Needs',
    cards: [
      { icon: Pill, title: 'Daily Prescriptions', text: 'Verified medicines for fever, infections, and chronic care.', tone: 'blue' },
      { icon: Microscope, title: 'Diagnostic Kits & Labs', text: 'Book blood tests and view automated digital reports.', tone: 'green' },
      { icon: FileText, title: 'Prescription Scanner', text: 'Upload PDF/DOC prescriptions for quick medicine matching.', tone: 'purple' },
      { icon: Sparkles, title: 'Wellness & Rehab Care', text: 'Supplements, physiotherapy aids, and recovery essentials.', tone: 'orange' },
    ],
    section2Kicker: 'ORDERING WORKFLOW',
    section2Title: 'Transparent Checkout & Delivery',
    specialties: [
      { icon: CheckCircle2, title: 'Verified Stock', text: 'Live inventory validation prevents out-of-stock surprises.', tone: 'green' },
      { icon: Lock, title: 'Secure Stripe Checkout', text: 'Server-verified payment totals and encrypted transactions.', tone: 'blue' },
      { icon: Truck, title: 'Order Tracking', text: 'Track order status from Pending and Paid to Delivered.', tone: 'orange' },
      { icon: Hospital, title: 'Store Locator', text: 'Find nearby partner medicine stores across Odisha.', tone: 'purple' },
    ],
    statsKicker: 'PHARMACY RELIABILITY',
    statsTitle: 'Accurate stock & verified checkout',
    statsSubtitle: 'Every order validates medicine pricing and availability directly on the server.',
    stats: [
      { icon: Pill, value: '100%', label: 'Server-Verified Pricing', tone: 'blue' },
      { icon: FileText, value: 'PDF / DOC', label: 'Prescription Upload & Scan', tone: 'purple' },
      { icon: Lock, value: 'Encrypted', label: 'Stripe Payment Verification', tone: 'green' },
      { icon: Truck, value: 'Live', label: 'Order Status Tracking', tone: 'orange' },
    ],
    stepsKicker: 'SAFETY PROMISE',
    stepsTitle: '3-Step Pharmacy Safety Checks',
    steps: [
      { num: '1', icon: FileText, title: 'Prescription Match', text: 'Upload prescriptions to match exact medicines.', tone: 'blue' },
      { num: '2', icon: CheckCircle2, title: 'Atomic Stock Lock', text: 'Inventory is reserved safely during checkout.', tone: 'orange' },
      { num: '3', icon: ShieldCheck, title: 'Digital Receipts', text: 'Downloadable order history and transparent bills.', tone: 'green' },
    ],
    section3Title: 'Ready to order your prescribed medicines?',
    section3Text: 'Sign in to access the Medicine Store, cart, and order history.',
    section3BtnLabel: 'Go to Medicine Store',
    section3BtnTo: '/medicines',
  },
  bloodBank: {
    kicker: 'Together We Can Make a Difference',
    title: 'Give Blood, Give Hope',
    subtitle: "Your small donation can save someone's life.",
    bloodHero: true,
    heroLogo: bloodBankLogoImg,
    heroLogoAlt: 'Swasthya Setu Blood Bank - Donate Blood, Save Lives',
    heroImage: bloodBankHeroImg,
    heroAlt: 'Doctor holding a glowing red blood droplet beside a blood donation bag',
    featureSection: {
      kicker: 'LIVE DONOR & COMPATIBILITY',
      title: 'Safe, Verified Blood Matching & Support',
      text: 'Register as a donor, verify compatible RBC blood groups, and coordinate emergency blood requests in real time.',
      points: [
        'Full ABO & Rh compatibility matching (O-, O+, A, B, AB)',
        'Atomic unit reservation prevents double allocation',
        'Instant reactive alerts paired with 24/7 ambulance support',
      ],
      image: bloodBankMiddleImg,
      imageAlt: 'Sayraa AI Blood Bank - Live Donor & Compatibility Emblem',
      imageContain: true,
    },
    trustItems: [
      { icon: HeartPulse, title: '24/7', sub: 'Blood Support' },
      { icon: UserCheck, title: 'Trusted Donor', sub: 'Network' },
      { icon: ShieldCheck, title: 'Safe & Secure', sub: 'Process' },
      { icon: Droplets, title: 'Healthy Community', sub: 'Together' },
    ],
    section1Kicker: 'COMPATIBILITY & INVENTORY',
    section1Title: 'Every Blood Group Tracked Live',
    cards: [
      { icon: Droplets, title: 'O+ & O- Universal', text: 'Critical emergency donor matching prioritized by compatibility.', tone: 'orange' },
      { icon: Activity, title: 'A+ & A- Units', text: 'Location-aware inventory lookup with fallback matching.', tone: 'blue' },
      { icon: HeartPulse, title: 'B+ & B- Units', text: 'Atomic unit allocation prevents double-booking.', tone: 'green' },
      { icon: ShieldCheck, title: 'AB+ & AB- Units', text: 'Full RBC compatibility mapping for safe transfusions.', tone: 'purple' },
    ],
    section2Kicker: 'DONATE OR REQUEST',
    section2Title: 'Fast, Reliable Blood Support',
    specialties: [
      { icon: UserCheck, title: 'Donor Registration', text: 'Record blood donations and help nearby patients in need.', tone: 'green' },
      { icon: CheckCircle2, title: 'Instant Availability Check', text: 'Verify compatible units before submitting a request.', tone: 'blue' },
      { icon: Sparkles, title: 'Reactive Alerts', text: 'Get notified automatically when matching blood is donated.', tone: 'purple' },
      { icon: Truck, title: 'Emergency Coordination', text: 'Paired with 24/7 ambulance and hospital support.', tone: 'orange' },
    ],
    statsKicker: 'INVENTORY ACCURACY',
    statsTitle: 'Safe, atomic blood allocation',
    statsSubtitle: 'Built with RBC compatibility rules and rollback protection so units are never lost.',
    stats: [
      { icon: Droplets, value: '8 Groups', label: 'Full RBC Compatibility Map', tone: 'purple' },
      { icon: ShieldCheck, value: 'Atomic', label: 'Zero Double-Allocation', tone: 'blue' },
      { icon: Sparkles, value: 'Instant', label: 'Donor Match Notifications', tone: 'green' },
      { icon: Truck, value: '24 / 7', label: 'Emergency Dispatch Ready', tone: 'orange' },
    ],
    stepsKicker: 'SAFE TRANSFUSION FLOW',
    stepsTitle: '3-Step Blood Request & Screening',
    steps: [
      { num: '1', icon: CheckCircle2, title: 'Compatibility Match', text: 'Exact group matched first, then safest compatible donors.', tone: 'blue' },
      { num: '2', icon: Hospital, title: 'Location Priority', text: 'Nearby units prioritized with nationwide fallback.', tone: 'orange' },
      { num: '3', icon: HeartPulse, title: 'Tracked Fulfillment', text: 'Request status tracked from Approved to Completed.', tone: 'green' },
    ],
    section3Title: 'One donation can save multiple lives',
    section3Text: 'Visit the Blood Bank portal to donate or request compatible blood units right now.',
    section3BtnLabel: 'Donate or Request Blood',
    section3BtnTo: '/blood-donation',
  },
  physiotherapy: {
    kicker: 'CLINICAL REHABILITATION',
    title: 'Physiotherapy & Mobility Recovery',
    subtitle: 'Certified physiotherapists for orthopedic rehab, spine & posture alignment, sports injuries, and pain relief.',
    physioHero: true,
    heroImage: physioHeroBgImg,
    heroAlt: 'Sayraa PhysioCare - Your Health, Our Priority - Move Better, Live Healthier',
    featureSection: {
      kicker: 'SAYRAA PHYSIOCARE',
      title: 'Guided Recovery Built Around Your Mobility',
      text: 'Work with verified physiotherapists for post-surgery rehabilitation, chronic back/joint relief, and structured home exercise plans.',
      points: [
        'Orthopedic, spine, and neurological rehabilitation',
        'Post-operative mobility & posture correction',
        'Clinic sessions and guided home follow-up tracking',
      ],
      image: sayraaPhysioLogoImg,
      imageAlt: 'Sayraa PhysioCare - Move Better, Live Healthier',
      imageContain: true,
    },
    section1Kicker: 'THERAPY PROGRAMS',
    section1Title: 'Specialized Physiotherapy Care',
    cards: [
      { icon: Activity, title: 'Orthopedic & Joint Rehab', text: 'Knee, shoulder, and arthritis mobility restoration programs.', tone: 'blue' },
      { icon: Bone, title: 'Spine & Posture Therapy', text: 'Targeted relief for back pain, cervical strain, and disc recovery.', tone: 'purple' },
      { icon: Zap, title: 'Sports Injury Recovery', text: 'Guided muscle strengthening and safe return-to-sport plans.', tone: 'green' },
      { icon: HeartPulse, title: 'Post-Surgery Mobility', text: 'Structured clinic and home follow-up rehabilitation.', tone: 'orange' },
    ],
    section2Kicker: 'RECOVERY WORKFLOW',
    section2Title: '4-Step Guided Physiotherapy',
    specialties: [
      { icon: Stethoscope, title: '1. Clinical Assessment', text: 'Evaluate range of motion, posture, and pain triggers.', tone: 'blue' },
      { icon: CalendarDays, title: '2. Session Plan', text: 'Book clinic visits or guided follow-up schedules.', tone: 'green' },
      { icon: Activity, title: '3. Mobility & Strength', text: 'Targeted manual therapy and progressive rehab exercises.', tone: 'purple' },
      { icon: CheckCircle2, title: '4. Progress Tracking', text: 'Monitor pain score and mobility milestones in EHR.', tone: 'orange' },
    ],
    statsKicker: 'REHAB OUTCOMES',
    statsTitle: 'Evidence-based recovery support',
    statsSubtitle: 'Coordinated between orthopedic doctors, physiotherapists, and your digital health record.',
    stats: [
      { icon: Activity, value: '45 Min', label: 'Focused Therapy Sessions', tone: 'purple' },
      { icon: UserCheck, value: 'Verified', label: 'Licensed Physiotherapists', tone: 'blue' },
      { icon: HeartPulse, value: 'Clinic & Home', label: 'Flexible Recovery Plans', tone: 'green' },
      { icon: FileText, value: 'Synced EHR', label: 'Digital Progress Notes', tone: 'orange' },
    ],
    stepsKicker: 'START RECOVERY',
    stepsTitle: '3 Steps to Book Physiotherapy',
    steps: [
      { num: '1', icon: Activity, title: 'Pick Rehab Focus', text: 'Choose Orthopedic, Spine, Sports, or Post-Op care.', tone: 'blue' },
      { num: '2', icon: CalendarDays, title: 'Schedule Session', text: 'Select your preferred specialist and time slot.', tone: 'orange' },
      { num: '3', icon: CheckCircle2, title: 'Recover Safely', text: 'Follow guided sessions and track progress online.', tone: 'green' },
    ],
    section3Title: 'Ready to start your physiotherapy plan?',
    section3Text: 'Connect with verified physiotherapists and rehabilitation specialists today.',
    section3BtnLabel: 'Book Physiotherapist',
    section3BtnTo: '/doctors',
  },
  medicalSpa: {
    kicker: 'CLINICAL SPA & HOLISTIC WELLNESS',
    title: 'Medical Spa & Restorative Care',
    subtitle: 'Doctor-guided therapeutic spa rituals for deep stress relief, restorative sleep, hydrotherapy, lymphatic renewal, and holistic mind-body rejuvenation.',
    heroTheme: 'bluish-purple',
    heroImage: sayraaSpaCircleImg,
    heroAlt: 'Sayraa AI Spa and Wellness - Relax, Rejuvenate, Rebalance',
    heroShape: 'circle',
    floatingLogo: spaFloatingLogoImg,
    floatingLogoAlt: 'Sayraa Medical Spa Floating Emblem',
    featureSection: {
      kicker: 'SAYRAA AI SPA & WELLNESS',
      title: 'Relax, Rejuvenate & Rebalance Safely',
      text: 'Unlike commercial salons, Swasthya Setu Medical Spa integrates doctor-guided stress relief, muscle recovery, and skin wellness.',
      points: [
        'Stress, burnout, and sleep quality recovery therapies',
        'Doctor-supervised hydrotherapy & lymphatic relaxation',
        'Safe preventive skin & holistic wellness programs',
      ],
      image: sayraaSpaLogoImg,
      imageAlt: 'Sayraa AI Spa and Wellness - Relax, Rejuvenate, Rebalance',
      imageContain: true,
    },
    section1Kicker: 'WELLNESS THERAPIES',
    section1Title: 'Restorative Medical Spa Programs',
    cards: [
      { icon: Sparkles, title: 'Stress & Burnout Recovery', text: 'Calming clinical therapies for deep relaxation and better sleep.', tone: 'purple' },
      { icon: Droplets, title: 'Hydro & Thermal Care', text: 'Doctor-guided hydrotherapy for soreness and circulation.', tone: 'blue' },
      { icon: ShieldCheck, title: 'Lymphatic & Muscle Relief', text: 'Therapeutic bodywork to ease chronic tension and fatigue.', tone: 'green' },
      { icon: CheckCircle2, title: 'Skin & Holistic Wellness', text: 'Safe preventive skin and wellness programs under medical care.', tone: 'orange' },
    ],
    section2Kicker: 'CARE APPROACH',
    section2Title: '4 Pillars of Clinical Spa Care',
    specialties: [
      { icon: ShieldCheck, title: 'Medical Screening', text: 'Therapies tailored to your blood pressure, skin, and health profile.', tone: 'blue' },
      { icon: Sparkles, title: 'Restorative Calm', text: 'Designed to reduce cortisol, fatigue, and muscular stiffness.', tone: 'purple' },
      { icon: HeartPulse, title: 'Circulation Boost', text: 'Thermal and lymphatic techniques for natural recovery.', tone: 'green' },
      { icon: Bot, title: 'Sayraa AI Guidance', text: 'Ask Sayraa AI to match the right wellness plan for you.', tone: 'orange' },
    ],
    statsKicker: 'HOLISTIC WELLNESS',
    statsTitle: 'Clinical trust meets deep relaxation',
    statsSubtitle: 'Every wellness session follows hygiene, safety, and medical screening standards.',
    stats: [
      { icon: Sparkles, value: '60 Min', label: 'Restorative Spa Sessions', tone: 'purple' },
      { icon: ShieldCheck, value: 'Doctor-Led', label: 'Clinically Screened Plans', tone: 'blue' },
      { icon: Droplets, value: 'Hydro & Thermal', label: 'Targeted Muscle Recovery', tone: 'green' },
      { icon: HeartPulse, value: '100%', label: 'Hygiene & Safety Verified', tone: 'orange' },
    ],
    stepsKicker: 'BOOK WELLNESS',
    stepsTitle: '3 Simple Steps to Rebalance',
    steps: [
      { num: '1', icon: Sparkles, title: 'Choose Therapy', text: 'Pick Stress Recovery, Hydro Care, or Lymphatic Relief.', tone: 'blue' },
      { num: '2', icon: CalendarDays, title: 'Book Consultation', text: 'Confirm slot with a wellness & medical specialist.', tone: 'orange' },
      { num: '3', icon: CheckCircle2, title: 'Rejuvenate Safely', text: 'Enjoy guided recovery with digital follow-up care.', tone: 'green' },
    ],
    section3Title: 'Ready for doctor-guided spa & wellness?',
    section3Text: 'Browse verified wellness and medical spa specialists on Swasthya Setu.',
    section3BtnLabel: 'Explore Spa Care',
    section3BtnTo: '/doctors',
  },
  ayurveda: {
    kicker: 'AYURSETU • AYUSH & HOLISTIC HEALING',
    title: 'AyurSetu — Prakriti & Desi Upachar',
    subtitle: 'Discover your Dosha balance (Vata, Pitta, Kapha), explore authentic Ayurvedic Desi Upachar remedies, and consult certified BAMS Vaidyas.',
    ayurvedaHero: true,
    heroImage: ayurvedaHeroImg,
    heroAlt: 'AyurSetu Ayurvedic Vaidya in a sunlit holistic wellness clinic with herbs and brass mortar',
    featureSection: {
      kicker: 'AYURSETU CLASSICAL CARE',
      title: 'Personalized Tridosha & Rasayana Wellness',
      text: 'AyurSetu blends classical Ayurvedic Desi Upachar with modern clinical screening — matching your Prakriti with safe herbal care, diet, and BAMS specialist guidance.',
      points: [
        'Quick Prakriti (Vata, Pitta, Kapha) self-assessment synced with your profile',
        'Certified BAMS Vaidyas for chronic, digestive, joint, and stress care',
        'Authentic AYUSH-verified formulations with herb-drug safety checks',
      ],
      image: ayurvedaEmblemImg,
      imageAlt: 'AyurSetu lotus, tulsi leaves, brass mortar, and Tridosha emblem',
      imageContain: true,
    },
    section1Kicker: 'DESI UPACHAR & GHARELU NUSKHE',
    section1Title: 'Authentic Ayurvedic Desi Upachar',
    cards: [
      { icon: Leaf, title: 'Tulsi, Adrak & Kali Mirch Kadha', text: 'Warm herbal decoction for seasonal cough, cold, sore throat, and natural respiratory immunity.', tone: 'green' },
      { icon: Sparkles, title: 'Haldi & Dalchini Swarna Dugdha', text: 'Golden turmeric milk at bedtime to ease joint stiffness, inflammation, and support deep sleep.', tone: 'orange' },
      { icon: Flame, title: 'Triphala, Ajwain & Saunf Churna', text: 'Classical digestive blend to kindle Agni, relieve gas/acidity, and detox the gut naturally.', tone: 'blue' },
      { icon: Wind, title: 'Ashwagandha & Brahmi Rasayana', text: 'Adaptogenic herbs for stress relief, mental clarity, adrenal balance, and daily stamina.', tone: 'purple' },
    ],
    section2Kicker: 'MORE DESI UPACHAR & RITUALS',
    section2Title: 'Classical Kitchen & Herbal Therapies',
    specialties: [
      { icon: Droplets, title: 'Jeera-Saunf-Dhaniya Jal', text: 'Cooling morning infusion to calm Pitta heat, acidity, and bloating.', tone: 'blue' },
      { icon: HeartPulse, title: 'Giloy (Guduchi) & Amla Juice', text: 'Time-tested immunity & liver tonic for fever recovery and vitality.', tone: 'green' },
      { icon: Activity, title: 'Til Oil Abhyanga & Nasya', text: 'Warm sesame oil self-massage and nasal drops for Vata, joints, and sinus comfort.', tone: 'orange' },
      { icon: ShieldCheck, title: 'Methi Dana & Neem Upachar', text: 'Soaked fenugreek and neem care for blood sugar balance, digestion, and skin clarity.', tone: 'purple' },
    ],
    statsKicker: 'AYURSETU IMPACT',
    statsTitle: 'Ancient Desi Upachar, clinical verification',
    statsSubtitle: 'Every Ayurvedic remedy and consultation is guided by BAMS standards and herb-drug safety.',
    stats: [
      { icon: Leaf, value: '8+ Upachar', label: 'Verified Ayurvedic Remedies', tone: 'green' },
      { icon: Stethoscope, value: 'BAMS', label: 'Verified Ayurvedic Vaidyas', tone: 'blue' },
      { icon: Sparkles, value: '3 Doshas', label: 'Vata, Pitta & Kapha Mapping', tone: 'purple' },
      { icon: ShieldCheck, value: '100%', label: 'AYUSH-Aligned Safety', tone: 'orange' },
    ],
    stepsKicker: 'START WITH AYURSETU',
    stepsTitle: '3 Steps to Balanced Living',
    steps: [
      { num: '1', icon: Sparkles, title: 'Check Your Prakriti', text: 'Take the 3-question Dosha check right on this page.', tone: 'blue' },
      { num: '2', icon: Leaf, title: 'Pick Desi Upachar', text: 'Explore safe Ayurvedic remedies suited to your Dosha.', tone: 'orange' },
      { num: '3', icon: CalendarDays, title: 'Consult a Vaidya', text: 'Book an online or clinic visit with a BAMS specialist.', tone: 'green' },
    ],
    section3Title: 'Ready to begin personalized AyurSetu care?',
    section3Text: 'Connect with verified BAMS Vaidyas or explore authentic Ayurvedic formulations on AyurSetu.',
    section3BtnLabel: 'Book AyurSetu Consult',
    section3BtnTo: '/doctors',
  },
  about: {
    kicker: 'ABOUT SWASTHYA SETU',
    title: 'Bridging Citizens & Quality Healthcare',
    subtitle: 'Built to make doctors, medicines, blood banks, EHR records, and multilingual AI care accessible to everyone.',
    heroBg: aboutHeroImg,
    heroTheme: 'about-clear',
    featureSection: {
      kicker: 'OUR MISSION & COMMUNITY',
      title: 'Care Built Around Every Family',
      text: 'Swasthya Setu connects families, doctors, clinics, and emergency responders on one trusted platform so quality healthcare reaches every home.',
      points: [
        'Compassionate doctor consultations and verified specialists',
        'Connected EHR, lab reports, and digital prescriptions',
        '24/7 multilingual Sayraa AI guidance for citizens',
      ],
      image: aboutCommunityImg,
      imageAlt: 'Doctor holding heart surrounded by happy family and community',
    },
    section1Kicker: 'OUR PILLARS',
    section1Title: 'Why Swasthya Setu Exists',
    cards: [
      { icon: Stethoscope, title: 'Verified Care Network', text: 'Connecting citizens with trusted doctors, labs, and hospitals.', tone: 'blue' },
      { icon: Globe, title: 'Multilingual AI (Sayraa)', text: '24/7 Sayraa AI Assistant & AI Doctor in English, Hindi, and Odia.', tone: 'purple' },
      { icon: FileText, title: 'Unified Digital EHR', text: 'Prescriptions, blood reports, and billing kept organized.', tone: 'green' },
      { icon: Truck, title: 'Rapid Emergency Help', text: 'Ambulance dispatch, accident alerts, and blood matching.', tone: 'orange' },
    ],
    section2Kicker: 'TRUST & SECURITY',
    section2Title: 'Built with Production-Grade Safeguards',
    specialties: [
      { icon: Lock, title: 'Role-Based Access', text: 'Separate protected flows for Patients, Doctors, and Admins.', tone: 'blue' },
      { icon: ShieldCheck, title: 'Protected Sessions', text: 'HTTP-only cookies, rate limiting, and atomic transactions.', tone: 'green' },
      { icon: HeartPulse, title: 'Holistic Wellness', text: 'Covers Oncology, Gynecology, Physiotherapy, and Medical Spa.', tone: 'purple' },
      { icon: Bot, title: 'Always-On Support', text: 'Sayraa AI guidance available 24/7 without wait times.', tone: 'orange' },
    ],
    statsKicker: 'OUR IMPACT',
    statsTitle: 'Designed for citizens across Odisha & India',
    statsSubtitle: 'Unifying emergency care, clinical consultations, and multilingual AI guidance.',
    stats: [
      { icon: UserCheck, value: '1M+', label: 'Citizens Target Reach', tone: 'blue' },
      { icon: Globe, value: 'EN / HI / OR', label: 'Multilingual AI Care', tone: 'purple' },
      { icon: ShieldCheck, value: '100%', label: 'Protected Session & EHR Auth', tone: 'green' },
      { icon: Bot, value: '24 / 7', label: 'Sayraa & Emergency Support', tone: 'orange' },
    ],
    stepsKicker: 'PRIVACY & COMMITMENT',
    stepsTitle: '3 Commitments We Stand By',
    steps: [
      { num: '1', icon: Lock, title: 'Data Privacy First', text: 'Strict access control on patient EHR and medical records.', tone: 'blue' },
      { num: '2', icon: Globe, title: 'Language Inclusion', text: 'Care guidance in English, Hindi, Odia, and regional tongues.', tone: 'orange' },
      { num: '3', icon: HeartPulse, title: 'Always Accessible', text: 'Simple, fast mobile and desktop experience for every family.', tone: 'green' },
    ],
    section3Title: 'Join Swasthya Setu Today',
    section3Text: 'Create your User, Doctor, or Admin account in seconds and explore all services.',
    section3BtnLabel: 'Register Now',
    section3BtnTo: '/register',
  },
};

function PublicTopicPage({ pageKey }) {
  const data = TOPIC_CONFIG[pageKey] || TOPIC_CONFIG.services;
  const [activeStat, setActiveStat] = useState(null);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [selectedMassage, setSelectedMassage] = useState(null);
  const [selectedPhysioTherapy, setSelectedPhysioTherapy] = useState(null);
  const [scheduleModal, setScheduleModal] = useState(null);
  const [bookingNotice, setBookingNotice] = useState('');
  const [bookingForm, setBookingForm] = useState({
    specialistName: '',
    mode: 'Clinic Visit',
    date: new Date().toISOString().split('T')[0],
    timeSlot: THERAPY_TIME_SLOTS[0],
    notes: '',
  });
  const [scheduledBookings, setScheduledBookings] = useState([]);
  const { isAuthenticated } = useAuth();
  const isLoggedIn = isAuthenticated;
  const navigate = useNavigate();
  const pageRef = useRef(null);
  const lenisRef = useRef(null);
  const reducedMotion = useReducedMotion();

  usePageSeo({
    title: data?.title ? `${data.title} | Swasthya Setu` : 'Healthcare Services | Swasthya Setu',
    description:
      data?.subtitle ||
      'Explore Swasthya Setu medical services, clinical wellness therapies, AyurSetu Ayurveda, and emergency care in Odisha.',
    schema: data?.title
      ? {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'MedicalWebPage',
              name: data.title,
              description: data.subtitle,
              about: {
                '@type': 'MedicalOrganization',
                name: 'Swasthya Setu',
                areaServed: 'Odisha, India',
              },
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                {
                  '@type': 'ListItem',
                  position: 1,
                  name: 'Home',
                  item: typeof window !== 'undefined' ? `${window.location.origin}/` : '/',
                },
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: data.title,
                },
              ],
            },
            {
              '@type': 'FAQPage',
              mainEntity: defaultFaqs.map(([q, a]) => ({
                '@type': 'Question',
                name: q,
                acceptedAnswer: { '@type': 'Answer', text: a },
              })),
            },
          ],
        }
      : undefined,
  });

  useEffect(() => {
    if (!isLoggedIn || !localStorage.getItem('user') || (pageKey !== 'medicalSpa' && pageKey !== 'physiotherapy')) return undefined;
    let active = true;
    fetch(`${API_BASE_URL}/api/wellness/my-records?recordType=therapy_booking`, {
      credentials: 'include',
    })
      .then((res) => (res.ok ? res.json() : []))
      .then((rows) => {
        if (!active || !Array.isArray(rows)) return;
        setScheduledBookings(
          rows.map((r) => ({
            id: r._id || r.bookingCode,
            bookingCode: r.bookingCode,
            category: r.category,
            therapyTitle: r.title,
            specialistName: r.specialistName,
            mode: r.mode,
            date: r.date,
            timeSlot: r.timeSlot,
            status: r.status || 'Confirmed',
          }))
        );
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isLoggedIn, pageKey]);

  const openScheduleModal = (category, therapyTitle) => {
    if (!isLoggedIn) {
      setSelectedMassage(null);
      setSelectedPhysioTherapy(null);
      navigate('/login-as-user', { state: { from: window.location.pathname } });
      return;
    }
    const specialists = category === 'medicalSpa' ? SPA_SPECIALISTS : PHYSIO_SPECIALISTS;
    const defaultMode = category === 'medicalSpa' ? 'In-Clinic Spa Suite' : 'Clinic Visit';
    setSelectedMassage(null);
    setSelectedPhysioTherapy(null);
    setBookingNotice('');
    setBookingForm({
      specialistName: specialists[0].name,
      mode: defaultMode,
      date: new Date().toISOString().split('T')[0],
      timeSlot: THERAPY_TIME_SLOTS[0],
      notes: '',
    });
    setScheduleModal({ category, therapyTitle });
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!isLoggedIn) {
      setScheduleModal(null);
      navigate('/login-as-user');
      return;
    }
    if (!scheduleModal) return;
    try {
      const response = await fetch(`${API_BASE_URL}/api/wellness/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          category: scheduleModal.category,
          therapyTitle: scheduleModal.therapyTitle,
          specialistName: bookingForm.specialistName,
          mode: bookingForm.mode,
          date: bookingForm.date,
          timeSlot: bookingForm.timeSlot,
          notes: bookingForm.notes.trim(),
        }),
      });
      if (response.status === 401) {
        setScheduleModal(null);
        navigate('/login-as-user');
        return;
      }
      if (response.status === 401) {
        setScheduleModal(null);
        navigate('/login-as-user', { state: { from: window.location.pathname } });
        return;
      }
      const created = await response.json();
      if (!response.ok) {
        setBookingNotice(created.error || 'Unable to schedule session. Please try again.');
        return;
      }
      const newBooking = {
        id: created._id || created.bookingCode,
        bookingCode: created.bookingCode,
        category: created.category,
        therapyTitle: created.title,
        specialistName: created.specialistName,
        mode: created.mode,
        date: created.date,
        timeSlot: created.timeSlot,
        status: created.status || 'Confirmed',
      };
      setScheduledBookings((prev) => [newBooking, ...prev]);
      setScheduleModal(null);
      setBookingNotice(`Session confirmed (${newBooking.bookingCode}) for ${newBooking.therapyTitle} on ${newBooking.date} at ${newBooking.timeSlot}.`);
    } catch {
      setBookingNotice('Network error while scheduling session. Please try again.');
    }
  };

  const handleCancelBooking = async (bookingId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/wellness/bookings/${encodeURIComponent(bookingId)}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (res.ok) {
        setScheduledBookings((prev) => prev.filter((b) => b.id !== bookingId));
      }
    } catch {
      // ignore transient network errors
    }
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    setActiveStat(null);
    setSelectedBranch(null);
    setSelectedMassage(null);
    setSelectedPhysioTherapy(null);
    setScheduleModal(null);
    setBookingNotice('');
  }, [pageKey]);

  useEffect(() => {
    if (!selectedBranch && !selectedMassage && !selectedPhysioTherapy && !scheduleModal) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    lenisRef.current?.stop();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedBranch(null);
        setSelectedMassage(null);
        setSelectedPhysioTherapy(null);
        setScheduleModal(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      lenisRef.current?.start();
    };
  }, [selectedBranch, selectedMassage, selectedPhysioTherapy, scheduleModal]);

  useEffect(() => {
    if (reducedMotion || !pageRef.current) return undefined;
    const page = pageRef.current;
    const context = gsap.context(() => {
      gsap.fromTo(
        '.clay-topic-hero-copy > *, .clay-topic-hero-inner > *',
        { autoAlpha: 0, y: 18 },
        { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.08, ease: 'power3.out', clearProps: 'all' }
      );
      gsap.fromTo(
        '.clay-topic-hero .clay-hero-frame, .clay-topic-hero .clay-hero-circle-frame',
        { autoAlpha: 0, scale: 0.94, y: 18 },
        { autoAlpha: 1, scale: 1, y: 0, duration: 0.65, delay: 0.12, ease: 'power3.out', clearProps: 'opacity,transform' }
      );
      ['.clay-service-card', '.clay-specialty-card', '.clay-impact-card', '.clay-step-card'].forEach((selector) => {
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
      gsap.utils.toArray('.clay-topic-banner, .clay-section-head, .clay-impact-head', page).forEach((el) => {
        gsap.fromTo(
          el,
          { autoAlpha: 0, y: 20 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.55,
            ease: 'power2.out',
            clearProps: 'all',
            scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          }
        );
      });
    }, page);
    return () => context.revert();
  }, [pageKey, reducedMotion]);

  useEffect(() => {
    if (reducedMotion) return undefined;
    const lenis = new Lenis({ autoRaf: false, anchors: true, lerp: 0.09, smoothWheel: true });
    lenisRef.current = lenis;
    const updateScroll = (time) => lenis.raf(time * 1000);
    const updateScrollTriggers = () => ScrollTrigger.update();
    gsap.ticker.add(updateScroll);
    lenis.on('scroll', updateScrollTriggers);
    return () => {
      gsap.ticker.remove(updateScroll);
      lenis.off('scroll', updateScrollTriggers);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  return (
    <main ref={pageRef} className="public-landing clay-v5">
      <PublicHeader />

      {/* Hero Section */}
      {data.bloodHero ? (
        <section
          className="clay-blood-hero"
          style={{ backgroundImage: `url(${data.heroImage})` }}
          aria-label="Swasthya Setu Blood Bank"
        >
          <div className="clay-blood-hero-overlay" />
          <div className="clay-shell clay-blood-hero-content">
            <div className="clay-topic-hero-copy clay-blood-hero-copy">
              <div className="clay-topic-hero-logo">
                <img src={data.heroLogo} alt={data.heroLogoAlt} />
              </div>
              <span className="clay-blood-kicker">
                {data.kicker}
                <i aria-hidden="true" />
              </span>
              <h1>
                Give Blood,
                <span>Give Hope</span>
              </h1>
              <p>{data.subtitle}</p>
              <div className="clay-blood-actions">
                <Link to="/blood-donation" className="clay-blood-btn-primary">
                  <Droplets size={17} /> Donate Blood <ArrowRight size={16} />
                </Link>
                <Link to="/blood-donation-check" className="clay-blood-btn-outline">
                  <UserCheck size={17} /> Find Donor
                </Link>
              </div>
            </div>

            <div className="clay-blood-trust-bar">
              {data.trustItems.map(({ icon: Icon, title, sub }) => (
                <div className="clay-blood-trust-item" key={title}>
                  <span className="clay-blood-trust-icon">
                    <Icon size={22} />
                  </span>
                  <div>
                    <strong>{title}</strong>
                    <small>{sub}</small>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="clay-blood-wave">
            <svg viewBox="0 0 1440 84" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0,48 C280,10 560,72 900,40 C1140,18 1310,4 1440,0 L1440,84 L0,84 Z" />
            </svg>
            <p className="clay-blood-wave-text">
              <span aria-hidden="true" />
              Be a Hero, <em>Donate</em> Blood Today
              <span aria-hidden="true" />
            </p>
          </div>
        </section>
      ) : data.physioHero ? (
        <section
          className="clay-blood-hero clay-physio-hero"
          style={{ backgroundImage: `url(${data.heroImage})` }}
          aria-label="Swasthya Setu Physiotherapy"
        >
          <div className="clay-blood-hero-overlay clay-physio-hero-overlay" />
          <div className="clay-shell clay-blood-hero-content">
            <div className="clay-topic-hero-copy clay-blood-hero-copy">
              {data.heroLogo && (
                <div className="clay-topic-hero-logo">
                  <img src={data.heroLogo} alt={data.heroLogoAlt} />
                </div>
              )}
              <span className="clay-blood-kicker clay-physio-kicker">
                {data.kicker}
                <i aria-hidden="true" />
              </span>
              <h1>
                Physiotherapy &amp;
                <span>Mobility Recovery</span>
              </h1>
              <p>{data.subtitle}</p>
              <div className="clay-blood-actions">
                <Link to="/doctors" className="clay-btn-primary">
                  <Activity size={17} /> Book Physiotherapist <ArrowRight size={16} />
                </Link>
                <button type="button" onClick={openFloatingSayraa} className="clay-btn-outline">
                  <Bot size={17} /> Ask Sayraa AI
                </button>
              </div>
            </div>
          </div>

          <div className="clay-blood-wave clay-physio-wave">
            <svg viewBox="0 0 1440 84" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0,48 C280,10 560,72 900,40 C1140,18 1310,4 1440,0 L1440,84 L0,84 Z" />
            </svg>
            <p className="clay-blood-wave-text">
              <span aria-hidden="true" />
              Move Better, <em>Live Healthier</em> Every Day
              <span aria-hidden="true" />
            </p>
          </div>
        </section>
      ) : data.medicinesHero ? (
        <section className="clay-blood-hero clay-medicines-hero">
          <img
            src={data.heroImage}
            alt={data.heroAlt || data.title}
            className="clay-medicines-bg-img"
            fetchpriority="high"
            decoding="sync"
          />
          <div className="clay-blood-hero-overlay clay-medicines-hero-overlay" />
          <div className="clay-shell clay-blood-hero-content clay-medicines-hero-content">
            <div className="clay-topic-hero-copy clay-blood-hero-copy">
              <span className="clay-blood-kicker clay-medicines-kicker">
                {data.kicker}
                <i aria-hidden="true" />
              </span>
              <h1>
                Safe, Fast Medicine
                <span>Ordering &amp; Lab Support</span>
              </h1>
              <p>{data.subtitle}</p>
              <div className="clay-medicines-highlights">
                <span><CheckCircle2 size={15} /> Verified Stock</span>
                <span><FileText size={15} /> Rx Scan &amp; Match</span>
                <span><Truck size={15} /> Live Order Tracking</span>
              </div>
              <div className="clay-blood-actions">
                <Link to="/medicines" className="clay-medicines-btn-primary">
                  <Pill size={17} /> Go to Medicine Store <ArrowRight size={16} />
                </Link>
                <button type="button" onClick={openFloatingSayraa} className="clay-btn-outline">
                  <Bot size={17} /> Ask Sayraa AI
                </button>
              </div>
            </div>
          </div>

          <div className="clay-blood-wave clay-medicines-wave">
            <svg viewBox="0 0 1440 84" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0,48 C280,10 560,72 900,40 C1140,18 1310,4 1440,0 L1440,84 L0,84 Z" />
            </svg>
          </div>
        </section>
      ) : data.ayurvedaHero ? (
        <section className="clay-blood-hero clay-ayurveda-hero">
          <img
            src={data.heroImage}
            alt={data.heroAlt || data.title}
            className="clay-medicines-bg-img"
            fetchpriority="high"
            decoding="sync"
          />
          <div className="clay-blood-hero-overlay clay-ayurveda-hero-overlay" />
          <div className="clay-shell clay-blood-hero-content clay-ayurveda-hero-content">
            <div className="clay-topic-hero-copy clay-blood-hero-copy">
              <span className="clay-blood-kicker clay-ayurveda-kicker">
                {data.kicker}
                <i aria-hidden="true" />
              </span>
              <h1>
                AyurSetu —
                <span>Prakriti &amp; Desi Upachar</span>
              </h1>
              <p>{data.subtitle}</p>
              <div className="clay-blood-actions">
                <Link to="/doctors" className="clay-ayurveda-btn-primary">
                  <Leaf size={17} /> Consult BAMS Vaidya <ArrowRight size={16} />
                </Link>
                <button type="button" onClick={openFloatingSayraa} className="clay-btn-outline">
                  <Bot size={17} /> Ask Sayraa AI
                </button>
              </div>
            </div>
          </div>

          <div className="clay-blood-wave clay-ayurveda-wave">
            <svg viewBox="0 0 1440 84" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0,48 C280,10 560,72 900,40 C1140,18 1310,4 1440,0 L1440,84 L0,84 Z" />
            </svg>
            <p className="clay-blood-wave-text">
              <span aria-hidden="true" />
              Balance Your <em>Dosha</em>, Transform Your Health
              <span aria-hidden="true" />
            </p>
          </div>
        </section>
      ) : data.doctorsHero ? (
        <section
          className="clay-doctors-hero"
          style={{ backgroundImage: `url(${data.heroImage})` }}
          aria-label="Find Verified Doctors"
        >
          <div className="clay-doctors-hero-overlay" />
          <div className="clay-shell clay-doctors-hero-content">
            <div className="clay-topic-hero-copy clay-doctors-hero-copy">
              <span className="clay-doctors-badge">
                <ShieldCheck size={15} /> {data.kicker}
              </span>
              <h1>
                Connect with
                <span>
                  <em className="clay-doctors-green">Verified</em> Medical Specialists
                </span>
              </h1>
              <p>{data.subtitle}</p>
              <div className="clay-doctors-highlights">
                {data.highlights.map(({ icon: Icon, label }) => (
                  <span key={label}>
                    <Icon size={17} /> {label}
                  </span>
                ))}
              </div>
              <div className="clay-doctors-actions">
                <Link to="/doctors" className="clay-doctors-btn-primary">
                  <Stethoscope size={17} /> Find a Doctor <ArrowRight size={16} />
                </Link>
                <Link to="/services" className="clay-doctors-btn-play">
                  <span className="clay-doctors-play-icon"><Play size={12} fill="currentColor" /></span>
                  Watch How It Works
                </Link>
              </div>
            </div>

            <div className="clay-doctors-stats-bar">
              {data.heroStats.map(({ icon: Icon, value, label }, idx) => (
                <button
                  type="button"
                  className={`clay-doctors-stat-item${activeStat === idx ? ' is-active' : ''}`}
                  key={label}
                  onClick={() => setActiveStat((prev) => (prev === idx ? null : idx))}
                >
                  <span className="clay-doctors-stat-icon">
                    <Icon size={22} />
                  </span>
                  <div>
                    <strong>{value}</strong>
                    <small>{label}</small>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="clay-doctors-wave" aria-hidden="true">
            <svg viewBox="0 0 1440 72" preserveAspectRatio="none">
              <defs>
                <linearGradient id="clayDoctorsWaveGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#16a34a" />
                  <stop offset="55%" stopColor="#0f766e" />
                  <stop offset="100%" stopColor="#0e4f73" />
                </linearGradient>
              </defs>
              <path
                fill="url(#clayDoctorsWaveGrad)"
                d="M0,44 C320,10 640,68 980,34 C1180,14 1340,4 1440,0 L1440,72 L0,72 Z"
              />
            </svg>
          </div>
        </section>
      ) : (
        <section className={`clay-topic-hero ${data.heroTheme ? `clay-topic-hero-${data.heroTheme}` : ''}`.trim()}>
          {data.heroBg && (
            <div
              className="clay-topic-hero-bg"
              style={{ backgroundImage: `url(${data.heroBg})` }}
              aria-hidden="true"
            />
          )}
          {data.heroImage ? (
            <div className="clay-shell clay-topic-hero-grid">
              <div className="clay-topic-hero-copy">
                {data.heroLogo && (
                  <div className="clay-topic-hero-logo">
                    <img src={data.heroLogo} alt={data.heroLogoAlt || data.title} />
                  </div>
                )}
                <span className="clay-pill-badge">{data.kicker}</span>
                <h1 className={pageKey === 'services' ? 'clay-services-title-gradient' : undefined}>{data.title}</h1>
                <p>{data.subtitle}</p>
              </div>
              <div className={data.heroShape === 'circle' ? 'clay-hero-circle-frame' : 'clay-hero-frame'}>
                <img src={data.heroImage} alt={data.heroAlt || data.title} fetchpriority="high" />
                {data.floatingLogo && (
                  <div className="clay-topic-floating-logo" title={data.floatingLogoAlt || data.title}>
                    <img src={data.floatingLogo} alt={data.floatingLogoAlt || data.title} />
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="clay-shell clay-topic-hero-inner">
              <span className="clay-pill-badge">{data.kicker}</span>
              <h1 className={pageKey === 'about' ? 'clay-about-title-gradient' : undefined}>{data.title}</h1>
              <p>{data.subtitle}</p>
            </div>
          )}
        </section>
      )}

      {/* 6 Classical Branches / Types of Ayurveda */}
      {pageKey === 'ayurveda' && (
        <section className="clay-section clay-prakriti-section">
          <div className="clay-shell">
            <div className="clay-section-head">
              <span className="clay-kicker">CLASSICAL BRANCHES OF AYURVEDA</span>
              <h2>Explore 6 Pillars of Ayurvedic Medicine</h2>
            </div>

            <div className="clay-ayurveda-branches-grid">
              {AYURVEDA_BRANCHES.map((branch) => {
                const { icon: Icon, title, subtitle, text, tone, image, imageAlt } = branch;
                return (
                  <article className={`clay-service-card clay-ayurveda-branch-card tone-${tone}`} key={title}>
                    <div className="clay-ayurveda-herb-thumb">
                      <img src={image} alt={imageAlt} loading="lazy" />
                      <span className="clay-ayurveda-herb-badge">{subtitle}</span>
                    </div>
                    <div className="clay-ayurveda-card-head">
                      <span className="clay-service-icon"><Icon size={24} /></span>
                      <h3>{title}</h3>
                    </div>
                    <p>{text}</p>
                    <button
                      type="button"
                      className="clay-ayurveda-explore-btn"
                      onClick={() => setSelectedBranch(branch)}
                    >
                      Explore Jadi Buti <ArrowRight size={15} />
                    </button>
                  </article>
                );
              })}
            </div>
          </div>

          {selectedBranch && (
            <div
              className="clay-ayurveda-modal-backdrop"
              role="dialog"
              aria-modal="true"
              aria-labelledby="ayurveda-branch-modal-title"
              data-lenis-prevent
              onClick={() => setSelectedBranch(null)}
            >
              <div className="clay-ayurveda-modal" data-lenis-prevent onClick={(e) => e.stopPropagation()}>
                <div className="clay-ayurveda-modal-head">
                  <div>
                    <span className="clay-pill-badge">JADI BUTI &amp; DESI UPACHAR</span>
                    <h3 id="ayurveda-branch-modal-title">{selectedBranch.title}</h3>
                  </div>
                  <button
                    type="button"
                    className="clay-ayurveda-modal-close"
                    aria-label="Close remedies guide"
                    onClick={() => setSelectedBranch(null)}
                  >
                    &times;
                  </button>
                </div>

                {selectedBranch.image && (
                  <div className="clay-ayurveda-modal-banner">
                    <img src={selectedBranch.image} alt={selectedBranch.imageAlt} />
                  </div>
                )}

                <div className="clay-ayurveda-remedy-list">
                  {selectedBranch.remedies.map((rem) => (
                    <div className="clay-ayurveda-remedy-item" key={rem.rog}>
                      <h4>{rem.rog}</h4>
                      <p className="clay-ayurveda-herbs">
                        <strong>Jadi Buti:</strong> {rem.jadiButi}
                      </p>
                      <p className="clay-ayurveda-upachar">
                        <strong>Desi Upachar:</strong> {rem.upachar}
                      </p>
                    </div>
                  ))}
                </div>

                <p className="clay-ayurveda-note">
                  Note: Consult a verified BAMS Vaidya on AyurSetu before combining concentrated herbs with ongoing prescription medicines.
                </p>

                <div className="clay-ayurveda-modal-actions">
                  <Link
                    to="/doctors"
                    className="clay-ayurveda-btn-primary"
                    onClick={() => setSelectedBranch(null)}
                  >
                    Consult BAMS Vaidya <ArrowRight size={15} />
                  </Link>
                  <button
                    type="button"
                    className="clay-btn-outline"
                    onClick={() => {
                      setSelectedBranch(null);
                      openFloatingSayraa();
                    }}
                  >
                    <Bot size={16} /> Ask Sayraa AI
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Therapeutic Massage Modalities for Medical Spa */}
      {pageKey === 'medicalSpa' && (
        <section className="clay-section clay-spa-massages-section">
          <div className="clay-shell">
            <div className="clay-section-head">
              {isLoggedIn && (
                <Link to="/dashboard" className="clay-dashboard-back-link">
                  &larr; Back to Dashboard
                </Link>
              )}
              <span className="clay-kicker">THERAPEUTIC MASSAGE MODALITIES</span>
              <h2>Explore Clinical &amp; Restorative Massage Therapies</h2>
            </div>

            {bookingNotice && pageKey === 'medicalSpa' && (
              <div className="clay-booking-toast" role="status">
                <span>{bookingNotice}</span>
                <button type="button" onClick={() => setBookingNotice('')} aria-label="Dismiss notice">&times;</button>
              </div>
            )}

            <div className="clay-spa-massages-grid">
              {SPA_MASSAGE_TYPES.map((massage) => (
                <article className="clay-spa-massage-card" key={massage.title}>
                  <div className="clay-spa-massage-thumb">
                    <img src={massage.image} alt={massage.title} loading="lazy" />
                    <span className="clay-spa-duration-pill">{massage.duration}</span>
                  </div>
                  <div className="clay-spa-massage-body">
                    <h3>{massage.title}</h3>
                    <p>{massage.summary}</p>
                    <div className="clay-therapy-card-actions">
                      <button
                        type="button"
                        className="clay-spa-explore-btn"
                        onClick={() => setSelectedMassage(massage)}
                      >
                        Explore Benefits <ArrowRight size={15} />
                      </button>
                      <button
                        type="button"
                        className="clay-therapy-schedule-btn"
                        onClick={() => openScheduleModal('medicalSpa', massage.title)}
                      >
                        <CalendarDays size={15} /> Consult &amp; Schedule
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {isLoggedIn && scheduledBookings.some((b) => b.category === 'medicalSpa') && (
              <div className="clay-scheduled-box">
                <h3>My Scheduled Spa Sessions</h3>
                <div className="clay-scheduled-list">
                  {scheduledBookings
                    .filter((b) => b.category === 'medicalSpa')
                    .map((b) => (
                      <div className="clay-scheduled-item" key={b.id}>
                        <div>
                          <span className="clay-pill-badge">{b.status} • {b.id}</span>
                          <h4>{b.therapyTitle}</h4>
                          <p>{b.specialistName} • {b.mode}</p>
                          <small>{b.date} at {b.timeSlot}</small>
                        </div>
                        <button
                          type="button"
                          className="clay-scheduled-cancel"
                          onClick={() => handleCancelBooking(b.id)}
                        >
                          Cancel
                        </button>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>

          {selectedMassage && (
            <div
              className="clay-ayurveda-modal-backdrop"
              role="dialog"
              aria-modal="true"
              aria-labelledby="spa-massage-modal-title"
              data-lenis-prevent
              onClick={() => setSelectedMassage(null)}
            >
              <div className="clay-ayurveda-modal" data-lenis-prevent onClick={(e) => e.stopPropagation()}>
                <div className="clay-ayurveda-modal-head">
                  <div>
                    <span className="clay-pill-badge">{selectedMassage.duration} SESSION</span>
                    <h3 id="spa-massage-modal-title">{selectedMassage.title}</h3>
                  </div>
                  <button
                    type="button"
                    className="clay-ayurveda-modal-close"
                    aria-label="Close massage benefits"
                    onClick={() => setSelectedMassage(null)}
                  >
                    &times;
                  </button>
                </div>

                <div className="clay-spa-modal-banner">
                  <img src={selectedMassage.image} alt={selectedMassage.title} />
                </div>

                <div className="clay-ayurveda-remedy-item">
                  <h4>Key Benefits (Fayda)</h4>
                  <ul className="clay-spa-modal-benefits">
                    {selectedMassage.benefits.map((b) => (
                      <li key={b}>
                        <span className="clay-spa-benefit-dot" aria-hidden="true" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <p className="clay-spa-ideal-for">
                  <strong>Ideal For:</strong> {selectedMassage.idealFor}
                </p>

                <div className="clay-ayurveda-modal-actions">
                  <button
                    type="button"
                    className="clay-btn-primary"
                    onClick={() => openScheduleModal('medicalSpa', selectedMassage.title)}
                  >
                    <CalendarDays size={16} /> Consult &amp; Schedule <ArrowRight size={15} />
                  </button>
                  <button
                    type="button"
                    className="clay-btn-outline"
                    onClick={() => {
                      setSelectedMassage(null);
                      openFloatingSayraa();
                    }}
                  >
                    <Bot size={16} /> Ask Sayraa AI
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Physiotherapy Therapy Modalities */}
      {pageKey === 'physiotherapy' && (
        <section className="clay-section clay-physio-therapies-section">
          <div className="clay-shell">
            <div className="clay-section-head">
              {isLoggedIn && (
                <Link to="/dashboard" className="clay-dashboard-back-link">
                  &larr; Back to Dashboard
                </Link>
              )}
              <span className="clay-kicker">PHYSIOTHERAPY MODALITIES</span>
              <h2>Explore Different Types of Physiotherapy</h2>
            </div>

            {bookingNotice && pageKey === 'physiotherapy' && (
              <div className="clay-booking-toast" role="status">
                <span>{bookingNotice}</span>
                <button type="button" onClick={() => setBookingNotice('')} aria-label="Dismiss notice">&times;</button>
              </div>
            )}

            <div className="clay-spa-massages-grid">
              {PHYSIO_THERAPY_TYPES.map((therapy) => (
                <article className="clay-spa-massage-card clay-physio-therapy-card" key={therapy.title}>
                  <div className="clay-spa-massage-thumb">
                    <img src={therapy.image} alt={therapy.title} loading="lazy" />
                    <span className="clay-spa-duration-pill">{therapy.duration}</span>
                  </div>
                  <div className="clay-spa-massage-body">
                    <h3>{therapy.title}</h3>
                    <p>{therapy.summary}</p>
                    <div className="clay-therapy-card-actions">
                      <button
                        type="button"
                        className="clay-spa-explore-btn clay-physio-explore-btn"
                        onClick={() => setSelectedPhysioTherapy(therapy)}
                      >
                        Explore How It Works <ArrowRight size={15} />
                      </button>
                      <button
                        type="button"
                        className="clay-therapy-schedule-btn"
                        onClick={() => openScheduleModal('physiotherapy', therapy.title)}
                      >
                        <CalendarDays size={15} /> Consult &amp; Schedule
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {isLoggedIn && scheduledBookings.some((b) => b.category === 'physiotherapy') && (
              <div className="clay-scheduled-box">
                <h3>My Scheduled Physiotherapy Sessions</h3>
                <div className="clay-scheduled-list">
                  {scheduledBookings
                    .filter((b) => b.category === 'physiotherapy')
                    .map((b) => (
                      <div className="clay-scheduled-item" key={b.id}>
                        <div>
                          <span className="clay-pill-badge">{b.status} • {b.id}</span>
                          <h4>{b.therapyTitle}</h4>
                          <p>{b.specialistName} • {b.mode}</p>
                          <small>{b.date} at {b.timeSlot}</small>
                        </div>
                        <button
                          type="button"
                          className="clay-scheduled-cancel"
                          onClick={() => handleCancelBooking(b.id)}
                        >
                          Cancel
                        </button>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>

          {selectedPhysioTherapy && (
            <div
              className="clay-ayurveda-modal-backdrop"
              role="dialog"
              aria-modal="true"
              aria-labelledby="physio-therapy-modal-title"
              data-lenis-prevent
              onClick={() => setSelectedPhysioTherapy(null)}
            >
              <div className="clay-ayurveda-modal" data-lenis-prevent onClick={(e) => e.stopPropagation()}>
                <div className="clay-ayurveda-modal-head">
                  <div>
                    <span className="clay-pill-badge">{selectedPhysioTherapy.duration} SESSION</span>
                    <h3 id="physio-therapy-modal-title">{selectedPhysioTherapy.title}</h3>
                  </div>
                  <button
                    type="button"
                    className="clay-ayurveda-modal-close"
                    aria-label="Close therapy guide"
                    onClick={() => setSelectedPhysioTherapy(null)}
                  >
                    &times;
                  </button>
                </div>

                <div className="clay-spa-modal-banner">
                  <img src={selectedPhysioTherapy.image} alt={selectedPhysioTherapy.title} />
                </div>

                <div className="clay-ayurveda-remedy-item">
                  <h4>Kese Kya Hoga (Step-by-Step Session)</h4>
                  <ol className="clay-physio-step-list">
                    {selectedPhysioTherapy.steps.map((step, idx) => (
                      <li key={step}>
                        <span className="clay-physio-step-num">{String(idx + 1).padStart(2, '0')}</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <p className="clay-spa-ideal-for">
                  <strong>Ideal For:</strong> {selectedPhysioTherapy.idealFor}
                </p>

                <div className="clay-ayurveda-modal-actions">
                  <button
                    type="button"
                    className="clay-btn-primary"
                    onClick={() => openScheduleModal('physiotherapy', selectedPhysioTherapy.title)}
                  >
                    <CalendarDays size={16} /> Consult &amp; Schedule <ArrowRight size={15} />
                  </button>
                  <button
                    type="button"
                    className="clay-btn-outline"
                    onClick={() => {
                      setSelectedPhysioTherapy(null);
                      openFloatingSayraa();
                    }}
                  >
                    <Bot size={16} /> Ask Sayraa AI
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Consult & Schedule Modal for Medical Spa & Physiotherapy */}
      {scheduleModal && (
        <div
          className="clay-ayurveda-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="therapy-schedule-modal-title"
          data-lenis-prevent
          onClick={() => setScheduleModal(null)}
        >
          <div className="clay-ayurveda-modal" data-lenis-prevent onClick={(e) => e.stopPropagation()}>
            <div className="clay-ayurveda-modal-head">
              <div>
                <span className="clay-pill-badge">
                  {scheduleModal.category === 'medicalSpa' ? 'SPA CONSULTATION & BOOKING' : 'PHYSIO CONSULTATION & BOOKING'}
                </span>
                <h3 id="therapy-schedule-modal-title">{scheduleModal.therapyTitle}</h3>
              </div>
              <button
                type="button"
                className="clay-ayurveda-modal-close"
                aria-label="Close scheduling modal"
                onClick={() => setScheduleModal(null)}
              >
                &times;
              </button>
            </div>

            <form className="clay-schedule-form" onSubmit={handleBookingSubmit}>
              <label className="clay-schedule-label">
                <span>Select Specialist</span>
                <select
                  value={bookingForm.specialistName}
                  onChange={(e) => setBookingForm((prev) => ({ ...prev, specialistName: e.target.value }))}
                  required
                >
                  {(scheduleModal.category === 'medicalSpa' ? SPA_SPECIALISTS : PHYSIO_SPECIALISTS).map((sp) => (
                    <option key={sp.name} value={sp.name}>
                      {sp.name} — {sp.role} ({sp.exp} • {sp.fee})
                    </option>
                  ))}
                </select>
              </label>

              <div className="clay-schedule-row">
                <label className="clay-schedule-label">
                  <span>Consultation Mode</span>
                  <select
                    value={bookingForm.mode}
                    onChange={(e) => setBookingForm((prev) => ({ ...prev, mode: e.target.value }))}
                  >
                    {scheduleModal.category === 'medicalSpa' ? (
                      <>
                        <option value="In-Clinic Spa Suite">In-Clinic Spa Suite</option>
                        <option value="Home Spa Visit">Home Spa Visit</option>
                      </>
                    ) : (
                      <>
                        <option value="Clinic Visit">Clinic Visit</option>
                        <option value="Home Visit Physiotherapist">Home Visit Physiotherapist</option>
                        <option value="Video Rehab Consult">Video Rehab Consult</option>
                      </>
                    )}
                  </select>
                </label>

                <label className="clay-schedule-label">
                  <span>Preferred Date</span>
                  <input
                    type="date"
                    min={new Date().toISOString().split('T')[0]}
                    value={bookingForm.date}
                    onChange={(e) => setBookingForm((prev) => ({ ...prev, date: e.target.value }))}
                    required
                  />
                </label>
              </div>

              <div className="clay-schedule-label">
                <span>Select Time Slot</span>
                <div className="clay-schedule-slots">
                  {THERAPY_TIME_SLOTS.map((slot) => (
                    <button
                      type="button"
                      key={slot}
                      className={`clay-schedule-slot-btn${bookingForm.timeSlot === slot ? ' is-selected' : ''}`}
                      onClick={() => setBookingForm((prev) => ({ ...prev, timeSlot: slot }))}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <label className="clay-schedule-label">
                <span>Health Concern / Pain Notes (Optional)</span>
                <textarea
                  rows={2}
                  placeholder="E.g., lower back stiffness, knee surgery recovery, stress relief..."
                  value={bookingForm.notes}
                  onChange={(e) => setBookingForm((prev) => ({ ...prev, notes: e.target.value }))}
                />
              </label>

              <div className="clay-ayurveda-modal-actions">
                <button type="submit" className="clay-btn-primary">
                  <CalendarDays size={16} /> Confirm &amp; Schedule <ArrowRight size={15} />
                </button>
                <Link
                  to="/doctors"
                  className="clay-btn-outline"
                  onClick={() => setScheduleModal(null)}
                >
                  <Stethoscope size={16} /> Live Video Consult
                </Link>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Middle Section 1: 4-Color Clay Cards */}
      <section className="clay-section">
        <div className="clay-shell">
          <div className="clay-section-head">
            <span className="clay-kicker">{data.section1Kicker}</span>
            <h2>{data.section1Title}</h2>
          </div>
          <div className="clay-services-grid">
            {data.cards.map(({ icon: Icon, title, text, tone }) => (
              <article className={`clay-service-card tone-${tone}`} key={title}>
                <span className="clay-service-icon"><Icon size={28} /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {Array.isArray(data.wellnessSection) &&
        data.wellnessSection.map((sec, idx) => (
          <section
            key={sec.title}
            className={`clay-section ${sec.sectionClass || (idx % 2 === 1 ? 'clay-steps-band' : 'clay-wellness-band')}`}
          >
            <div className="clay-shell">
              <div className="clay-dedicated-head">
                <div className="clay-dedicated-title-wrap">
                  {sec.image && (
                    <img
                      src={sec.image}
                      alt={sec.imageAlt || sec.title}
                      className="clay-dedicated-badge-img"
                    />
                  )}
                  <div>
                    <span className="clay-kicker">{sec.kicker}</span>
                    <h2>{sec.title}</h2>
                    <p>{sec.subtitle}</p>
                  </div>
                </div>
                <Link to={sec.ctaTo} className="clay-btn-primary">
                  {sec.ctaLabel} <ArrowRight size={15} />
                </Link>
              </div>
              <div className="clay-services-grid">
                {sec.cards.map(({ icon: Icon, title, text }) => (
                  <article className={`clay-service-card tone-${sec.tone}`} key={title}>
                    <span className="clay-service-icon"><Icon size={26} /></span>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        ))}

      {data.featureSection && (
        <section className="clay-section">
          <div className="clay-shell clay-about-feature-grid">
            <div className="clay-about-feature-copy">
              <span className="clay-kicker">{data.featureSection.kicker}</span>
              <h2>{data.featureSection.title}</h2>
              <p>{data.featureSection.text}</p>
              <ul className="clay-about-feature-list">
                {data.featureSection.points.map((point) => (
                  <li key={point}>
                    <CheckCircle2 size={18} />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className={data.featureSection.imageContain ? 'clay-hero-circle-frame clay-hero-circle-contain' : 'clay-hero-frame'}>
              <img src={data.featureSection.image} alt={data.featureSection.imageAlt} />
            </div>
          </div>
        </section>
      )}

      {/* Middle Section 2: Specialties / Workflow Grid */}
      <section className="clay-section clay-steps-band">
        <div className="clay-shell">
          <div className="clay-section-head">
            <span className="clay-kicker">{data.section2Kicker}</span>
            <h2>{data.section2Title}</h2>
          </div>
          <div className="clay-specialty-grid">
            {data.specialties.map(({ icon: Icon, title, text, tone }) => (
              <article className={`clay-specialty-card tone-${tone}`} key={title}>
                <span className="clay-specialty-icon"><Icon size={22} /></span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Middle Section 3: Topic Metrics Band */}
      <section className={`clay-section clay-impact-band${data.statsTheme ? ` clay-impact-${data.statsTheme}` : ''}`}>
        <div className="clay-shell">
          <div className="clay-impact-head">
            <div>
              <span className="clay-kicker clay-kicker-light">{data.statsKicker}</span>
              <h2>{data.statsTitle}</h2>
            </div>
            <p>{data.statsSubtitle}</p>
          </div>
          <div className="clay-impact-grid">
            {data.stats.map(({ icon: Icon, value, label, tone }) => (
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

      {/* Middle Section 4: 3-Step Process / Standards */}
      <section className="clay-section">
        <div className="clay-shell">
          <div className="clay-section-head">
            <span className="clay-kicker">{data.stepsKicker}</span>
            <h2>{data.stepsTitle}</h2>
          </div>
          <div className="clay-steps-grid">
            {data.steps.map(({ num, icon: Icon, title, text, tone }, idx) => (
              <article className={`clay-step-card step-${tone}`} key={title}>
                <span className="clay-step-num">{num}</span>
                <span className="clay-step-icon"><Icon size={26} /></span>
                <h3>{title}</h3>
                <p>{text}</p>
                {idx < data.steps.length - 1 && <ArrowRight className="clay-step-arrow" size={18} aria-hidden="true" />}
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Middle Section 5: Action Banner */}
      <section className="clay-section clay-steps-band">
        <div className="clay-shell">
          <div className="clay-topic-banner">
            <div>
              <h2>{data.section3Title}</h2>
              <p>{data.section3Text}</p>
            </div>
            {data.section3BtnTo === '/sayraa' ? (
              <button type="button" onClick={openFloatingSayraa} className="clay-btn-primary clay-btn-lg">
                {data.section3BtnLabel} <ArrowRight size={16} />
              </button>
            ) : (
              <Link to={data.section3BtnTo} className="clay-btn-primary clay-btn-lg">
                {data.section3BtnLabel} <ArrowRight size={16} />
              </Link>
            )}
          </div>
        </div>
      </section>

      <PublicFaqSection />
      <PublicFooter />
    </main>
  );
}

export default PublicTopicPage;
