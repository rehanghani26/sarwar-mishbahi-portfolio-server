import Article from '../models/Article.js';

// Helper to generate slug
const generateSlug = (title) => {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // remove non-alphanumeric except spaces and dashes
    .replace(/[\s_-]+/g, '-') // replace spaces with a single dash
    .replace(/^-+|-+$/g, ''); // remove leading/trailing dashes
};

// @desc    Get all articles with search, category filtering & pagination
// @route   GET /api/articles
// @access  Public
export const getArticles = async (req, res) => {
  try {
    const pageSize = parseInt(req.query.limit) || 6;
    const page = parseInt(req.query.page) || 1;
    const category = req.query.category || '';
    const search = req.query.search || '';

    const query = {};

    if (category) {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { summary: { $regex: search, $options: 'i' } },
        { fullContent: { $regex: search, $options: 'i' } }
      ];
    }

    const count = await Article.countDocuments(query);
    const articles = await Article.find(query)
      .sort({ publishDate: -1 })
      .limit(pageSize)
      .skip(pageSize * (page - 1));

    res.json({
      articles,
      page,
      pages: Math.ceil(count / pageSize),
      total: count
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get article by slug
// @route   GET /api/articles/slug/:slug
// @access  Public
export const getArticleBySlug = async (req, res) => {
  try {
    const article = await Article.findOne({ slug: req.params.slug });

    if (article) {
      // Increment view count
      article.viewCount += 1;
      await article.save();

      // Find related articles (same category, excluding this one)
      const related = await Article.find({
        category: article.category,
        _id: { $ne: article._id }
      })
        .limit(3)
        .select('title slug featuredImage category publishDate');

      res.json({ article, related });
    } else {
      res.status(404).json({ message: 'Article not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new article
// @route   POST /api/articles
// @access  Private (Admin)
export const createArticle = async (req, res) => {
  const { title, summary, category, tags, featuredImage, fullContent, references, publishDate } = req.body;

  try {
    let baseSlug = generateSlug(title);
    if (!baseSlug) baseSlug = 'article-' + Date.now();
    
    // Ensure slug is unique
    let slug = baseSlug;
    let exists = await Article.findOne({ slug });
    let count = 1;
    while (exists) {
      slug = `${baseSlug}-${count}`;
      exists = await Article.findOne({ slug });
      count++;
    }

    const article = new Article({
      title,
      slug,
      summary,
      category,
      tags: tags || [],
      featuredImage: featuredImage || '',
      fullContent,
      references: references || [],
      publishDate: publishDate || Date.now()
    });

    const createdArticle = await article.save();
    res.status(201).json(createdArticle);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update article
// @route   PUT /api/articles/:id
// @access  Private (Admin)
export const updateArticle = async (req, res) => {
  const { title, summary, category, tags, featuredImage, fullContent, references, publishDate } = req.body;

  try {
    const article = await Article.findById(req.params.id);

    if (article) {
      // If title is changing, generate a new unique slug
      if (title && title !== article.title) {
        let baseSlug = generateSlug(title);
        if (!baseSlug) baseSlug = 'article-' + Date.now();
        let slug = baseSlug;
        let exists = await Article.findOne({ slug, _id: { $ne: article._id } });
        let count = 1;
        while (exists) {
          slug = `${baseSlug}-${count}`;
          exists = await Article.findOne({ slug, _id: { $ne: article._id } });
          count++;
        }
        article.slug = slug;
        article.title = title;
      }

      article.summary = summary !== undefined ? summary : article.summary;
      article.category = category !== undefined ? category : article.category;
      article.tags = tags !== undefined ? tags : article.tags;
      article.featuredImage = featuredImage !== undefined ? featuredImage : article.featuredImage;
      article.fullContent = fullContent !== undefined ? fullContent : article.fullContent;
      article.references = references !== undefined ? references : article.references;
      article.publishDate = publishDate !== undefined ? publishDate : article.publishDate;

      const updatedArticle = await article.save();
      res.json(updatedArticle);
    } else {
      res.status(404).json({ message: 'Article not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete article
// @route   DELETE /api/articles/:id
// @access  Private (Admin)
export const deleteArticle = async (req, res) => {
  try {
    const result = await Article.deleteOne({ _id: req.params.id });

    if (result.deletedCount > 0) {
      res.json({ message: 'Article removed' });
    } else {
      res.status(404).json({ message: 'Article not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
