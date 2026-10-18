const multer = require("multer");
const sharp = require("sharp");

const resizeImage = async (req, res, next) => {
  const filename = `user-${Date.now()}.jpeg`;
  await sharp(req.file.buffer)
    .resize(600, 600)
    .toFormat("jpeg")
    .jpeg({ quality: 90 })
    .toFile(`uploads/users/${filename}`);

  req.body.profilePicture = filename; //save to database
  next();
};

const filterImage = (req, file, cb) => {
  if (file.mimetype.startsWith("image")) {
    cb(null, true);
  } else {
    cb(new Error("Not an image"), false);
  }
};

const uploadOptions = () => {
  // disk storage
  //   const storage = multer.diskStorage({
  //     destination: function (req, file, cb) {
  //       cb(null, "uploads/users");
  //     },
  //     filename: function (req, file, cb) {
  //       const extension = file.mimetype.split("/")[1];
  //       const filename = `user-${Date.now()}.${extension}`;
  //       cb(null, filename);
  //     },
  //   });

  // memory storage
  const storage = multer.memoryStorage();

  return multer({ storage: storage, fileFilter: filterImage });
};

const uploadSingleImage = (fieldName) => {
  const upload = [
    uploadOptions().single(fieldName),
    async (req, res, next) => {
      console.log(req.file);
      await resizeImage(req, res, next);
    },
  ];
  return upload;
};

module.exports = { uploadSingleImage };
