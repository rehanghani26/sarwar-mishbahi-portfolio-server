import Article from '../models/Article.js';
import { buildQuery } from '../utils/buildQuery.js';
import { paginate } from '../utils/pagination.js';
import cloudinary from '../config/cloudinary.js';
// Helper to generate slug
const generateSlug = (title) => {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // remove non-alphanumeric except spaces and dashes
    .replace(/[\s_-]+/g, '-') // replace spaces with a single dash
    .replace(/^-+|-+$/g, ''); // remove leading/trailing dashes
};

// Get all articles with search, category filtering & pagination
// GET /api/articles
// Public
export const getArticles = async (req, res) => {
  try {
    const pageSize = parseInt(req.query.limit) || 6;
    const page = parseInt(req.query.page) || 1;
  

    const { category = '', search = '' } = req.query;
    const query = buildQuery({category,search})


    const response= await paginate({model:Article,page,pageSize,query,sort:{publishDate: -1 }})

    res.json({
    articles: response.data,
    page: response.page,
    pages: response.pages,
    total: response.total
});
   
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


//   Create new article
//   POST /api/articles
//   Private (Admin)
export const createArticle = async (req, res) => {

try {
 const { title, summary, category, tags, references, publishDate} = req.body;

     // Required fields
    if (!title || !summary || !category) {
      return res.status(400).json({
        success: false,
        message: 'Title, summary and category are required',
      });
    }

const featuredImage = {
  url: req.files?.thumbnail?.[0]?.path,
  public_id: req.files?.thumbnail?.[0]?.filename,
};

const pdf = {
  url: req.files?.pdf?.[0]?.path,
  public_id: req.files?.pdf?.[0]?.filename,
};


    let baseSlug = generateSlug(title);
    if (!baseSlug) baseSlug = 'article-' + Date.now();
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
      summary,
      slug,
      category,
      tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
      references: references ? references.split(',').map(ref => ref.trim()): [],
      featuredImage,
      pdf,
      publishDate: publishDate || Date.now(),



    })

    const createdArticle = await article.save();
       return res.status(201).json({
      success: true,
      createdArticle,
    });
    
  
} catch (error) {
  res.status(500).json({
    success: false,
    message: error.message,
  });
}

};




// Get article by slug
// GET /api/articles/slug/:slug
// Public
export const getArticleBySlug = async (req, res) => {
  try {
    const article = await Article.findOneAndUpdate(
      { slug: req.params.slug },
      { $inc: { viewCount: 1 } },
      { new: true }
    );

    if (!article) {
      return res.status(404).json({
        message: "Article not found",
      });
    }

  //  3 related article 
    const related = await Article.find({
      category: article.category,
      _id: { $ne: article._id },
    })
      .limit(3)
      .select("title slug featuredImage category publishDate");

    res.status(200).json({
      article,
      related,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};


// @ Update article
// PUT /api/articles/:id
// Private (Admin)
export const updateArticle = async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);

    if (!article) {
      return res.status(404).json({
        success: false,
        message: "Article not found",
      });
    }

    const {
      title,
      summary,
      category,
      tags,
      references,
      publishDate,
    } = req.body;

    const oldTitle = article.title;

    // Update basic fields
    if (title) article.title = title;
    if (summary) article.summary = summary;
    if (category) article.category = category;
    if (publishDate) article.publishDate = publishDate;

    // Update tags
    if (tags) {
      article.tags = tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean);
    }

    // Update references
    if (references) {
      article.references = references
        .split(",")
        .map((ref) => ref.trim())
        .filter(Boolean);
    }

    // Update slug if title changed
    if (title && title !== oldTitle) {
      let baseSlug = generateSlug(title);
      let slug = baseSlug;

      let exists = await Article.findOne({
        slug,
        _id: { $ne: article._id },
      });

      let count = 1;

      while (exists) {
        slug = `${baseSlug}-${count}`;

        exists = await Article.findOne({
          slug,
          _id: { $ne: article._id },
        });

        count++;
      }

      article.slug = slug;
    }

    // Update Thumbnail
    if (req.files?.thumbnail?.[0]) {
      // Delete old image
      if (article.featuredImage?.public_id) {
        await cloudinary.uploader.destroy(
          article.featuredImage.public_id
        );
      }

      // Save new image
      article.featuredImage = {
        url: req.files.thumbnail[0].path,
        public_id: req.files.thumbnail[0].filename,
      };
    }

    // Update PDF
    if (req.files?.pdf?.[0]) {
      // Delete old PDF
      if (article.pdf?.public_id) {
        await cloudinary.uploader.destroy(
          article.pdf.public_id,
          { resource_type: "raw" }
        );
      }

      // Save new PDF
      article.pdf = {
        url: req.files.pdf[0].path,
        public_id: req.files.pdf[0].filename,
      };
    }

    const updatedArticle = await article.save();

    return res.status(200).json({
      success: true,
      message: "Article updated successfully",
      article: updatedArticle,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};




//  Delete article
//  DELETE /api/articles/:id
//  Private (Admin)


export const deleteArticle = async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);

    if (!article) {
      return res.status(404).json({
        success: false,
        message: "Article not found",
      });
    }

    // Delete thumbnail
    if (article.featuredImage?.public_id) {
      await cloudinary.uploader.destroy(
        article.featuredImage.public_id
      );
    }

    // Delete PDF
    if (article.pdfUrl?.public_id) {
      await cloudinary.uploader.destroy(
        article.pdfUrl.public_id,
        { resource_type: "raw" }
      );
    }

    await article.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Article removed successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};