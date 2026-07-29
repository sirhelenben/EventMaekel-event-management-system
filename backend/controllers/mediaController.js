const Event = require('../models/Event');

// @route POST /api/events/:id/media   (owner only — upload gallery images + optional video)
const uploadEventMedia = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    const isOwner = event.organizer.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not your event' });
    }

    // multer + CloudinaryStorage already uploaded the files by this point —
    // req.files contains the resulting Cloudinary URLs, not raw file data.
    const images = req.files.images || [];
    const videos = req.files.video || [];

    if (images.length > 0) {
      const imageUrls = images.map((file) => file.path); // .path holds the Cloudinary URL
      event.gallery = [...event.gallery, ...imageUrls];
      if (!event.bannerImage) event.bannerImage = imageUrls[0]; // first upload becomes the banner if none set yet
    }
    if (videos.length > 0) {
      event.video = videos[0].path;
    }

    await event.save();
    res.json(event);
  } catch (error) {
    res.status(500).json({ message: 'Failed to upload media', error: error.message });
  }
};

module.exports = { uploadEventMedia };