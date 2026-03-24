import mongoose from "mongoose";
const studentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    enrollNumber: { type: String, required: true, unique: true },
    age: { type: Number, required: true },
    mobile: { type: Number, required: true, unique: true },
    StudentClass: { type: Number, required: true },
    address: { type: String, required: true },
    schoolID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "school",
    },
    vehicleID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "vehicle",
      default: null,
    },
  },
  { timestamps: true },
);

const student = mongoose.model("student", studentSchema);
export default student;
