import mongoose from "mongoose";
const schoolSchema = new mongoose.Schema(
  {
    schoolName: { type: String, required: true, unique: true },
    mobile: { type: Number, required: true, unique: true },
    totalStudent: { type: Number, required: true },
    medium: { type: String, required: true },
    address: { type: String, required: true },
    schoolDocuments: [{ type: String, default: null }],
    schoolVideos: [{ type: String, default: null }],
  },

  { timestamps: true },
);

const school = mongoose.model("school", schoolSchema);
export default school;
