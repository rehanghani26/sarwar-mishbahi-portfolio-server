import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from '../config/db.js';

import Admin from '../models/Admin.js';
import WebsiteSettings from '../models/WebsiteSettings.js';
import Article from '../models/Article.js';
import Fatwa from '../models/Fatwa.js';
import Question from '../models/Question.js';
import Publication from '../models/Publication.js';
import Lecture from '../models/Lecture.js';
import Event from '../models/Event.js';

dotenv.config();

const seedDatabase = async () => {
  try {
    // Connect to database
    await connectDB();

    console.log('Clearing database tables...');
    await Admin.deleteMany({});
    await WebsiteSettings.deleteMany({});
    await Article.deleteMany({});
    await Fatwa.deleteMany({});
    await Question.deleteMany({});
    await Publication.deleteMany({});
    await Lecture.deleteMany({});
    await Event.deleteMany({});

    console.log('Creating Admin Account...');
    const adminUser = await Admin.create({
      username: 'admin',
      email: 'admin@example.com',
      password: 'Pass@123', // Saved as plain text
    });
    console.log(`Admin user created: ${adminUser.username} / Pass@123`);

    console.log('Creating Website Settings & Biography...');
    const settings = await WebsiteSettings.create({
      scholarInfo: {
        fullName: 'Dr. Islamic Scholar',
        title: 'Mufti & Professor of Islamic Jurisprudence',
        bio: 'Dr. Islamic Scholar is an esteemed educator and jurist dedicated to providing verified Islamic knowledge, fatwas, and publications to the global Muslim community.',
        education: {
          madrasah: 'Al-Azhar University, Islamic Law Major',
          university: 'PhD in Islamic Studies, University of Madinah',
        },
        qualifications: [
          'Doctorate in Shariah (PhD)',
          'Master of Islamic Jurisprudence',
          'Ijazah in Hadith Sciences'
        ],
        areasOfExpertise: [
          'Fiqh (Islamic Jurisprudence)',
          'Hadith Analysis',
          'Islamic Finance',
          'Family Counseling'
        ],
        teachingExperience: 'Over 20 years teaching Islamic Law at undergraduate and graduate levels.',
        researchInterests: [
          'Modern Financial Transactions in Fiqh',
          'Comparative Constitutional Law in Shariah',
          'Minority Muslim Jurisprudence'
        ],
        institutionsAssociatedWith: [
          'Global Islamic Research Academy',
          'International Council of Islamic Scholars'
        ],
        achievements: [
          'Author of over 15 books on Fiqh',
          'Lifetime Achievement Award in Shariah Research'
        ]
      },
      contactInfo: {
        address: '100 Minaret Road, Knowledge District, Islamic Center',
        phone: '+1 (800) 555-ISLAM',
        whatsapp: '+1 (800) 555-WHATS',
        email: 'scholar@islamicknowledge.com',
      },
      socialLinks: {
        facebook: 'https://facebook.com/scholardemo',
        youtube: 'https://youtube.com/scholardemo',
        twitter: 'https://twitter.com/scholardemo',
        instagram: 'https://instagram.com/scholardemo',
      },
      homepageSettings: {
        heroName: 'Dr. Islamic Scholar',
        heroTitle: 'Sheikh & Professor of Islamic Studies',
        heroIntroduction: 'Welcome to the official online platform of Dr. Islamic Scholar. Access verified Islamic knowledge through publications, lectures, fatwas, and interactive Q&A services.',
        heroMission: 'To make authentic Islamic teachings accessible, actionable, and aligned with classical scholarship in the modern world.',
      },
      seoSettings: {
        metaTitle: 'Dr. Islamic Scholar - Authentic Knowledge & Guidance',
        metaDescription: 'Access scholarly articles, verified fatwas, download books, watch bayans, ask questions, and contact the scholar.',
      }
    });
    console.log('Website settings initialized.');

    console.log('Seeding Articles...');
    await Article.create([
      {
        title: 'Understanding the Foundations of Islamic Jurisprudence (Fiqh)',
        slug: 'understanding-foundations-islamic-jurisprudence-fiqh',
        summary: 'An introductory overview of how Islamic rulings are derived from the primary sources: the Quran and Sunnah.',
        category: 'Fiqh',
        tags: ['Fiqh', 'Islamic Law', 'Shariah'],
        featuredImage: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=1000',
        fullContent: '<p>Islamic jurisprudence, or Fiqh, is the human understanding and application of Shariah. Shariah represents the divine law as outlined in the Quran and the teachings of Prophet Muhammad (peace be upon him). Fiqh is derived by scholars through a systematic methodology known as Usul al-Fiqh.</p><p>The four primary sources utilized by the majority of Sunni schools of thought are: 1) The Quran, 2) The Sunnah, 3) Ijma (Consensus of scholars), and 4) Qiyas (Analogical reasoning). Through these sources, jurists address new situations and construct codes of conduct that guide Muslims in daily worship and social transactions.</p>',
        references: ['Usul al-Fiqh by Imam al-Juwayni', 'Al-Muwafaqat by Imam al-Shatibi'],
        viewCount: 120
      },
      {
        title: 'Preserving the Prophet’s Legacy: The Science of Hadith',
        slug: 'preserving-prophets-legacy-science-of-hadith',
        summary: 'An exploration of the rigorous methodology used by classical scholars to verify the authenticity of prophetic traditions.',
        category: 'Hadith',
        tags: ['Hadith', 'Sunnah', 'Scholarship'],
        featuredImage: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&q=80&w=1000',
        fullContent: '<p>The preservation of the Sunnah is one of the most remarkable accomplishments in intellectual history. The Science of Hadith criticism (Mustalah al-Hadith) was developed to determine the authenticity of narrations attributed to Prophet Muhammad.</p><p>Scholars categorize Hadith into grades based on the trustworthiness of the narrators, the continuity of the chain of transmission (Isnad), and the absence of hidden defects (Illah) or contradictions. This rigorous vetting process ensures that Muslims follow authentic guidance in their beliefs and practices.</p>',
        references: ['Muqaddimah Ibn al-Salah', 'Nuzhat al-Nazar by Ibn Hajar al-Asqalani'],
        viewCount: 95
      }
    ]);
    console.log('Articles seeded.');

    console.log('Seeding Fatwas...');
    await Fatwa.create([
      {
        title: 'Determining the Intention (Niyyah) for Mandatory Fasting',
        category: 'Fasting',
        question: 'Is it necessary to make a verbal intention to fast every night of Ramadan, or is a single intention at the start of the month sufficient?',
        detailedAnswer: '<p>In the Hanafi, Shafi, and Hanbali schools, it is required to make an intention for each day of Ramadan. This is because each day is considered a separate unit of worship. The intention does not need to be spoken aloud; simply waking up for Suhoor (the pre-dawn meal) with the awareness that one is fasting constitutes a valid intention.</p><p>The Maliki school holds that a single intention made on the first night of Ramadan is sufficient for the entire month, provided the fast is not interrupted by travel or illness, in which case a new intention must be made when resuming.</p>',
        references: ['Al-Fatawa al-Hindiyyah', 'Al-Majmu by Imam al-Nawawi'],
        viewCount: 75
      },
      {
        title: 'Zakat on Personal Assets and Investment Portfolios',
        category: 'Zakat',
        question: 'How does a business professional calculate Zakat on long-term stock investments and retirement accounts?',
        detailedAnswer: '<p>Zakat is calculated at a rate of 2.5% on wealth that exceeds the Nisab threshold and has been held for one lunar year. For investment stocks: if they are held for trading purposes (short term), Zakat is calculated on their full current market value. If they are held as long-term dividend-yielding investments, Zakat is due on the liquid assets of the company (excluding fixed assets like buildings and machinery), which scholars estimate to be around 25-30% of the market value of the shares.</p><p>For retirement accounts (like 401k or pension plans): Zakat is calculated on the current withdrawable balance (value minus penalty and tax), provided the funds are fully vested under the owner\'s control.</p>',
        references: ['Fatawa Ali al-Tantawi', 'Fiqh al-Zakah by Dr. Yusuf al-Qaradawi'],
        viewCount: 142
      }
    ]);
    console.log('Fatwas seeded.');

    console.log('Seeding Publications...');
    await Publication.create([
      {
        title: 'A Commentary on classical Shariah Rulings',
        description: 'A comprehensive study guide explaining classical fiqh principles applied to contemporary social issues.',
        category: 'Fiqh',
        language: 'English',
        author: 'Dr. Islamic Scholar',
        googleDriveLink: 'https://drive.google.com/drive/folders/dummy-link-commentary'
      },
      {
        title: 'Daily Masnoon Supplications & Etiquettes',
        description: 'A collection of authentic daily duas compiled directly from Sahih Bukhari and Sahih Muslim.',
        category: 'Hadith',
        language: 'English',
        author: 'Dr. Islamic Scholar',
        googleDriveLink: 'https://drive.google.com/drive/folders/dummy-link-duas'
      }
    ]);
    console.log('Publications seeded.');

    console.log('Seeding Lectures...');
    await Lecture.create([
      {
        title: 'Maintaining Faith in the Modern Era',
        description: 'A powerful lecture on addressing intellectual challenges and strengthening spiritual connection in today\'s society.',
        category: 'YouTube Videos',
        videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', // Dummy video link
        thumbnail: 'https://images.unsplash.com/photo-1447069387593-a5de0862481e?auto=format&fit=crop&q=80&w=600'
      },
      {
        title: 'Building a Strong Muslim Family Structure',
        description: 'Audio recording of the Friday sermon (Khutbah) highlighting domestic harmony and children\'s education.',
        category: 'Audio Lectures',
        videoUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', // Dummy audio link
        thumbnail: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&q=80&w=600'
      }
    ]);
    console.log('Lectures seeded.');

    console.log('Seeding Events...');
    await Event.create([
      {
        title: 'Annual Shariah & Finance Symposium',
        description: 'A full-day workshop covering the principles of halal investments, mortgages, and business contracts.',
        eventDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // In 30 days
        location: 'Islamic Community Hall, Central Hall Room A',
        posterImage: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=600'
      },
      {
        title: 'Weekly Hadith & Heart-Soothing Circle',
        description: 'Every Saturday evening following Maghrib prayer, reading and reflecting on Riyadh-us-Saliheen.',
        eventDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // In 7 days
        location: 'Main Prayer Hall, Masjid Al-Noor',
        posterImage: 'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&q=80&w=600'
      }
    ]);
    console.log('Events seeded.');

    console.log('Seeding Questions...');
    await Question.create([
      {
        fullName: 'Ahmad Khan',
        email: 'ahmad@example.com',
        phoneNumber: '+923001234567',
        category: 'Business',
        questionTitle: 'Ruling on Dropshipping in Islamic Finance',
        detailedQuestion: 'Is it permissible to run a dropshipping business where I sell products that I do not physically possess at the time of transaction?',
        status: 'answered',
        answerContent: '<p>Dropshipping is permissible under Islamic jurisprudence provided the contract is structured as a Salam transaction (forward sale) or as an agency (Wakalah) agreement. In a standard Salam contract, the seller must specify all product specifications, receive the full payment upfront, and guarantee delivery of the item. Alternatively, acting as an authorized agent (Wakeel) for the supplier is also fully compliant.</p>',
        isPublic: true,
        videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        answeredAt: new Date()
      }
    ]);
    console.log('Questions seeded.');

    console.log('Database Seeding Completed Successfully.');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
