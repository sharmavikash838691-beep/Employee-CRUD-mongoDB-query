import express from "express";
const router = express.Router();
import schoolController from "../controller/school.js";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";

const date = new Date();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = path.join(__dirname, "../uploads");
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const uniqueFileName = `${date.getDate()}-${date
      .getMilliseconds()
      .toFixed(5)}`;
    cb(null, `${uniqueFileName}-${file.originalname}`);
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 20 * 1024 * 1024 },
  filefilter: (req, file, cb) => {
    const allowedTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/pdf",
      "video/mp4",
      "video/mkv",
      "video/avi",
    ];
    if (allowedTypes.includes(file.mimetype)) cb(null, true);
    else
      cb(new Error("Invalid file type. Only JPEG, PNG, and PDF are allowed."));
  },
});

router.get(
  "/getSchoolAndStudentAndVehicleDetails",
  schoolController.getSchoolAndStudentAndVehicleDetails,
);
router.get(
  "/getMostStudentsWithEachClass",
  schoolController.getMostStudentsWithEachClass,
);
router.get(
  "/getStudentWithoutVehicles",
  schoolController.getStudentWithoutVehicles,
);
router.get(
  "/getSchoolAndStudentsWithoutVehicles",
  schoolController.getSchoolAndStudentsWithoutVehicles,
);
router.get("/calculateAgeOfStudens", schoolController.calculateAgeOfStudens);

router.post(
  "/",
  upload.fields([
    { name: "images", maxCount: 5 },
    { name: "videos", maxCount: 1 },
  ]),
  schoolController.createSchoolTeacherStudent,
);
router.get("/", schoolController.getSchoolTeacherStudentData);
export default router;
