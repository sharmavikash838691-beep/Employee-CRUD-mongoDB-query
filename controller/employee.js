import bcrypt from "bcrypt";
import Student from "../model/employeeModel.js";
import Company from "../model/companyModel.js";
import JWt from "jsonwebtoken";
import dotenv from "dotenv";
import { ObjectId } from "mongodb";
dotenv.config();

const saltRounds = 10;

const employeeContoller = {
  createEmployee: async (req, res) => {
    try {
      const { name, email, password, age, mobile, companyID } = req.body;
      console.log("data--", req.body);
      if (!email && !password && !name && !mobile && !age) {
        return res.status(200).json({
          status: false,
          message: "Please Fill all required filed",
        });
      }
      const isExistEmp = await Student.findOne({ email });
      if (!isExistEmp) {
        const planPassword = password.toString();
        const hashedPassword = await bcrypt.hash(planPassword, saltRounds);
        console.log("hashedPassword-->", hashedPassword);
        const newEmployee = new Student({
          name,
          email,
          password: hashedPassword,
          age,
          mobile,
          companyID,
        });
        await newEmployee.save();
        return res.status(201).json({
          status: true,
          message: "Employee Register",
          data: newEmployee,
        });
      } else {
        return res.status(200).json({
          status: true,
          message: "Empoyee already register, You can login!",
        });
      }
    } catch (error) {
      return res.status(500).json({
        status: false,
        message: "Internal Server Error",
        error: error.message,
      });
    }
  },
  employeelogin: async (req, res) => {
    try {
      const { email, password } = req.body;

      const isExistEmp = await Student.findOne({ email });
      console.log(typeof password);
      if (!isExistEmp) {
        return res.status(401).json({ error: "Authentication failed" });
      }
      const passwordMatch = await bcrypt.compare(password, isExistEmp.password);
      if (!passwordMatch) {
        return res.status(401).json({ error: "Password is incorrect" });
      }
      const payload = {
        email: isExistEmp.email,
        empId: isExistEmp._id,
      };
      console.log("paylad----", typeof payload.empId);
      const token = JWt.sign(payload, process.env.SECRET_KEY, {
        expiresIn: "1hr",
      });
      if (token) {
        return res.status(200).json({
          status: true,
          message: "Employee LogedIN sucessfully",
          token: token,
        });
      }
    } catch (error) {
      return res.status(500).json({
        status: false,
        message: "Internal Server Error",
        error: error.message,
      });
    }
  },
  getEmployeeById: async (req, res) => {
    try {
      const { id } = req.params;
      const employee = await Student.findOne({ _id: id });
      if (!employee) {
        return res.status(404).json({
          status: false,
          message: "Employee not found",
        });
      }
      return res.status(200).json({
        status: true,
        message: "Employee find sucessfully",
        data: employee,
      });
    } catch (error) {
      return res.status(500).json({
        status: false,
        message: "Internal Server Error",
        error: error.message,
      });
    }
  },

  getAllEmpoyee: async (req, res) => {
    try {
      const getAllEmployee = await Student.find();
      if (getAllEmployee.length == 0) {
        return res.status(404).json({
          status: false,
          message: "Employee not found",
        });
      }
      return res.status(200).json({
        status: true,
        message: "All Employee found Sucessfully",
        data: getAllEmployee,
      });
    } catch (error) {
      return res.status(500).json({
        status: false,
        message: "Internal Server Error",
        error: error.message,
      });
    }
  },

  updateEmployee: async (req, res) => {
    try {
      if (req.params) {
        const { id } = req.params;
        const { name, email, password, age, mobile } = req.body;
        const existEmployee = await Student.findOne({ email });
        if (existEmployee) {
          return res.status(400).json({
            status: false,
            message: "Email already exist",
          });
        }
        const updateEmployee = await Student.findByIdAndUpdate(
          { _id: id },
          req.body,
          { new: true }
        );
        return res.status(200).json({
          status: true,
          message: "Employee data Updated Sucessfully",
          data: updateEmployee,
        });
      } else {
        return res.status(400).json({
          status: false,
          message: "Please Provide Employee id",
        });
      }
    } catch (error) {
      return res.status(500).json({
        status: false,
        message: "Internal Server Error",
        error: error.message,
      });
    }
  },

  deleteEmployee: async (req, res) => {
    try {
      const { id } = req.params;
      const deleteEmployee = await Student.findByIdAndDelete({ _id: id });
      if (!deleteEmployee) {
        return res.status(404).json({
          status: false,
          message: "Empoyee not found",
        });
      } else {
        return res.status(200).json({
          status: true,
          message: "Employee Deleted sucessfully",
          data: deleteEmployee,
        });
      }
    } catch (error) {
      return res.status(500).json({
        status: false,
        message: "Internal Server Error",
        error: error.message,
      });
    }
  },

  getEmployeeWithCompanyDetails: async (req, res) => {
    try {
      const companys = await Student.aggregate([
        {
          $lookup: {
            from: "companies", // Collection to join
            localField: "companyID", // Field in employee
            foreignField: "_id", //  Field in company
            as: "companyDetails", // Output array
          },
        },
        { $unwind: "$companyDetails" },
        { $sort: { name: 1 } },
      ]);
      return res.status(200).json({
        status: true,
        message: "Employee & Company found sucessfully",
        data: companys,
      });
    } catch (error) {
      console.error("Error during aggregation:", error);
      return res.status(500).json({
        status: false,
        message: "Internal Server Error",
        error: error.message,
      });
    }
  },

  getEmployeeBySpecificAge: async (req, res) => {
    try {
      const getEmployee = await Student.aggregate([
        {
          $lookup: {
            from: "companies",
            localField: "companyID",
            foreignField: "_id",
            as: "complanyEmployee",
          },
        },
        {
          $match: {
            age: { $gte: 20, $lte: 30 },
          },
        },
        { $sort: { name: 1 } },
      ]);
      return res.status(200).json({
        status: true,
        message: "Employee & Company found sucessfully",
        data: getEmployee,
      });
    } catch (error) {
      return res.status(500).json({
        status: false,
        message: "Internal Server Error",
        error: error.message,
      });
    }
  },
  getWorkingEmployeeCompany: async (req, res) => {
    try {
      const getWorkingEmp = await Student.aggregate([
        {
          $lookup: {
            from: "companies", // Name of the collection to join
            localField: "companyID", // Field in 'Student' collection
            foreignField: "_id", // Field in 'companies' collection
            as: "companyDetails", // Alias for joined data
          },
        },
        {
          $unwind: "$companyDetails", // Flatten 'companyDetails' array
        },
        { $sort: { name: 1 } },
        {
          $group: {
            _id: "$companyID", // Group by 'companyID'
            employeeDetails: {
              $push: {
                name: "$name",
                email: "$email",
                mobile: "$mobile",
                companyName: "$companyDetails.companyName", // Access 'companyName' directly
              },
            },
            totalEmployee: { $sum: 1 }, // Count total employees
          },
        },
      ]);

      return res.status(200).json({
        status: true,
        message: "Employee & Company found successfully",
        data: getWorkingEmp,
      });
    } catch (error) {
      return res.status(500).json({
        status: false,
        message: "Internal Server Error",
        error: error.message,
      });
    }
  },

  getEmployeeDetailsBySpecificAge: async (req, res) => {
    try {
      const companyAndEmpDetails = await Student.aggregate([
        {
          $match: {
            age: { $gte: 20, $lte: 30 },
          },
        },

        {
          $lookup: {
            from: "companies",
            localField: "companyID",
            foreignField: "_id",
            as: "companyDetails",
          },
        },
        {
          $unwind: "$companyDetails",
        },

        {
          $sort: { "companyDetails.companyName": 1, name: 1 },
        },
        {
          $group: {
            _id: "$companyID",
            employeeDetails: {
              $push: {
                name: "$name",
                email: "$email",
                mobile: "$mobile",
                companyName: "$companyDetails.companyName", // Access 'companyName' directly
              },
            },
            totalEmployee: { $sum: 1 },
          },
        },
        {
          $project: {
            _id: 0,
          },
        },
      ]);

      companyAndEmpDetails.push({
        totalCompanies: companyAndEmpDetails.length,
      });

      return res.status(200).json({
        status: true,
        message: "Employee & Company found successfully",
        data: companyAndEmpDetails,
      });
    } catch (error) {
      return res.status(500).json({
        status: false,
        message: "Internal Server Error",
        error: error.message,
      });
    }
  },

  getLastThreeEmplyeeBySpecifyAge: async (req, res) => {
    try {
      const getEmplyees = await Student.find({
        age: { $gte: 20, $lte: 30 },
      })
        .limit(2)
        .select("-password"); // extract the password from each documents

      if (!getEmplyees.length) {
        return res.status(404).json({
          status: false,
          message: "Employee not found",
        });
      }
      return res.status(200).json({
        status: true,
        message: "Employee & Company found successfully",
        data: getEmplyees,
      });
    } catch (error) {
      return res.status(500).json({
        status: false,
        message: "Internal Server Error",
        error: error.message,
      });
    }
  },

  getCompanyAndEmployeeDetails: async (req, res) => {
    try {
      const { companyId } = req.query;
      if (!companyId) {
        return res.status(401).json({
          status: false,
          message: "Please provide company id",
        });
      }
      if (!ObjectId.isValid(companyId)) {
        return res
          .status(400)
          .json({ status: false, message: "Invalid teacherID" });
      } else {
        console.log("valied id");
      }
      console.log("companyId--->", companyId);
      const companyAndEmpDetails = await Company.aggregate([
        {
          $match: {
            _id: ObjectId.createFromHexString(companyId),
          },
        },
        {
          $lookup: {
            from: "empoyees",
            let: { dbCompId: "$_id" },
            pipeline: [
              {
                $match: {
                  $expr: { $eq: ["$companyID", "$$dbCompId"] }, // Match local and foreign fields
                },
              },
              {
                $project: {
                  name: 1,
                  email: 1,
                  age: 1,
                  mobile: 1,
                },
              },
            ],
            as: "companyEmpoyeeDetails",
          },
        },
      ]);
      if (companyAndEmpDetails.length) {
        return res.status(200).json({
          status: true,
          message: "Employee & Company found successfully",
          data: companyAndEmpDetails,
        });
      } else {
        return res.status(404).json({
          status: false,
          message: "Employee not found",
        });
      }
    } catch (error) {
      return res.status(500).json({
        status: false,
        message: "Internal Server Error",
        error: error.message,
      });
    }
  },
};

export default employeeContoller;
