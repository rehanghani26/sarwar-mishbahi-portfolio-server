import mongoose from 'mongoose';

const bookSchema = new mongoose.Schema(
  {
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

    author: {
      type: String,
      required: true,
      trim: true,
      default: 'مفتی صاحب',
    },

  blanguage: {
  type: String,
  enum: ['ur', 'ar', 'en'],
  default: 'ur',
},
    pageCount: {
      type: Number,
      min: 1,
    },

    tags: [
      {
        type: String,
        trim: true,
      },
    ],

    coverImage: {
      url: {
        type: String,
        required: true,
      },
      public_id: {
        type: String,
        required: true,
      },
    },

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

    references: [
      {
        type: String,
        trim: true,
      },
    ],

    publishDate: {
      type: Date,
      default: Date.now,
    },

    viewCount: {
      type: Number,
      default: 0,
    },

    downloadCount: {
      type: Number,
      default: 0,
    },

    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

bookSchema.index({
  title: 'text',
  summary: 'text',
  author: 'text',
  tags: 'text',
});

bookSchema.index({
  viewCount: -1,
});

bookSchema.index({
  downloadCount: -1,
});

const Book = mongoose.model('Book', bookSchema);

export default Book;