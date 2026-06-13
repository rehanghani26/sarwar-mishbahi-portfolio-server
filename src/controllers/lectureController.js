import Lecture from '../models/Lecture.js';

// @desc    Get all lectures with search and filters
// @route   GET /api/lectures
// @access  Public
export const getLectures = async (req, res) => {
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
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const lectures = await Lecture.find(query).sort({ publishDate: -1 });
    res.json(lectures);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new lecture
// @route   POST /api/lectures
// @access  Private (Admin)
export const createLecture = async (req, res) => {
  const { title, description, category, videoUrl, thumbnail, publishDate } = req.body;

  try {
    const lecture = new Lecture({
      title,
      description,
      category,
      videoUrl,
      thumbnail: thumbnail || '',
      publishDate: publishDate || Date.now()
    });

    const createdLecture = await lecture.save();
    res.status(201).json(createdLecture);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update lecture
// @route   PUT /api/lectures/:id
// @access  Private (Admin)
export const updateLecture = async (req, res) => {
  const { title, description, category, videoUrl, thumbnail, publishDate } = req.body;

  try {
    const lecture = await Lecture.findById(req.params.id);

    if (lecture) {
      lecture.title = title !== undefined ? title : lecture.title;
      lecture.description = description !== undefined ? description : lecture.description;
      lecture.category = category !== undefined ? category : lecture.category;
      lecture.videoUrl = videoUrl !== undefined ? videoUrl : lecture.videoUrl;
      lecture.thumbnail = thumbnail !== undefined ? thumbnail : lecture.thumbnail;
      lecture.publishDate = publishDate !== undefined ? publishDate : lecture.publishDate;

      const updatedLecture = await lecture.save();
      res.json(updatedLecture);
    } else {
      res.status(404).json({ message: 'Lecture not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete lecture
// @route   DELETE /api/lectures/:id
// @access  Private (Admin)
export const deleteLecture = async (req, res) => {
  try {
    const result = await Lecture.deleteOne({ _id: req.params.id });

    if (result.deletedCount > 0) {
      res.json({ message: 'Lecture removed' });
    } else {
      res.status(404).json({ message: 'Lecture not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
