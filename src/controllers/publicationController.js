import Publication from '../models/Publication.js';
import { generateSlug } from '../middleware/generateSlug.js';
import Book from '../models/Publication.js';
import { buildQuery } from '../utils/buildQuery.js';
import { paginate } from '../utils/pagination.js';
import cloudinary from '../config/cloudinary.js';
// @desc    Get all publications with search and filters
// @route   GET /api/publications
// @access  Public
export const getBooks = async (req, res) => {
  try {
    const pageSize = parseInt(req.query.limit) || 6;
    const page = parseInt(req.query.page) || 1;

    const { category = '', search = '' } = req.query;

    const query = buildQuery({
      category,
      search,
    });

    const response = await paginate({
      model: Book,
      page,
      pageSize,
      query,
      sort: { publishDate: -1 },
    });

    res.json({
      books: response.data,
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


export const getBookBySlug = async (req, res) => {
  try {
    const book = await Book.findOne({
      slug: req.params.slug,
    });

    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found",
      });
    }

    // Increment view count
    book.viewCount += 1;
    await book.save();

    return res.status(200).json({
      success: true,
      book,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// @desc    Create new publication
// @route   POST /api/publications
// @access  Private (Admin)

export const createBook = async (req, res) => {
  try {
    const {
      title,
      summary,
      category,
      author,
      blanguage,
      pageCount,
      tags,
      references,
      publishDate,
    } = req.body;

    // Required fields
    if (!title || !summary || !category) {
      return res.status(400).json({
        success: false,
        message: "Title, summary and category are required",
      });
    }

    const coverImage = {
      url: req.files?.coverImage?.[0]?.path,
      public_id: req.files?.coverImage?.[0]?.filename,
    };

    const pdf = {
      url: req.files?.pdf?.[0]?.path,
      public_id: req.files?.pdf?.[0]?.filename,
    };

    let baseSlug = generateSlug(title);

    if (!baseSlug) {
      baseSlug = "book-" + Date.now();
    }

    let slug = baseSlug;
    let exists = await Book.findOne({ slug });

    let count = 1;

    while (exists) {
      slug = `${baseSlug}-${count}`;
      exists = await Book.findOne({ slug });
      count++;
    }

    const book = new Book({
      title,
      slug,
      summary,
      category,

      author: author || "مفتی فیضان سرور مصباحی",
      blanguage: blanguage || "ur",
      pageCount,

      tags: tags
        ? tags.split(",").map(tag => tag.trim())
        : [],

      references: references
        ? references.split(",").map(ref => ref.trim())
        : [],

      coverImage,
      pdf,

      publishDate: publishDate || Date.now(),
    });

    const createdBook = await book.save();

    return res.status(201).json({
      success: true,
      createdBook,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update publication
// @route   PUT /api/publications/:id
// @access  Private (Admin)
export const updateBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found",
      });
    }

    const {
      title,
      summary,
      category,
      author,
      blanguage,
      pageCount,
      tags,
      references,
      publishDate,
      isPublished,
    } = req.body;

    const oldTitle = book.title;

    // Update basic fields
    if (title) book.title = title;
    if (summary) book.summary = summary;
    if (category) book.category = category;
    if (author) book.author = author;
    if (blanguage) book.blanguage = blanguage;
    if (pageCount) book.pageCount = pageCount;
    if (publishDate) book.publishDate = publishDate;

    if (typeof isPublished !== "undefined") {
      book.isPublished = isPublished;
    }

    // Update tags
    if (tags) {
      book.tags = tags
        .split(",")
        .map(tag => tag.trim())
        .filter(Boolean);
    }

    // Update references
    if (references) {
      book.references = references
        .split(",")
        .map(ref => ref.trim())
        .filter(Boolean);
    }

    // Update slug if title changed
    if (title && title !== oldTitle) {
      let baseSlug = generateSlug(title);
      let slug = baseSlug;

      let exists = await Book.findOne({
        slug,
        _id: { $ne: book._id },
      });

      let count = 1;

      while (exists) {
        slug = `${baseSlug}-${count}`;

        exists = await Book.findOne({
          slug,
          _id: { $ne: book._id },
        });

        count++;
      }

      book.slug = slug;
    }

    // Update Cover Image
    if (req.files?.coverImage?.[0]) {

      if (book.coverImage?.public_id) {
        await cloudinary.uploader.destroy(
          book.coverImage.public_id
        );
      }

      book.coverImage = {
        url: req.files.coverImage[0].path,
        public_id: req.files.coverImage[0].filename,
      };
    }

    // Update PDF
    if (req.files?.pdf?.[0]) {

      if (book.pdf?.public_id) {
        await cloudinary.uploader.destroy(
          book.pdf.public_id,
          { resource_type: "raw" }
        );
      }

      book.pdf = {
        url: req.files.pdf[0].path,
        public_id: req.files.pdf[0].filename,
      };
    }

    const updatedBook = await book.save();

    return res.status(200).json({
      success: true,
      message: "Book updated successfully",
      book: updatedBook,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Delete publication
// @route   DELETE /api/publications/:id
// @access  Private (Admin)

export const deleteBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found",
      });
    }

    // Delete cover image
    if (book.coverImage?.public_id) {
      await cloudinary.uploader.destroy(
        book.coverImage.public_id
      );
    }

    // Delete PDF
    if (book.pdf?.public_id) {
      await cloudinary.uploader.destroy(
        book.pdf.public_id,
        { resource_type: "raw" }
      );
    }

    await book.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Book removed successfully",
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};