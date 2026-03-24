import mongoose from "mongoose";

await mongoose.connect("mongodb://127.0.0.1:27017/employeeDB").then(()=>{console.log("Connection Sucessfull!")})
 .catch((err)=>{console.error("MongoDB connection error:", err)});


