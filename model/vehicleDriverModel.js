import mongoose from "mongoose";
const vehicleDriverSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    enroll_Id: { type: String, required: true, unique: true },
    vehicleNo: { type: String, required: true },
    age: { type: Number, required: true },
    mobile: { type: Number, required: true, unique: true },
    address: { type: String, required: true },
    schoolID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "school",
    },
  },
  { timestamps: true },
);

const vehicle = mongoose.model("vehicle", vehicleDriverSchema);
export default vehicle;
