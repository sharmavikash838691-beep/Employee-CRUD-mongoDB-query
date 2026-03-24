import mongoose from "mongoose";
const employeeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  age: { type: Number, required: true },
  mobile: { type: Number, required: true, unique: true },
  companyID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "company",
  },
});

const student = mongoose.model("empoyee", employeeSchema);
export default student;
