const mongoose = require('mongoose');

let bucket = null;

const initFileStorage = () => {
  bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
    bucketName: 'uploads',
  });
};

const getBucket = () => {
  if (!bucket) {
    throw new Error('GridFS bucket is not initialized');
  }
  return bucket;
};

const uploadBuffer = (file) =>
  new Promise((resolve, reject) => {
    const bucketInstance = getBucket();
    const uploadStream = bucketInstance.openUploadStream(file.originalname, {
      contentType: file.mimetype,
      metadata: {
        originalname: file.originalname,
      },
    });

    uploadStream.on('error', reject);
    uploadStream.on('finish', async () => {
      try {
        const [storedFile] = await bucketInstance.find({ _id: uploadStream.id }).toArray();
        resolve(storedFile);
      } catch (error) {
        reject(error);
      }
    });
    uploadStream.end(file.buffer);
  });

module.exports = {
  initFileStorage,
  getBucket,
  uploadBuffer,
};
