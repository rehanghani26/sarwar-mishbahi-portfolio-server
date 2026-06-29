import mongoose from 'mongoose';

const articleSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },

  slug: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },

  summary: {
    type: String,
    required: true,
    trim: true,
  },

 category: {
  type: String,
  required: true,
  // enum: [
  //   'تفسیرِ قرآن',
  //   'علومِ حدیث',
  //   'فقہ و فتاویٰ',
  //   'عقائد',
  //   'سیرتِ نبوی ﷺ',
  //   'اسلامی تاریخ',
  //   'خاندانی و معاشرتی مسائل',
  //   'تعلیم و تربیت',
  //   'دعوت و اصلاح',
  //   'متفرق اسلامی مضامین',
  // ],
},

  tags: [{
    type: String,
    trim: true,
  }],

  // Cloudinary Image URL
   // Cloudinary Image URL
 featuredImage: {
  url: {
    type: String,
    required: true,
  },
  public_id: {
    type: String,
    required: true,
  },
},
// Cloudinary Pdf URL

pdf: {
  url: {
    type: String,
    required: true,
  },
  public_id: {
    type: String,
    required: true,
  },
},

  references: [{
    type: String,
    trim: true,
  }],

  publishDate: {
    type: Date,
    default: Date.now,
  },

  viewCount: {
    type: Number,
    default: 0,
  },

}, {
  timestamps: true,
});

const Article = mongoose.model('Article', articleSchema);

export default Article;