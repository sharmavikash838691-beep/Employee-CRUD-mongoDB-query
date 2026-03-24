import mongoose from "mongoose";
const teacherSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    enrollNumber: { type: String, required: true, unique: true },
    age: { type: Number, required: true },
    mobile: { type: Number, required: true, unique: true },
    subjectTeacher: { type: String, required: true },
    schoolID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "school",
    },
  },
  { timestamps: true },
);

const teacher = mongoose.model("teacher", teacherSchema);
export default teacher;
