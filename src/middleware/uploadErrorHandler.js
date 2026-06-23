import multer from 'multer';

export const uploadErrorHandler = (err, req, res, next) => {

  // Multer Errors
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File size exceeds 20MB limit',
      });
    }

    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }

  // Custom Errors
  if (err) {
    return res.status(400).json({
      success: false,
      message: err.message || 'File upload failed',
    });
  }

  // Required Files Validation
  if (!req.files?.thumbnail?.[0]) {
    return res.status(400).json({
      success: false,
      message: 'Thumbnail is required',
    });
  }

  if (!req.files?.pdf?.[0]) {
    return res.status(400).json({
      success: false,
      message: 'PDF file is required',
    });
  }

  next();
};