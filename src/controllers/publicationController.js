import Publication from '../models/Publication.js';
import { generateSlug } from '../middleware/generateSlug.js';

// @desc    Get all publications with search and filters
// @route   GET /api/publications
// @access  Public
export const getPublications = async (req, res) => {
  try {
    const category = req.query.category || '';
    const search = req.query.search || '';

    const query = {};

    if (category) {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } }
      ];
    }

    const publications = await Publication.find(query).sort({ publicationDate: -1 });
    res.json(publications);
  } catch (error) {
    res.status(500).json({ message: error.message });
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
      language,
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
      language: language || "اردو",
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
export const updatePublication = async (req, res) => {
  const { title, description, category, language, author, publicationDate, googleDriveLink } = req.body;

  try {
    const publication = await Publication.findById(req.params.id);

    if (publication) {
      publication.title = title !== undefined ? title : publication.title;
      publication.description = description !== undefined ? description : publication.description;
      publication.category = category !== undefined ? category : publication.category;
      publication.language = language !== undefined ? language : publication.language;
      publication.author = author !== undefined ? author : publication.author;
      publication.publicationDate = publicationDate !== undefined ? publicationDate : publication.publicationDate;
      publication.googleDriveLink = googleDriveLink !== undefined ? googleDriveLink : publication.googleDriveLink;

      const updatedPublication = await publication.save();
      res.json(updatedPublication);
    } else {
      res.status(404).json({ message: 'Publication not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete publication
// @route   DELETE /api/publications/:id
// @access  Private (Admin)
export const deletePublication = async (req, res) => {
  try {
    const result = await Publication.deleteOne({ _id: req.params.id });

    if (result.deletedCount > 0) {
      res.json({ message: 'Publication removed' });
    } else {
      res.status(404).json({ message: 'Publication not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
