import mongoose from "mongoose";

const companySchema = new mongoose.Schema({
  companyName: { type: String, required: true },
  departments: [
    {
      type: String,
      required: true,
      unique: true,
    },
  ],
  companySize: {
    type: Number,
    required: true,
  },
  mobile: {
    type: Number,
    required: true,
    unique: true,
  },
  address: {
    type: String,
    required: true,
  },
});

const company = mongoose.model("company", companySchema);
export default company;
