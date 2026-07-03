import WebsiteSettings from '../models/WebsiteSettings.js';
import Article from '../models/Article.js';
import Fatwa from '../models/Fatwa.js';
import Question from '../models/Question.js';
import Publication from '../models/Publication.js';
import Lecture from '../models/Lecture.js';
import Contact from '../models/Contact.js';
import User from '../models/User.js';

// @desc    Get website settings
// @route   GET /api/settings
// @access  Public
export const getSettings = async (req, res) => {
  try {
    let settings = await WebsiteSettings.findOne({});

    if (!settings) {
      settings = await WebsiteSettings.create({});
    }

    res.json(settings);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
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

    if (req.body.scholarInfo) {
      settings.scholarInfo = {
        ...settings.scholarInfo,
        ...req.body.scholarInfo,
      };
    }

    if (req.body.contactInfo) {
      settings.contactInfo = {
        ...settings.contactInfo,
        ...req.body.contactInfo,
      };
    }

    if (req.body.socialLinks) {
      settings.socialLinks = {
        ...settings.socialLinks,
        ...req.body.socialLinks,
      };
    }

    if (req.body.homepageSettings) {
      settings.homepageSettings = {
        ...settings.homepageSettings,
        ...req.body.homepageSettings,
      };
    }

    if (req.body.seoSettings) {
      settings.seoSettings = {
        ...settings.seoSettings,
        ...req.body.seoSettings,
      };
    }

    if (req.body.language !== undefined) {
      settings.language = req.body.language;
    }

    if (req.body.englishFont !== undefined) {
      settings.englishFont = req.body.englishFont;
    }

    if (req.body.urduFont !== undefined) {
      settings.urduFont = req.body.urduFont;
    }

    const updatedSettings = await settings.save();

    res.json(updatedSettings);
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
};

// @desc    Get dashboard stats
// @route   GET /api/settings/stats
// @access  Private (Admin)
export const getStats = async (req, res) => {
  try {
    const [
      totalArticles,
      totalFatwas,
      totalPublications,
      totalLectures,
      totalQuestions,
      pendingQuestions,
      totalMessages,
      totalUsers,
    ] = await Promise.all([
      Article.countDocuments(),
      Fatwa.countDocuments(),
      Publication.countDocuments(),
      Lecture.countDocuments(),
      Question.countDocuments(),
      Question.countDocuments({ status: 'pending' }),
      Contact.countDocuments(),
      User.countDocuments(),
    ]);

    const [articleViews, fatwaViews, questionViews] = await Promise.all([
      Article.aggregate([
        {
          $group: {
            _id: null,
            total: { $sum: '$viewCount' },
          },
        },
      ]),
      Fatwa.aggregate([
        {
          $group: {
            _id: null,
            total: { $sum: '$viewCount' },
          },
        },
      ]),
      Question.aggregate([
        {
          $group: {
            _id: null,
            total: { $sum: '$viewCount' },
          },
        },
      ]),
    ]);

    const totalViews =
      (articleViews[0]?.total || 0) +
      (fatwaViews[0]?.total || 0) +
      (questionViews[0]?.total || 0);

    res.json({
      totalArticles,
      totalFatwas,
      totalPublications,
      totalLectures,
      totalQuestions,
      pendingQuestions,
      totalMessages,
      totalViews,
      totalUsers,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};