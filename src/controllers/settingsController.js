import WebsiteSettings from '../models/WebsiteSettings.js';
import Article from '../models/Article.js';
import Fatwa from '../models/Fatwa.js';
import Question from '../models/Question.js';
import Publication from '../models/Publication.js';
import Lecture from '../models/Lecture.js';
import Contact from '../models/Contact.js';

// @desc    Get website settings (creates default if none exists)
// @route   GET /api/settings
// @access  Public
export const getSettings = async (req, res) => {
  try {
    let settings = await WebsiteSettings.findOne({});

    if (!settings) {
      settings = new WebsiteSettings({
        language: 'English',
        englishFont: 'Inter',
        urduFont: 'Noto Nastaliq Urdu',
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
      await settings.save();
    }

    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update website settings
// @route   PUT /api/settings
// @access  Private (Admin)
export const updateSettings = async (req, res) => {
  try {
    let settings = await WebsiteSettings.findOne({});

    if (!settings) {
      settings = new WebsiteSettings();
    }

    if (req.body.scholarInfo) settings.scholarInfo = { ...settings.scholarInfo, ...req.body.scholarInfo };
    if (req.body.contactInfo) settings.contactInfo = { ...settings.contactInfo, ...req.body.contactInfo };
    if (req.body.socialLinks) settings.socialLinks = { ...settings.socialLinks, ...req.body.socialLinks };
    if (req.body.homepageSettings) settings.homepageSettings = { ...settings.homepageSettings, ...req.body.homepageSettings };
    if (req.body.seoSettings) settings.seoSettings = { ...settings.seoSettings, ...req.body.seoSettings };
    if (req.body.language) settings.language = req.body.language;
    if (req.body.englishFont) settings.englishFont = req.body.englishFont;
    if (req.body.urduFont) settings.urduFont = req.body.urduFont;

    const updatedSettings = await settings.save();
    res.json(updatedSettings);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get dashboard metrics / stats
// @route   GET /api/settings/stats
// @access  Private (Admin)
export const getStats = async (req, res) => {
  try {
    const totalArticles = await Article.countDocuments({});
    const totalFatwas = await Fatwa.countDocuments({});
    const totalPublications = await Publication.countDocuments({});
    const totalLectures = await Lecture.countDocuments({});
    const totalQuestions = await Question.countDocuments({});
    const pendingQuestions = await Question.countDocuments({ status: 'pending' });
    const totalMessages = await Contact.countDocuments({});

    // Retrieve cumulative view count from articles, fatwas and answered questions
    const articleViews = await Article.aggregate([{ $group: { _id: null, total: { $sum: '$viewCount' } } }]);
    const fatwaViews = await Fatwa.aggregate([{ $group: { _id: null, total: { $sum: '$viewCount' } } }]);
    const questionViews = await Question.aggregate([{ $group: { _id: null, total: { $sum: '$viewCount' } } }]);

    const totalViews = 
      (articleViews[0]?.total || 0) + 
      (fatwaViews[0]?.total || 0) + 
      (questionViews[0]?.total || 0);

    // Mock website visitors based on total view metrics (plus standard base multiplier)
    const baseVisitors = 1240; 
    const estimatedVisitors = baseVisitors + totalViews * 2;

    res.json({
      totalArticles,
      totalFatwas,
      totalPublications,
      totalLectures,
      totalQuestions,
      pendingQuestions,
      totalMessages,
      estimatedVisitors
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
