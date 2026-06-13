import Event from '../models/Event.js';

// @desc    Get all events
// @route   GET /api/events
// @access  Public
export const getEvents = async (req, res) => {
  try {
    const events = await Event.find({}).sort({ eventDate: 1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new event
// @route   POST /api/events
// @access  Private (Admin)
export const createEvent = async (req, res) => {
  const { title, description, eventDate, location, posterImage } = req.body;

  try {
    const event = new Event({
      title,
      description,
      eventDate,
      location,
      posterImage: posterImage || ''
    });

    const createdEvent = await event.save();
    res.status(201).json(createdEvent);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update event
// @route   PUT /api/events/:id
// @access  Private (Admin)
export const updateEvent = async (req, res) => {
  const { title, description, eventDate, location, posterImage } = req.body;

  try {
    const event = await Event.findById(req.params.id);

    if (event) {
      event.title = title !== undefined ? title : event.title;
      event.description = description !== undefined ? description : event.description;
      event.eventDate = eventDate !== undefined ? eventDate : event.eventDate;
      event.location = location !== undefined ? location : event.location;
      event.posterImage = posterImage !== undefined ? posterImage : event.posterImage;

      const updatedEvent = await event.save();
      res.json(updatedEvent);
    } else {
      res.status(404).json({ message: 'Event not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete event
// @route   DELETE /api/events/:id
// @access  Private (Admin)
export const deleteEvent = async (req, res) => {
  try {
    const result = await Event.deleteOne({ _id: req.params.id });

    if (result.deletedCount > 0) {
      res.json({ message: 'Event removed' });
    } else {
      res.status(404).json({ message: 'Event not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
