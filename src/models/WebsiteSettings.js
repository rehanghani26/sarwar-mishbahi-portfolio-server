import mongoose from 'mongoose';

const websiteSettingsSchema = new mongoose.Schema({
  language: { type: String, default: 'English', enum: ['English', 'Urdu'] },
  englishFont: { type: String, default: 'Inter' },
  urduFont: { type: String, default: 'Noto Nastaliq Urdu' },
  scholarInfo: {
    fullName: { type: String, default: 'Dr. Islamic Scholar' },
    title: { type: String, default: 'Mufti & Professor of Islamic Law' },
    bio: { type: String, default: 'Dedicated to sharing authentic Islamic teachings...' },
    education: {
      madrasah: { type: String, default: '' },
      university: { type: String, default: '' },
    },
    qualifications: [{ type: String }],
    areasOfExpertise: [{ type: String }],
    teachingExperience: { type: String, default: '' },
    researchInterests: [{ type: String }],
    institutionsAssociatedWith: [{ type: String }],
    achievements: [{ type: String }],
  },
  contactInfo: {
    address: { type: String, default: '123 Islamic Center Ave' },
    phone: { type: String, default: '+1 (555) 123-4567' },
    whatsapp: { type: String, default: '+1 (555) 987-6543' },
    email: { type: String, default: 'scholar@example.com' },
  },
  socialLinks: {
    facebook: { type: String, default: '' },
    youtube: { type: String, default: '' },
    twitter: { type: String, default: '' },
    instagram: { type: String, default: '' },
  },
  homepageSettings: {
    heroName: { type: String, default: 'Dr. Islamic Scholar' },
    heroTitle: { type: String, default: 'Sheikh & Educator' },
    heroIntroduction: { type: String, default: 'Welcome to the official online platform...' },
    heroMission: { type: String, default: 'Spreading authentic Islamic knowledge worldwide...' },
  },
  seoSettings: {
    metaTitle: { type: String, default: 'Official Website of Dr. Islamic Scholar' },
    metaDescription: { type: String, default: 'Explore authentic articles, rulings, fatwas, publications, and videos from the scholar.' },
  }
}, {
  timestamps: true
});

const WebsiteSettings = mongoose.model('WebsiteSettings', websiteSettingsSchema);
export default WebsiteSettings;
