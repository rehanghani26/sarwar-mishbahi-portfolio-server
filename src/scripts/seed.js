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
      language: 'Urdu',
      englishFont: 'Inter',
      urduFont: 'Noto Nastaliq Urdu',
      scholarInfo: {
        fullName: 'ڈاکٹر اسلامی اسکالر',
        title: 'مفتی اور پروفیسر آف اسلامک جیورسپروڈنس',
        bio: 'ڈاکٹر اسلامی اسکالر ایک معزز معلم اور قانون دان ہیں جو عالمی مسلم کمیونٹی کو مستند اسلامی علم، فتاویٰ اور مطبوعات فراہم کرنے کے لیے وقف ہیں۔',
        education: {
          madrasah: 'جامعہ الازہر، اسلامی قانون میں مہارت',
          university: 'پی ایچ ڈی اسلامک اسٹڈیز، جامعہ اسلامیہ مدینہ منورہ',
        },
        qualifications: [
          'ڈاکٹریٹ ان شریعہ (PhD)',
          'ماسٹر آف اسلامک جیورسپروڈنس',
          'اجازت نامہ علومِ حدیث'
        ],
        areasOfExpertise: [
          'فقہ (اسلامی قانون)',
          'حدیث کا تجزیہ',
          'اسلامی مالیات',
          'خاندانی مشاورت'
        ],
        teachingExperience: 'انڈرگریجویٹ اور گریجویٹ سطح پر اسلامی قانون پڑھانے کا 20 سال سے زیادہ کا تجربہ۔',
        researchInterests: [
          'فقہ میں جدید مالیاتی لین دین',
          'شریعہ میں تقابلی آئینی قانون',
          'اقلیتی مسلم فقہ'
        ],
        institutionsAssociatedWith: [
          'عالمی اسلامی ریسرچ اکیڈمی',
          'انٹرنیشنل کونسل آف اسلامک اسکالرز'
        ],
        achievements: [
          'فقہ پر 15 سے زائد کتب کے مصنف',
          'شریعہ ریسرچ میں لائف ٹائم اچیومنٹ ایوارڈ'
        ]
      },
      contactInfo: {
        address: '100 منار روڈ، نالج ڈسٹرکٹ، اسلامک سینٹر',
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
        heroName: 'ڈاکٹر اسلامی اسکالر',
        heroTitle: 'شیخ اور پروفیسر آف اسلامک اسٹڈیز',
        heroIntroduction: 'ڈاکٹر اسلامی اسکالر کے آفیشل آن لائن پلیٹ فارم پر خوش آمدید۔ مطبوعات، بیانات، فتاویٰ اور انٹرایکٹو سوال و جواب کے ذریعے مستند اسلامی علم تک رسائی حاصل کریں۔',
        heroMission: 'مستند اسلامی تعلیمات کو جدید دنیا میں کلاسیکی اسکالرشپ کے مطابق قابلِ رسائی اور قابلِ عمل بنانا۔',
      },
      seoSettings: {
        metaTitle: 'ڈاکٹر اسلامی اسکالر - مستند علم اور رہنمائی',
        metaDescription: 'علمی مضامین، تصدیق شدہ فتاویٰ تک رسائی حاصل کریں، کتب ڈاؤن لوڈ کریں، بیانات دیکھیں، سوالات پوچھیں اور اسکالر سے رابطہ کریں۔',
      }
    });
    console.log('Website settings initialized.');

    console.log('Seeding Articles...');
    await Article.create([
      {
        title: 'اصولِ فقہ کی بنیادوں کو سمجھنا',
        slug: 'understanding-foundations-islamic-jurisprudence-fiqh',
        summary: 'ایک تعارفی جائزہ کہ کس طرح بنیادی مآخذ (قرآن و سنت) سے اسلامی احکامات اخذ کیے جاتے ہیں۔',
        category: 'Fiqh',
        tags: ['فقہ', 'اسلامی قانون', 'شریعہ'],
        featuredImage: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=1000',
        fullContent: '<p>اسلامی فقہ، یا فقہ، شریعت کی انسانی تفہیم اور اطلاق ہے۔ شریعت سے مراد وہ الہی قانون ہے جو قرآن مجید اور رسول اللہ صلی اللہ علیہ وسلم کی تعلیمات میں بیان کیا گیا ہے۔ فقہ کو علماء ایک منظم طریقہ کار کے ذریعے اخذ کرتے ہیں جسے اصول الفقہ کہا جاتا ہے۔</p><p>اہل سنت کے اکثریتی مکاتب فکر کے نزدیک چار بنیادی مآخذ ہیں: 1) قرآن مجید، 2) سنت نبوی، 3) اجماع (علماء کا اتفاق رائے)، اور 4) قیاس (عقلی مشابہت)۔ ان مآخذ کے ذریعے، فقہاء نئے مسائل کا حل تلاش کرتے ہیں اور ایسے ضابطہ اخلاق مرتب کرتے ہیں جو مسلمانوں کی روزمرہ کی عبادت اور سماجی لین دین میں رہنمائی کرتے ہیں۔</p>',
        references: ['اصول الفقہ از امام الحرمین الجوینی', 'الموافقات از امام الشاطبی'],
        viewCount: 120
      },
      {
        title: 'رسول اللہ ﷺ کی میراث کی حفاظت: علمِ حدیث',
        slug: 'preserving-prophets-legacy-science-of-hadith',
        summary: 'اس بات کا جائزہ کہ کلاسیکی علماء نے نبوی روایات کی صحت کی تصدیق کے لیے کون سا سخت طریقہ کار استعمال کیا۔',
        category: 'Hadith',
        tags: ['حدیث', 'سنت', 'علمِ حدیث'],
        featuredImage: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&q=80&w=1000',
        fullContent: '<p>سنت نبوی کی حفاظت علمی تاریخ کے شاندار کارناموں میں سے ایک ہے۔ علمِ جرح و تعدیل اور مصطلح الحدیث کو رسول اللہ صلی اللہ علیہ وسلم کی طرف منسوب روایات کی صحت کا تعین کرنے کے لیے تیار کیا گیا تھا۔</p><p>علماء نے راویوں کی ثقاہت، سند کے تسلسل (اتصالِ سند)، اور پوشیدہ علل (عیوب) یا شذوذ کی عدم موجودگی کی بنیاد پر احادیث کو مختلف درجات میں تقسیم کیا ہے۔ یہ سخت جانچ پڑتال اس بات کو یقینی بناتی ہے کہ مسلمان اپنے عقائد اور اعمال میں صرف صحیح اور مستند رہنمائی پر عمل کریں۔</p>',
        references: ['مقدمہ ابن الصلاح', 'نزہۃ النظر شرح نخبت الفکر از حافظ ابن حجر عسقلانی'],
        viewCount: 95
      }
    ]);
    console.log('Articles seeded.');

    console.log('Seeding Fatwas...');
    await Fatwa.create([
      {
        title: 'رمضان کے فرض روزے کے لیے نیت کا وقت اور طریقہ',
        category: 'Fasting',
        question: 'کیا رمضان کے ہر روزے کے لیے ہر رات زبان سے نیت کرنا ضروری ہے، یا پورے مہینے کے آغاز میں ایک ہی نیت کافی ہے؟',
        detailedAnswer: '<p>احناف، شوافع اور حنابلہ کے نزدیک رمضان کے ہر روزے کے لیے الگ نیت کرنا ضروری ہے، کیونکہ ہر دن کا روزہ ایک الگ عبادت ہے۔ نیت کے لیے زبان سے الفاظ ادا کرنا شرط نہیں ہے، بلکہ سحری کے وقت اس ارادے کے ساتھ اٹھنا کہ روزہ رکھنا ہے، خود ایک معتبر نیت ہے۔</p><p>مالکیہ کا موقف یہ ہے کہ رمضان کی پہلی رات پورے مہینے کے لیے کی جانے والی ایک نیت ہی کافی ہے، بشرطیکہ سفر یا بیماری کی وجہ سے روزے منقطع نہ ہوئے ہوں۔ اگر روزے منقطع ہو جائیں تو دوبارہ شروع کرتے وقت نئی نیت کرنا ضروری ہو گا۔</p>',
        references: ['الفتاویٰ الہندیہ', 'المجموع شرح المہذب از امام النووی'],
        viewCount: 75
      },
      {
        title: 'ذاتی اثاثوں اور سرمایہ کاری کے پورٹ فولیو پر زکوٰۃ کا حساب',
        category: 'Zakat',
        question: 'ایک کاروباری پیشہ ور طویل مدتی اسٹاک سرمایہ کاری اور ریٹائرمنٹ اکاؤنٹس پر زکوٰۃ کا حساب کیسے لگائے؟',
        detailedAnswer: '<p>زکوٰۃ ان اثاثوں پر 2.5 فیصد کی شرح سے فرض ہوتی ہے جو نصاب کو پہنچ چکے ہوں اور ان پر ایک قمری سال گزر چکا ہو۔ سرمایہ کاری کے حصص (اسٹاک) کے لیے: اگر وہ قلیل مدتی تجارت کی نیت سے خریدے گئے ہیں، تو زکوٰۃ ان کی موجودہ مارکیٹ ویلیو پر ادا کی جائے گی۔ اگر وہ طویل مدتی منافع کے لیے رکھے گئے ہیں، تو کمپنی کے نقد اور قابلِ زکوٰۃ اثاثوں پر زکوٰۃ فرض ہو گی (عمارتوں اور مشینری جیسے فکسڈ اثاثوں کو چھوڑ کر)، جس کا اندازہ علماء شیئرز کی مارکیٹ ویلیو کا 25 سے 30 فیصد لگاتے ہیں۔</p><p>ریٹائرمنٹ اکاؤنٹس کے لیے: زکوٰۃ اس رقم پر فرض ہو گی جو اس وقت نکلوائی جا سکتی ہو (یعنی ٹیکس اور جرمانہ منہا کرنے کے بعد جو رقم ہاتھ میں آ سکے)، بشرطیکہ وہ فنڈز مالک کے مکمل تصرف میں ہوں۔</p>',
        references: ['فتاویٰ علی الطنطاوی', 'فقہ الزکوٰۃ از ڈاکٹر یوسف القرضاوی'],
        viewCount: 142
      }
    ]);
    console.log('Fatwas seeded.');

    console.log('Seeding Publications...');
    await Publication.create([
      {
        title: 'کلاسیکی شریعہ احکام پر ایک تبصرہ',
        description: 'ایک جامع مطالعاتی گائیڈ جو معاصر سماجی مسائل پر لاگو کلاسیکی فقہی اصولوں کی وضاحت کرتی ہے۔',
        category: 'Fiqh',
        language: 'Urdu',
        author: 'ڈاکٹر اسلامی اسکالر',
        googleDriveLink: 'https://drive.google.com/drive/folders/dummy-link-commentary'
      },
      {
        title: 'روزمرہ کی مسنون دعائیں اور آداب',
        description: 'صحیح بخاری اور صحیح مسلم سے براہِ راست جمع کی گئی مستند مسنون دعاؤں کا مجموعہ۔',
        category: 'Hadith',
        language: 'Urdu',
        author: 'ڈاکٹر اسلامی اسکالر',
        googleDriveLink: 'https://drive.google.com/drive/folders/dummy-link-duas'
      }
    ]);
    console.log('Publications seeded.');

    console.log('Seeding Lectures...');
    await Lecture.create([
      {
        title: 'جدید دور میں ایمان کی حفاظت',
        description: 'آج کے معاشرے میں فکری چیلنجز کا سامنا کرنے اور روحانی تعلق کو مضبوط بنانے پر ایک اہم اور فکر انگیز بیان۔',
        category: 'YouTube Videos',
        videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', // Dummy video link
        thumbnail: 'https://images.unsplash.com/photo-1447069387593-a5de0862481e?auto=format&fit=crop&q=80&w=600'
      },
      {
        title: 'مستحکم مسلم خاندانی نظام کی تعمیر',
        description: 'خطبہ جمعہ کی آڈیو ریکارڈنگ جس میں گھریلو ہم آہنگی اور بچوں کی تربیت پر روشنی ڈالی گئی ہے۔',
        category: 'Audio Lectures',
        videoUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', // Dummy audio link
        thumbnail: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&q=80&w=600'
      }
    ]);
    console.log('Lectures seeded.');

    console.log('Seeding Events...');
    await Event.create([
      {
        title: 'سالانہ شریعہ اینڈ فنانس سمپوزیم',
        description: 'حلال سرمایہ کاری، ہوم فنانسنگ، اور کاروباری معاہدوں کے اصولوں پر مشتمل ایک روزہ ورکشاپ۔',
        eventDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // In 30 days
        location: 'اسلامک کمیونٹی ہال، سینٹرل ہال روم اے',
        posterImage: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=600'
      },
      {
        title: 'ہفتہ وار درسِ حدیث اور تزکیہ نفس کی مجلس',
        description: 'ہر ہفتے بعد نمازِ مغرب ریاض الصالحین کا درس اور علمی و فکری گفتگو۔',
        eventDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // In 7 days
        location: 'مین ہال، مسجد النور',
        posterImage: 'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&q=80&w=600'
      }
    ]);
    console.log('Events seeded.');

    console.log('Seeding Questions...');
    await Question.create([
      {
        fullName: 'احمد خان',
        email: 'ahmad@example.com',
        phoneNumber: '+923001234567',
        category: 'Business',
        questionTitle: 'اسلامی مالیات میں ڈراپ شپنگ کا حکم',
        detailedQuestion: 'کیا ایسے ڈراپ شپنگ کاروبار کو چلانا جائز ہے جہاں میں ان مصنوعات کو فروخت کرتا ہوں جو سودے کے وقت میرے قبضے میں نہیں ہوتیں؟',
        status: 'answered',
        answerContent: '<p>اسلامی فقہ کے تحت ڈراپ شپنگ جائز ہے بشرطیکہ اس کی ساخت بیعِ سلم (پیشگی فروخت) یا وکالت کے معاہدے کے مطابق ہو۔ بیعِ سلم کے باقاعدہ معاہدے میں، بیچنے والے کے لیے ضروری ہے کہ وہ مصنوعات کی تمام تفصیلات واضح کرے، مکمل ادائیگی پیشگی وصول کرے، اور مصنوعات کی فراہمی کی ضمانت دے۔ متبادل کے طور پر، سپلائر کے لیے بطور مجاز وکیل (ایجنٹ) کام کرنا بھی مکمل طور پر شریعت کے مطابق ہے۔</p>',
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
