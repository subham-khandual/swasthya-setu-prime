import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Leaf, Search, ShoppingBag, Stethoscope } from 'lucide-react';
import API_BASE_URL from '../../apiConfig';
import { useAuth } from '../../context/AuthContext';
import { usePageSeo } from '../../utils/usePageSeo';
import chyawanprashImg from '../../assets/ayur-med-chyawanprash.jpg';
import triphalaImg from '../../assets/ayur-med-triphala.jpg';
import ashwagandhaImg from '../../assets/ayur-med-ashwagandha.jpg';
import giloyJuiceImg from '../../assets/ayur-med-giloy-juice.jpg';
import diabCareImg from '../../assets/ayur-med-diabcare.jpg';
import painOilImg from '../../assets/ayur-med-pain-oil.jpg';
import livCleanImg from '../../assets/ayur-med-livclean.jpg';
import hairOilImg from '../../assets/ayur-med-hair-oil.jpg';
import amlaSwarasImg from '../../assets/ayur-med-amla-swaras.jpg';
import sitopaladiImg from '../../assets/ayur-med-sitopaladi.jpg';
import tulsiDropsImg from '../../assets/ayur-med-tulsi-drops.jpg';
import sudarshanImg from '../../assets/ayur-med-sudarshan.png';
import hingwashtakImg from '../../assets/ayur-med-hingwashtak.jpg';
import avipattikarImg from '../../assets/ayur-med-avipattikar.jpg';
import lavanBhaskarImg from '../../assets/ayur-med-lavan-bhaskar.jpg';
import kutajarishtaImg from '../../assets/ayur-med-kutajarishta.jpg';
import ajwainArkImg from '../../assets/ayur-med-ajwain-ark.jpg';
import brahmiImg from '../../assets/ayur-med-brahmi.jpg';
import saraswatarishtaImg from '../../assets/ayur-med-saraswatarishta.png';
import jatamansiImg from '../../assets/ayur-med-jatamansi.jpg';
import shankhpushpiImg from '../../assets/ayur-med-shankhpushpi.jpg';
import tagaraImg from '../../assets/ayur-med-tagara.jpg';
import karelaJamunImg from '../../assets/ayur-med-karela-jamun.jpg';
import chandraprabhaImg from '../../assets/ayur-med-chandraprabha.jpg';
import vijaysarImg from '../../assets/ayur-med-vijaysar.png';
import methiNeemImg from '../../assets/ayur-med-methi-neem.jpg';
import nishamalakiImg from '../../assets/ayur-med-nishamalaki.webp';
import yograjGugguluImg from '../../assets/ayur-med-yograj-guggulu.jpg';
import shallakiImg from '../../assets/ayur-med-shallaki.jpg';
import maharasnadiImg from '../../assets/ayur-med-maharasnadi.jpg';
import nirgundiBalmImg from '../../assets/ayur-med-nirgundi-balm.jpg';
import dashmoolRasnaImg from '../../assets/ayur-med-dashmool-rasna.jpg';
import bhumiAmlaImg from '../../assets/ayur-med-bhumi-amla.webp';
import punarnavaImg from '../../assets/ayur-med-punarnava.png';
import manjisthaImg from '../../assets/ayur-med-manjistha.png';
import kutkiKalmeghImg from '../../assets/ayur-med-kutki-kalmegh.png';
import neemShikakaiImg from '../../assets/ayur-med-neem-shikakai.webp';
import arogyavardhiniImg from '../../assets/ayur-med-arogyavardhini.jpg';
import amlaReethaChurnaImg from '../../assets/ayur-med-amla-reetha-churna.jpg';
import brahmiHibiscusMaskImg from '../../assets/ayur-med-brahmi-hibiscus-mask.jpg';
import neelibhringadiTailaImg from '../../assets/ayur-med-neelibhringadi-taila.jpg';
import keshyaBhringrajImg from '../../assets/ayur-med-keshya-bhringraj.jpg';
import './AyurSetuMedicines.css';

const AYURVEDIC_MEDICINES = [
  // 1. Immunity (6)
  {
    id: 'chyawanprash',
    name: 'Chyawanprash Avaleha',
    category: 'Immunity',
    form: 'Herbal Jam • 500 g',
    price: 349,
    uses: 'Immunity booster, seasonal khansi-zukam, stamina & daily energy.',
    ingredients: 'Amla, Ashwagandha, Giloy, Pippali, Haldi, Cloves, Honey & Desi Ghee',
    dosage: '1 tsp subah aur raat ko gungune doodh ya paani ke saath lein.',
    image: chyawanprashImg,
  },
  {
    id: 'giloy-juice',
    name: 'Giloy Tulsi Ras',
    category: 'Immunity',
    form: 'Herbal Juice • 500 ml',
    price: 249,
    uses: 'Bukhar (fever), viral recovery, liver safai & rog-pratirodhak kshamta.',
    ingredients: 'Fresh Giloy Stem (Guduchi), Rama & Krishna Tulsi',
    dosage: '20–30 ml barabar paani mein milakar subah khali pet piyen.',
    image: giloyJuiceImg,
  },
  {
    id: 'amla-swaras',
    name: 'Amla Swaras (Pure Juice)',
    category: 'Immunity',
    form: 'Herbal Juice • 500 ml',
    price: 199,
    uses: 'Vitamin-C rich immunity, skin glow, hair health & metabolism.',
    ingredients: 'Fresh Wild Indian Gooseberry (Amla) Cold-Pressed Juice',
    dosage: '20 ml subah gungune paani mein milakar khali pet piyen.',
    image: amlaSwarasImg,
  },
  {
    id: 'sitopaladi',
    name: 'Sitopaladi Churna',
    category: 'Immunity',
    form: 'Herbal Powder • 100 g',
    price: 165,
    uses: 'Khansi, gala kharab, sinus congestion & seasonal allergy relief.',
    ingredients: 'Mishri, Vanslochan, Pippali, Elaichi, Dalchini',
    dosage: '1/2 tsp churna shehad (honey) ke saath din mein 2 baar lein.',
    image: sitopaladiImg,
  },
  {
    id: 'tulsi-drops',
    name: 'Tulsi Drops (Panch Tulsi Ark)',
    category: 'Immunity',
    form: 'Liquid Drops • 30 ml',
    price: 155,
    uses: 'Cold, cough, throat relief & daily respiratory immunity.',
    ingredients: 'Rama, Krishna, Vana, Kapoor & Shukla Tulsi Extracts',
    dosage: '2–3 drops gungune paani ya chai mein daalkar din mein 2 baar piyen.',
    image: tulsiDropsImg,
  },
  {
    id: 'sudarshan',
    name: 'Sudarshan Ghan Vati',
    category: 'Immunity',
    form: 'Tablets • 60 Tabs',
    price: 210,
    uses: 'Viral fever, body ache, seasonal infection recovery & liver balance.',
    ingredients: 'Chirayata, Kutki, Giloy, Triphala, Haldi, Neem',
    dosage: '1–2 tablets gungune paani ke saath din mein 2 baar khane ke baad.',
    image: sudarshanImg,
  },

  // 2. Digestion (6)
  {
    id: 'triphala',
    name: 'Triphala Churna',
    category: 'Digestion',
    form: 'Herbal Powder • 200 g',
    price: 149,
    uses: 'Kabz (Constipation), gas, acidity, pet safai & aankhon ki roshni.',
    ingredients: 'Amla (Amalaki), Haritaki, Bibhitaki',
    dosage: 'Raat ko sone se pehle 1/2 se 1 tsp gungune paani ke saath lein.',
    image: triphalaImg,
  },
  {
    id: 'hingwashtak',
    name: 'Hingwashtak Churna',
    category: 'Digestion',
    form: 'Herbal Powder • 100 g',
    price: 135,
    uses: 'Pet dard, bloating, gas & bhookh (appetite) badhane ke liye.',
    ingredients: 'Shuddha Hing, Sunthi, Kali Mirch, Pippali, Ajwain, Jeera',
    dosage: '1/2 tsp khane ke pehle gungune paani ya pehle niwale ke saath lein.',
    image: hingwashtakImg,
  },
  {
    id: 'avipattikar',
    name: 'Avipattikar Churna',
    category: 'Digestion',
    form: 'Herbal Powder • 100 g',
    price: 155,
    uses: 'Khatti dakar, hyperacidity, heartburn & Pitta balance.',
    ingredients: 'Nishoth, Laung, Triphala, Trikatu, Nagarmotha, Elaichi',
    dosage: '1/2–1 tsp khane se pehle ya baad mein saade paani se lein.',
    image: avipattikarImg,
  },
  {
    id: 'lavan-bhaskar',
    name: 'Lavan Bhaskar Churna',
    category: 'Digestion',
    form: 'Herbal Powder • 100 g',
    price: 125,
    uses: 'Indigestion, heavy stomach & slow metabolism relief.',
    ingredients: 'Kala Namak, Sendha Namak, Dhaniya, Pippali, Jeera, Anardana',
    dosage: '1/2 tsp khane ke baad gungune paani ya chhach (buttermilk) se lein.',
    image: lavanBhaskarImg,
  },
  {
    id: 'kutajarishta',
    name: 'Kutajarishta Tonic',
    category: 'Digestion',
    form: 'Herbal Syrup • 450 ml',
    price: 215,
    uses: 'Loose motions, IBS, intestinal weakness & healthy gut flora.',
    ingredients: 'Kutaj Bark, Munakka, Gambhari, Madhuka, Dhataki',
    dosage: '15–20 ml barabar paani mein milakar khane ke baad din mein 2 baar.',
    image: kutajarishtaImg,
  },
  {
    id: 'ajwain-ark',
    name: 'Ajwain & Saunf Ark',
    category: 'Digestion',
    form: 'Herbal Ark • 200 ml',
    price: 145,
    uses: 'Khane ke baad gas, pet bhari hona & acidity se turant aaram.',
    ingredients: 'Distilled Ajwain Seeds, Saunf & Pudina Ark',
    dosage: '15 ml aadhe cup paani mein milakar khane ke baad piyen.',
    image: ajwainArkImg,
  },

  // 3. Stress & Sleep (6)
  {
    id: 'ashwagandha',
    name: 'Ashwagandha Churna',
    category: 'Stress & Sleep',
    form: 'Herbal Powder • 100 g',
    price: 299,
    uses: 'Stress, neend na aana (insomnia), thakan, kamzori & muscle strength.',
    ingredients: 'Shuddha Ashwagandha Root Extract (Withania somnifera)',
    dosage: '1/2 tsp gungune doodh ya paani ke saath raat ko sone se pehle.',
    image: ashwagandhaImg,
  },
  {
    id: 'brahmi-vati',
    name: 'Brahmi Vati',
    category: 'Stress & Sleep',
    form: 'Tablets • 60 Tabs',
    price: 245,
    uses: 'Memory, concentration, mental fatigue & calm focus.',
    ingredients: 'Brahmi, Shankhpushpi, Vacha, Jatamansi, Kali Mirch',
    dosage: '1 tablet subah-shaam gungune doodh ya paani ke saath lein.',
    image: brahmiImg,
  },
  {
    id: 'saraswatarishta',
    name: 'Saraswatarishta',
    category: 'Stress & Sleep',
    form: 'Herbal Syrup • 450 ml',
    price: 275,
    uses: 'Anxiety, brain fog, mood & emotional balance.',
    ingredients: 'Brahmi, Shatavari, Vidarikand, Ashwagandha, Haritaki',
    dosage: '15 ml barabar paani ke saath khane ke baad din mein 2 baar.',
    image: saraswatarishtaImg,
  },
  {
    id: 'jatamansi',
    name: 'Jatamansi Churna',
    category: 'Stress & Sleep',
    form: 'Herbal Powder • 100 g',
    price: 260,
    uses: 'Insomnia (neend na aana), restlessness & nervous calm.',
    ingredients: 'Pure Himalayan Jatamansi Root Powder',
    dosage: '1/4–1/2 tsp raat ko sone se 30 min pehle gungune paani se lein.',
    image: jatamansiImg,
  },
  {
    id: 'shankhpushpi',
    name: 'Shankhpushpi Syrup',
    category: 'Stress & Sleep',
    form: 'Herbal Syrup • 200 ml',
    price: 185,
    uses: 'Study focus, memory power & stress-induced headache relief.',
    ingredients: 'Shankhpushpi, Brahmi, Nimbu Satva, Sugar Base',
    dosage: '10–15 ml subah-shaam paani ke saath lein.',
    image: shankhpushpiImg,
  },
  {
    id: 'tagara-sleep',
    name: 'Tagara Sleep Tablets',
    category: 'Stress & Sleep',
    form: 'Tablets • 60 Tabs',
    price: 280,
    uses: 'Natural deep sleep support without morning drowsiness.',
    ingredients: 'Pure Tagara (Valeriana wallichii) Root Extract',
    dosage: '1 tablet raat ko sone se 1 ghanta pehle paani se lein.',
    image: tagaraImg,
  },

  // 4. Diabetes (6 — 1 existing + 5 blank image slots)
  {
    id: 'diabcare',
    name: 'DiabCare Gudmar & Jamun Vati',
    category: 'Diabetes',
    form: 'Herbal Blend • 60 Tabs',
    price: 399,
    uses: 'Blood sugar / Diabetes control, insulin sensitivity & metabolism.',
    ingredients: 'Gudmar, Jamun Beej, Karela, Methi Dana, Vijaysar',
    dosage: '1 tablet subah-shaam khane se 20 minute pehle paani se lein.',
    image: diabCareImg,
  },
  {
    id: 'karela-jamun-ras',
    name: 'Karela Jamun Ras',
    category: 'Diabetes',
    form: 'Herbal Juice • 500 ml',
    price: 260,
    uses: 'Fasting & post-meal blood sugar balance and gut support.',
    ingredients: 'Fresh Karela, Jamun Seed Extract, Gudmar',
    dosage: '20–30 ml subah khali pet barabar paani mein milakar piyen.',
    image: karelaJamunImg,
  },
  {
    id: 'chandraprabha-vati',
    name: 'Chandraprabha Vati',
    category: 'Diabetes',
    form: 'Tablets • 80 Tabs',
    price: 230,
    uses: 'Urinary frequency, sugar fatigue & kidney-bladder support.',
    ingredients: 'Shilajit, Guggulu, Giloy, Haldi, Daruharidra, Musta',
    dosage: '1–2 tablets din mein 2 baar khane ke baad gungune paani se.',
    image: chandraprabhaImg,
  },
  {
    id: 'vijaysar-churna',
    name: 'Vijaysar Wood Churna',
    category: 'Diabetes',
    form: 'Herbal Powder • 150 g',
    price: 240,
    uses: 'Traditional morning sugar-balance herbal water.',
    ingredients: 'Pure Vijaysar Heartwood (Pterocarpus marsupium)',
    dosage: '1 tsp raat ko paani mein bhigokar subah chhaan kar piyen.',
    image: vijaysarImg,
  },
  {
    id: 'methi-neem-caps',
    name: 'Methi & Neem Seed Capsules',
    category: 'Diabetes',
    form: 'Capsules • 60 Caps',
    price: 290,
    uses: 'Lipid + glucose metabolism & digestive balance.',
    ingredients: 'Methi Dana, Neem Beej, Karela Extract',
    dosage: '1 capsule khane se 15 min pehle din mein 2 baar lein.',
    image: methiNeemImg,
  },
  {
    id: 'nishamalaki-vati',
    name: 'Nishamalaki Vati',
    category: 'Diabetes',
    form: 'Tablets • 60 Tabs',
    price: 275,
    uses: 'Haldi + Amla classical sugar & nerve protection care.',
    ingredients: 'Haldi (Haridra), Amalaki (Amla)',
    dosage: '1–2 tablets subah-shaam gungune paani ke saath lein.',
    image: nishamalakiImg,
  },

  // 5. Joint Pain (6)
  {
    id: 'pain-oil',
    name: 'OrthoRelief Mahanarayan Taila',
    category: 'Joint Pain',
    form: 'Ayurvedic Oil • 100 ml',
    price: 265,
    uses: 'Ghutno ka dard (Arthritis), kamar dard, sciatica & muscle akdan.',
    ingredients: 'Dashamoola, Shallaki, Nirgundi, Haldi, Til Oil',
    dosage: 'Halka gunguna karke dard wali jagah par 10 min halki malish karein.',
    image: painOilImg,
  },
  {
    id: 'yograj-guggulu',
    name: 'Yograj Guggulu',
    category: 'Joint Pain',
    form: 'Tablets • 80 Tabs',
    price: 225,
    uses: 'Arthritis, joint stiffness & Vata-related body pain.',
    ingredients: 'Shuddha Guggulu, Chitrak, Pippali, Ajwain, Triphala',
    dosage: '1–2 tablets khane ke baad gungune paani se din mein 2 baar.',
    image: yograjGugguluImg,
  },
  {
    id: 'shallaki-caps',
    name: 'Shallaki (Boswellia) Capsules',
    category: 'Joint Pain',
    form: 'Capsules • 60 Caps',
    price: 340,
    uses: 'Knee cartilage protection & joint swelling relief.',
    ingredients: 'Pure Shallaki (Boswellia serrata) Resin Extract',
    dosage: '1 capsule subah-shaam khane ke baad paani se lein.',
    image: shallakiImg,
  },
  {
    id: 'maharasnadi-kwath',
    name: 'Maharasnadi Kwath',
    category: 'Joint Pain',
    form: 'Herbal Decoction • 450 ml',
    price: 250,
    uses: 'Sciatica, frozen shoulder & lower back pain relief.',
    ingredients: 'Rasna, Bala, Eranda, Devdaru, Guduchi, Ashwagandha',
    dosage: '15–20 ml barabar gungune paani ke saath din mein 2 baar.',
    image: maharasnadiImg,
  },
  {
    id: 'nirgundi-balm',
    name: 'Nirgundi Pain Relief Balm',
    category: 'Joint Pain',
    form: 'Herbal Balm • 50 g',
    price: 160,
    uses: 'Instant sprain, neck stiffness & sports muscle soreness.',
    ingredients: 'Nirgundi, Kapoor, Gandhpura Oil, Pudina Satva',
    dosage: 'Dard wali jagah par din mein 2–3 baar halka lagayein.',
    image: nirgundiBalmImg,
  },
  {
    id: 'dashmool-rasna',
    name: 'Dashmool & Rasna Vati',
    category: 'Joint Pain',
    form: 'Tablets • 60 Tabs',
    price: 245,
    uses: 'Chronic joint ache & post-exertion soreness.',
    ingredients: 'Dashamoola 10 Roots, Rasna, Sunthi, Guggulu',
    dosage: '1 tablet subah-shaam gungune paani ke saath lein.',
    image: dashmoolRasnaImg,
  },

  // 6. Liver & Detox (6)
  {
    id: 'livclean',
    name: 'LivClean Herbal Detox Kwath',
    category: 'Liver & Detox',
    form: 'Herbal Infusion • 200 ml',
    price: 220,
    uses: 'Fatty liver detox, bhookh badhana, bloating & daily gut balance.',
    ingredients: 'Bhumi Amla, Kutki, Punarnava, Mint, Adrak, Chamomile',
    dosage: '15 ml gungune paani mein milakar din mein 2 baar khane ke baad.',
    image: livCleanImg,
  },
  {
    id: 'bhumi-amla-ras',
    name: 'Bhumi Amla Ras',
    category: 'Liver & Detox',
    form: 'Herbal Juice • 500 ml',
    price: 255,
    uses: 'Liver enzymes support & jaundice recovery.',
    ingredients: 'Pure Bhumi Amla (Phyllanthus niruri) Extract',
    dosage: '20 ml subah-shaam barabar paani ke saath khali pet.',
    image: bhumiAmlaImg,
  },
  {
    id: 'arogyavardhini-vati',
    name: 'Arogyavardhini Vati',
    category: 'Liver & Detox',
    form: 'Tablets • 60 Tabs',
    price: 210,
    uses: 'Fatty liver, skin detox & sluggish digestion.',
    ingredients: 'Kutki, Triphala, Neem, Chitrak, Shilajit',
    dosage: '1 tablet din mein 2 baar gungune paani ke saath khane ke baad.',
    image: arogyavardhiniImg,
  },
  {
    id: 'punarnava-mandoor',
    name: 'Punarnava Mandoor',
    category: 'Liver & Detox',
    form: 'Tablets • 60 Tabs',
    price: 195,
    uses: 'Water retention, swelling & liver-kidney detox.',
    ingredients: 'Punarnava, Nishoth, Sunthi, Pippali, Vidanga, Mandoor',
    dosage: '1 tablet subah-shaam chhach ya gungune paani se lein.',
    image: punarnavaImg,
  },
  {
    id: 'manjistha-syrup',
    name: 'Manjistha Blood Purifier Syrup',
    category: 'Liver & Detox',
    form: 'Herbal Syrup • 200 ml',
    price: 235,
    uses: 'Blood purification, acne & skin allergy detox.',
    ingredients: 'Manjistha, Neem, Sariva, Khadir, Giloy',
    dosage: '10–15 ml din mein 2 baar paani ke saath khane ke baad.',
    image: manjisthaImg,
  },
  {
    id: 'kutki-kalmegh-caps',
    name: 'Kutki & Kalmegh Capsules',
    category: 'Liver & Detox',
    form: 'Capsules • 60 Caps',
    price: 295,
    uses: 'Deep liver channel cleanse & bitter digestive tonic.',
    ingredients: 'Kutki Root, Kalmegh, Bhumi Amla',
    dosage: '1 capsule subah-shaam khane ke baad gungune paani se.',
    image: kutkiKalmeghImg,
  },

  // 7. Hair Care (6)
  {
    id: 'hair-oil',
    name: 'Bhringraj & Amla Keshya Oil',
    category: 'Hair Care',
    form: 'Ayurvedic Hair Oil • 100 ml',
    price: 240,
    uses: 'Hair fall control, dandruff, premature greying & scalp nourishment.',
    ingredients: 'Bhringraj, Amla, Methi, Kalonji, Mulethi, Cloves',
    dosage: 'Hafte mein 2–3 baar raat ko scalp mein lagakar subah dho lein.',
    image: hairOilImg,
  },
  {
    id: 'neem-shikakai-wash',
    name: 'Neem & Shikakai Herbal Wash',
    category: 'Hair Care',
    form: 'Herbal Cleanser • 200 ml',
    price: 210,
    uses: 'Dandruff, itchy scalp & gentle natural hair cleansing.',
    ingredients: 'Neem Leaf, Shikakai, Reetha, Aloe Vera',
    dosage: 'Geele baalon par 2 min massage karke saade paani se dho lein.',
    image: neemShikakaiImg,
  },
  {
    id: 'amla-reetha-churna',
    name: 'Amla, Reetha & Shikakai Churna',
    category: 'Hair Care',
    form: 'Herbal Pack • 200 g',
    price: 175,
    uses: 'Root nourishment, natural shine & thick hair growth.',
    ingredients: 'Amla, Reetha, Shikakai Tri-Herb Powder',
    dosage: 'Gungune paani mein paste banakar 30 min lagayein aur dho lein.',
    image: amlaReethaChurnaImg,
  },
  {
    id: 'brahmi-hibiscus-mask',
    name: 'Brahmi & Hibiscus Hair Mask',
    category: 'Hair Care',
    form: 'Herbal Paste • 150 g',
    price: 230,
    uses: 'Dry frizzy hair, split ends & cooling scalp care.',
    ingredients: 'Brahmi, Jaswand (Hibiscus), Methi, Curd-free Base',
    dosage: 'Hafte mein 1 baar scalp aur lengths par 25 min lagayein.',
    image: brahmiHibiscusMaskImg,
  },
  {
    id: 'neelibhringadi-taila',
    name: 'Neelibhringadi Taila',
    category: 'Hair Care',
    form: 'Hair Oil • 100 ml',
    price: 285,
    uses: 'Premature greying & thinning hair root control.',
    ingredients: 'Neeli, Bhringraj, Amla, Yashtimadhu, Coconut & Sesame Oil',
    dosage: 'Raat ko sone se pehle halki malish karein aur subah wash karein.',
    image: neelibhringadiTailaImg,
  },
  {
    id: 'keshya-bhringraj-tabs',
    name: 'Keshya Bhringraj Rasayana Tabs',
    category: 'Hair Care',
    form: 'Tablets • 60 Tabs',
    price: 265,
    uses: 'Internal hair root nutrition & herbal follicle strength.',
    ingredients: 'Bhringraj, Amla, Ashwagandha, Mulethi, Loha Bhasma',
    dosage: '1 tablet subah-shaam khane ke baad paani ke saath lein.',
    image: keshyaBhringrajImg,
  },
];

const CATEGORIES = ['All', 'Immunity', 'Digestion', 'Stress & Sleep', 'Diabetes', 'Joint Pain', 'Liver & Detox', 'Hair Care'];

function AyurSetuMedicines() {
  usePageSeo({
    title: 'AyurSetu Ayurvedic Medicines (42 Formulations) | Swasthya Setu',
    description:
      'Browse 42 verified Ayurvedic medicines across Immunity, Digestion, Stress & Sleep, Diabetes, Joint Pain, Liver & Detox, and Hair Care.',
    path: '/ayursetu-medicines',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'AyurSetu Ayurvedic Medicines',
      description: '42 verified Ayurvedic formulations across 7 therapeutic categories.',
    },
  });
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeMedicine, setActiveMedicine] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [orderNotice, setOrderNotice] = useState('');
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (!isAuthenticated) return undefined;
    let active = true;
    fetch(`${API_BASE_URL}/api/wellness/my-records?recordType=ayursetu_order`, {
      credentials: 'include',
    })
      .then((res) => (res.ok ? res.json() : []))
      .then((rows) => {
        if (!active || !Array.isArray(rows)) return;
        setOrders(
          rows.map((r) => ({
            id: r.bookingCode || r._id,
            name: r.title,
            qty: r.quantity,
            total: r.totalAmount,
            form: r.form,
            date: r.date,
          }))
        );
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const filteredMedicines = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return AYURVEDIC_MEDICINES.filter((m) => {
      const matchCat = selectedCategory === 'All' || m.category === selectedCategory;
      const matchSearch =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.uses.toLowerCase().includes(q) ||
        m.ingredients.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [selectedCategory, searchQuery]);

  const handleOpenMedicine = (med) => {
    setQuantity(1);
    setActiveMedicine(med);
  };

  const handlePlaceOrder = async (med, qty = 1) => {
    if (!isAuthenticated) {
      navigate('/login-as-user', { state: { from: '/ayursetu-medicines' } });
      return;
    }
    try {
      const response = await fetch(`${API_BASE_URL}/api/wellness/ayur-orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: med.name,
          category: med.category,
          form: med.form,
          quantity: qty,
          unitPrice: med.price,
        }),
      });
      const created = await response.json();
      if (!response.ok) {
        setOrderNotice(created.error || 'Failed to place order. Please log in and try again.');
        return;
      }
      const newOrder = {
        id: created.bookingCode || created._id,
        name: created.title,
        qty: created.quantity,
        total: created.totalAmount,
        form: created.form,
        date: created.date,
      };
      setOrders((prev) => [newOrder, ...prev]);
      setActiveMedicine(null);
      setOrderNotice(`Order confirmed (${newOrder.id}): ${qty}x ${med.name} — ₹${newOrder.total}`);
    } catch {
      setOrderNotice('Network error while placing order. Please try again.');
    }
  };

  return (
    <div className="ayur-store-page">
      <div className="ayur-store-shell">
        <div className="ayur-store-topbar">
          <Link to="/dashboard" className="ayur-back-btn">
            <ArrowLeft size={16} /> Back to Dashboard
          </Link>
          <Link to="/doctors" className="ayur-vaidya-link">
            <Stethoscope size={16} /> Consult BAMS Vaidya
          </Link>
        </div>

        <header className="ayur-store-hero">
          <span className="ayur-kicker">
            <Leaf size={14} /> AYURSETU AUTHENTIC PHARMACY
          </span>
          <h1>AyurSetu Ayurvedic Medicines</h1>
          <p>
            7 categories mein 42 verified Ayurvedic medicines — har rog ke liye sahi Jadi Buti chunein aur order karein.
          </p>

          <div className="ayur-controls">
            <div className="ayur-search-box">
              <Search size={17} />
              <input
                type="search"
                placeholder="Search medicine, rog, ya jadi buti (e.g. Triphala, Sugar, Joint)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="ayur-filter-pills">
              {CATEGORIES.map((cat) => (
                <button
                  type="button"
                  key={cat}
                  className={`ayur-filter-pill${selectedCategory === cat ? ' is-active' : ''}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </header>

        {orderNotice && (
          <div className="ayur-order-toast" role="status">
            <span>
              <CheckCircle2 size={18} /> {orderNotice}
            </span>
            <button type="button" onClick={() => setOrderNotice('')} aria-label="Dismiss">&times;</button>
          </div>
        )}

        <section className="ayur-cards-grid" aria-label="Ayurvedic medicines catalog">
          {filteredMedicines.map((med) => (
            <article className="ayur-med-card" key={med.id}>
              <div className={`ayur-med-thumb${med.image ? '' : ' is-blank'}`}>
                {med.image ? (
                  <img src={med.image} alt={med.name} loading="lazy" />
                ) : (
                  <div className="ayur-med-thumb-blank" aria-label="Image slot blank">
                    <Leaf size={28} />
                    <span>Image Pending</span>
                  </div>
                )}
                <span className="ayur-cat-badge">{med.category}</span>
              </div>
              <div className="ayur-med-body">
                <small className="ayur-med-form">{med.form}</small>
                <h3>{med.name}</h3>
                <p>{med.uses}</p>
                <div className="ayur-med-footer">
                  <strong className="ayur-med-price">₹{med.price}</strong>
                  <div className="ayur-med-actions">
                    <button
                      type="button"
                      className="ayur-btn-details"
                      onClick={() => handleOpenMedicine(med)}
                    >
                      Details
                    </button>
                    <button
                      type="button"
                      className="ayur-btn-order"
                      onClick={() => handlePlaceOrder(med, 1)}
                    >
                      <ShoppingBag size={14} /> Order
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </section>

        {orders.length > 0 && (
          <section className="ayur-orders-box">
            <h2>My AyurSetu Medicine Orders</h2>
            <div className="ayur-orders-list">
              {orders.slice(0, 6).map((ord) => (
                <div className="ayur-order-item" key={ord.id}>
                  <div>
                    <span className="ayur-order-id">{ord.id} • {ord.date}</span>
                    <h4>{ord.qty}x {ord.name}</h4>
                    <small>{ord.form}</small>
                  </div>
                  <strong className="ayur-order-total">₹{ord.total}</strong>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {activeMedicine && (
        <div className="ayur-modal-backdrop" role="dialog" aria-modal="true" onClick={() => setActiveMedicine(null)}>
          <div className="ayur-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ayur-modal-head">
              <div>
                <span className="ayur-cat-badge">{activeMedicine.category}</span>
                <h2>{activeMedicine.name}</h2>
              </div>
              <button type="button" className="ayur-modal-close" onClick={() => setActiveMedicine(null)}>&times;</button>
            </div>

            {activeMedicine.image ? (
              <div className="ayur-modal-banner">
                <img src={activeMedicine.image} alt={activeMedicine.name} />
              </div>
            ) : (
              <div className="ayur-modal-banner ayur-med-thumb-blank">
                <Leaf size={34} />
                <span>Image Pending</span>
              </div>
            )}

            <div className="ayur-modal-info">
              <p><strong>Pack &amp; Price:</strong> {activeMedicine.form} — <strong>₹{activeMedicine.price}</strong></p>
              <p><strong>Kin Rogon mein Fayda:</strong> {activeMedicine.uses}</p>
              <p><strong>Key Jadi Buti:</strong> {activeMedicine.ingredients}</p>
              <p><strong>Kaise Lein (Dosage):</strong> {activeMedicine.dosage}</p>
            </div>

            <div className="ayur-modal-footer">
              <div className="ayur-qty-control">
                <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))}>-</button>
                <span>{quantity}</span>
                <button type="button" onClick={() => setQuantity((q) => q + 1)}>+</button>
              </div>
              <button
                type="button"
                className="ayur-btn-order ayur-btn-order-lg"
                onClick={() => handlePlaceOrder(activeMedicine, quantity)}
              >
                <ShoppingBag size={16} /> Order Now — ₹{activeMedicine.price * quantity}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AyurSetuMedicines;
