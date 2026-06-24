import Fatwa from '../models/Fatwa.js';
import { generateSlug } from '../middleware/generateSlug.js';
import { buildQuery } from '../utils/buildQuery.js';
import { paginate } from '../utils/pagination.js';
import cloudinary from '../config/cloudinary.js';
// @desc    Get all fatwas with search and category filter
// @route   GET /api/fatwas
// @access  Public
export const getFatwas = async (req, res) => {
  try {
    const pageSize = parseInt(req.query.limit) || 6;
    const page = parseInt(req.query.page) || 1;

    const { category = '', search = '' } = req.query;

    const query = buildQuery({
      category,
      search,
    });

    const response = await paginate({
      model: Fatwa,
      page,
      pageSize,
      query,
      sort: { publishDate: -1 },
    });

    res.json({
      fatwas: response.data,
      page: response.page,
      pages: response.pages,
      total: response.total,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};


//  Create new fatwa
//  POST /api/fatwas
//  Private (Admin)
export const createFatwa = async (req, res) => {
  try {
    const {
      title,
      category,
      question,
      summary,
      tags,
      references,
      publishDate,
    } = req.body;

    // Required fields
    if (!title || !category || !question || !summary) {
      return res.status(400).json({
        success: false,
        message: "Title, category, question and summary are required",
      });
    }

    const pdf = {
      url: req.files?.pdf?.[0]?.path,
      public_id: req.files?.pdf?.[0]?.filename,
    };

    let baseSlug = generateSlug(title);

    if (!baseSlug) {
      baseSlug = "fatwa-" + Date.now();
    }

    let slug = baseSlug;
    let exists = await Fatwa.findOne({ slug });
    let count = 1;

    while (exists) {
      slug = `${baseSlug}-${count}`;
      exists = await Fatwa.findOne({ slug });
      count++;
    }

    const fatwa = new Fatwa({
      title,
      slug,
      category,
      question,
      summary,
      pdf,
      tags: tags
        ? tags.split(",").map(tag => tag.trim())
        : [],
      references: references
        ? references.split(",").map(ref => ref.trim())
        : [],
      publishDate: publishDate || Date.now(),
    });

    const createdFatwa = await fatwa.save();

    return res.status(201).json({
      success: true,
      createdFatwa,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};




// Get fatwa by slug
// GET /api/fatwas/:slug
//  Public
export const getFatwaBySlug = async (req, res) => {
  try {
    const fatwa = await Fatwa.findOne({
      slug: req.params.slug,
    });

    if (!fatwa) {
      return res.status(404).json({
        success: false,
        message: "Fatwa not found",
      });
    }

    // Increment view count
    fatwa.viewCount += 1;
    await fatwa.save();

    // Related fatwas
    const related = await Fatwa.find({
      category: fatwa.category,
      _id: { $ne: fatwa._id },
    })
      .limit(3)
      .select(
        "title slug question summary category publishDate viewCount"
      );

    return res.status(200).json({
      success: true,
      fatwa,
      related,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// Update fatwa
// PUT /api/fatwas/:id
// Private (Admin)
export const updateFatwa = async (req, res) => {
  try {
    const fatwa = await Fatwa.findById(req.params.id);

    if (!fatwa) {
      return res.status(404).json({
        success: false,
        message: "Fatwa not found",
      });
    }

    const {
      title,
      category,
      question,
      summary,
      tags,
      references,
      publishDate,
    } = req.body;

    const oldTitle = fatwa.title;

    // Update basic fields
    if (title) fatwa.title = title;
    if (category) fatwa.category = category;
    if (question) fatwa.question = question;
    if (summary) fatwa.summary = summary;
    if (publishDate) fatwa.publishDate = publishDate;

    // Update tags
    if (tags) {
      fatwa.tags = tags
        .split(",")
        .map(tag => tag.trim())
        .filter(Boolean);
    }

    // Update references
    if (references) {
      fatwa.references = references
        .split(",")
        .map(ref => ref.trim())
        .filter(Boolean);
    }

    // Update slug if title changed
    if (title && title !== oldTitle) {
      let baseSlug = generateSlug(title);
      let slug = baseSlug;

      let exists = await Fatwa.findOne({
        slug,
        _id: { $ne: fatwa._id },
      });

      let count = 1;

      while (exists) {
        slug = `${baseSlug}-${count}`;

        exists = await Fatwa.findOne({
          slug,
          _id: { $ne: fatwa._id },
        });

        count++;
      }

      fatwa.slug = slug;
    }

    // Update PDF
    if (req.files?.pdf?.[0]) {

      // Delete old PDF
      if (fatwa.pdf?.public_id) {
        await cloudinary.uploader.destroy(
          fatwa.pdf.public_id,
          { resource_type: "raw" }
        );
      }

      // Save new PDF
      fatwa.pdf = {
        url: req.files.pdf[0].path,
        public_id: req.files.pdf[0].filename,
      };
    }

    const updatedFatwa = await fatwa.save();

    return res.status(200).json({
      success: true,
      message: "Fatwa updated successfully",
      fatwa: updatedFatwa,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// Delete fatwa
// DELETE /api/fatwas/:id
// Private (Admin)
export const deleteFatwa = async (req, res) => {
  try {
    const fatwa = await Fatwa.findById(req.params.id);

    if (!fatwa) {
      return res.status(404).json({
        success: false,
        message: "Fatwa not found",
      });
    }

    // Delete PDF from Cloudinary
    if (fatwa.pdf?.public_id) {
      await cloudinary.uploader.destroy(
        fatwa.pdf.public_id,
        { resource_type: "raw" }
      );
    }

    await fatwa.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Fatwa removed successfully",
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
