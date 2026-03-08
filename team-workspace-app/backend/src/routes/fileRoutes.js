const express = require('express');
const mongoose = require('mongoose');
const { getBucket } = require('../services/fileStorageService');

const router = express.Router();

router.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, error: 'Invalid file id' });
    }

    const bucket = getBucket();
    const fileId = new mongoose.Types.ObjectId(req.params.id);
    const files = await bucket.find({ _id: fileId }).toArray();

    if (!files.length) {
      return res.status(404).json({ success: false, error: 'File not found' });
    }

    const [file] = files;
    res.setHeader('Content-Type', file.contentType || 'application/octet-stream');
    res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(file.filename)}"`);

    const downloadStream = bucket.openDownloadStream(fileId);
    downloadStream.on('error', next);
    downloadStream.pipe(res);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
