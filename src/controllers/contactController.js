import Contact from '../models/Contact.js';

// @desc    Submit a contact message from visitor
// @route   POST /api/contacts
// @access  Public
export const submitContactMessage = async (req, res) => {
  const { name, email, subject, message } = req.body;

  try {
    const contact = new Contact({
      name,
      email,
      subject,
      message
    });

    await contact.save();
    res.status(201).json({ message: 'Your message has been sent successfully. Thank you.' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get all contact messages
// @route   GET /api/contacts
// @access  Private (Admin)
export const getContactMessages = async (req, res) => {
  try {
    const messages = await Contact.find({}).sort({ createdAt: -1 });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Mark a message as read/unread
// @route   PUT /api/contacts/:id
// @access  Private (Admin)
export const markContactMessageRead = async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);

    if (contact) {
      contact.isRead = !contact.isRead;
      const updatedMessage = await contact.save();
      res.json(updatedMessage);
    } else {
      res.status(404).json({ message: 'Message not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete a message
// @route   DELETE /api/contacts/:id
// @access  Private (Admin)
export const deleteContactMessage = async (req, res) => {
  try {
    const result = await Contact.deleteOne({ _id: req.params.id });

    if (result.deletedCount > 0) {
      res.json({ message: 'Message removed' });
    } else {
      res.status(404).json({ message: 'Message not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
