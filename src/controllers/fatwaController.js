import Fatwa from '../models/Fatwa.js';

// @desc    Get all fatwas with search and category filter
// @route   GET /api/fatwas
// @access  Public
export const getFatwas = async (req, res) => {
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
        { question: { $regex: search, $options: 'i' } },
        { detailedAnswer: { $regex: search, $options: 'i' } }
      ];
    }

    const count = await Fatwa.countDocuments(query);
    const fatwas = await Fatwa.find(query)
      .sort({ publishDate: -1 })
      .limit(pageSize)
      .skip(pageSize * (page - 1));

    res.json({
      fatwas,
      page,
      pages: Math.ceil(count / pageSize),
      total: count
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get fatwa by ID
// @route   GET /api/fatwas/:id
// @access  Public
export const getFatwaById = async (req, res) => {
  try {
    const fatwa = await Fatwa.findById(req.params.id);

    if (fatwa) {
      // Increment view count
      fatwa.viewCount += 1;
      await fatwa.save();

      // Find related fatwas (same category, excluding this one)
      const related = await Fatwa.find({
        category: fatwa.category,
        _id: { $ne: fatwa._id }
      })
        .limit(3)
        .select('title category publishDate');

      res.json({ fatwa, related });
    } else {
      res.status(404).json({ message: 'Fatwa not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new fatwa
// @route   POST /api/fatwas
// @access  Private (Admin)
export const createFatwa = async (req, res) => {
  const { title, category, question, detailedAnswer, references, publishDate } = req.body;

  try {
    const fatwa = new Fatwa({
      title,
      category,
      question,
      detailedAnswer,
      references: references || [],
      publishDate: publishDate || Date.now()
    });

    const createdFatwa = await fatwa.save();
    res.status(201).json(createdFatwa);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update fatwa
// @route   PUT /api/fatwas/:id
// @access  Private (Admin)
export const updateFatwa = async (req, res) => {
  const { title, category, question, detailedAnswer, references, publishDate } = req.body;

  try {
    const fatwa = await Fatwa.findById(req.params.id);

    if (fatwa) {
      fatwa.title = title !== undefined ? title : fatwa.title;
      fatwa.category = category !== undefined ? category : fatwa.category;
      fatwa.question = question !== undefined ? question : fatwa.question;
      fatwa.detailedAnswer = detailedAnswer !== undefined ? detailedAnswer : fatwa.detailedAnswer;
      fatwa.references = references !== undefined ? references : fatwa.references;
      fatwa.publishDate = publishDate !== undefined ? publishDate : fatwa.publishDate;

      const updatedFatwa = await fatwa.save();
      res.json(updatedFatwa);
    } else {
      res.status(404).json({ message: 'Fatwa not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete fatwa
// @route   DELETE /api/fatwas/:id
// @access  Private (Admin)
export const deleteFatwa = async (req, res) => {
  try {
    const result = await Fatwa.deleteOne({ _id: req.params.id });

    if (result.deletedCount > 0) {
      res.json({ message: 'Fatwa removed' });
    } else {
      res.status(404).json({ message: 'Fatwa not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
