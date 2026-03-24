import School from "../model/schoolModel.js";
import Teacher from "../model/teacherModel.js";
import Student from "../model/studentModel.js";
import VehicleDriver from "../model/vehicleDriverModel.js";
import { ObjectId } from "mongodb";

const schoolDetailsController = {
  createSchoolTeacherStudent: async (req, res) => {
    // console.log("schoolDocuments---",req.body)
    try {
      const { type } = req.body;
      switch (type) {
        //School
        case "1":
          {
            const { schoolName, mobile, totalStudent, medium, address } =
              req.body;
            const { images, videos } = req.files;
            console.log("schoolDocumentsssssss--->>", req.files);
            if (
              !schoolName &&
              !mobile &&
              !totalStudent &&
              !medium &&
              !address &&
              !images &&
              !videos
            ) {
              return res.status(400).json({
                status: false,
                message: "Please Fill all required filed",
              });
            }
            const isExistSchool = await School.findOne({ schoolName });
            if (!isExistSchool) {
              const newSchool = new School({
                schoolName,
                mobile,
                totalStudent,
                medium,
                address,
                schoolDocuments: images.map((image) => image["filename"]),
                schoolVideos: videos.map((video) => video.filename),
              });
              await newSchool.save();
              return res.status(201).json({
                status: true,
                message: "School Register",
                data: newSchool,
              });
            } else {
              return res.status(400).json({
                status: true,
                message: "School already register",
              });
            }
          }
          break;

        //Teacher
        case 2: {
          const { name, enrollNumber, age, mobile, subjectTeacher, schoolID } =
            req.body;
          if (
            !name &&
            !enrollNumber &&
            !age &&
            !mobile &&
            !subjectTeacher &&
            !schoolID
          ) {
            return res.status(400).json({
              status: false,
              message: "Please Fill all required filed",
            });
          }
          const isExistTeacher = await Teacher.findOne({ enrollNumber });
          if (!isExistTeacher) {
            const newTeacher = new Teacher({
              name,
              enrollNumber,
              age,
              mobile,
              subjectTeacher,
              schoolID,
            });
            await newTeacher.save();
            return res.status(201).json({
              status: true,
              message: "Teacher Register",
              data: newTeacher,
            });
          } else {
            return res.status(400).json({
              status: true,
              message: "Enrollmemnt No. already register",
            });
          }
        }

        // Student
        case 3: {
          const {
            name,
            enrollNumber,
            age,
            mobile,
            StudentClass,
            address,
            schoolID,
            useSchoolVehicle,
            vehicleID,
          } = req.body;
          if (
            !name &&
            !enrollNumber &&
            !age &&
            !mobile &&
            !StudentClass &&
            !address &&
            !schoolID
          ) {
            return res.status(400).json({
              status: false,
              message: "Please Fill all required filed",
            });
          }
          if (useSchoolVehicle && !vehicleID) {
            return res.status(400).json({
              error: "Vehicle ID must be provided if using school vehicle.",
            });
          }
          const isExistStudent = await Student.findOne({ enrollNumber });
          if (!isExistStudent) {
            const newStudent = new Student({
              name,
              enrollNumber,
              age,
              mobile,
              StudentClass,
              address,
              schoolID,
              vehicleID: useSchoolVehicle ? vehicleID : null,
            });
            await newStudent.save();
            return res.status(201).json({
              status: true,
              message: "New Student Register",
              data: newStudent,
            });
          } else {
            return res.status(400).json({
              status: false,
              message: "Enrollmemnt No. already register",
            });
          }
        }
        case 4: {
          const { name, enroll_Id, vehicleNo, age, mobile, address, schoolID } =
            req.body;
          if (
            !name &&
            !enroll_Id &&
            !age &&
            !mobile &&
            !vehicleNo &&
            !address &&
            !schoolID
          ) {
            return res.status(400).json({
              status: false,
              message: "Please Fill all required filed",
            });
          }
          const isExistvehicleDriver = await VehicleDriver.findOne({
            enroll_Id,
          });
          const vehicleDriverID = `DRV${enroll_Id}`;
          if (!isExistvehicleDriver) {
            const newVehicleDriver = new VehicleDriver({
              name,
              enroll_Id: vehicleDriverID,
              vehicleNo,
              age,
              mobile,
              address,
              schoolID,
            });
            await newVehicleDriver.save();
            return res.status(201).json({
              status: true,
              message: "New Vehicle Driver Register",
              data: newVehicleDriver,
            });
          } else {
            return res.status(400).json({
              status: false,
              message: "enroll_Id already register",
            });
          }
        }
        default:
          return res.status(400).json({
            status: false,
            message: "Bad Choose please try again",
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

  getSchoolTeacherStudentData: async (req, res) => {
    try {
      const { schoolID, teacherID, studentID, teacher, student, classNo } =
        req.query;
      console.log(schoolID, teacherID, studentID);
      const classNoConvert = parseInt(classNo);
      console.log("--->", typeof classNoConvert);
      // School Data
      if (
        schoolID != undefined &&
        teacherID == undefined &&
        studentID == undefined &&
        teacher == undefined &&
        student == undefined
      ) {
        const getSchoolData = await School.findOne({ _id: schoolID });
        if (getSchoolData) {
          return res.status(200).json({
            status: true,
            message: "School Data found Sucessfully",
            data: getSchoolData,
          });
        } else {
          return res.status(404).json({
            status: false,
            message: "School Not Found",
          });
        }
      }
      //Teacher Data
      else if (
        schoolID == undefined &&
        teacherID != undefined &&
        studentID == undefined
      ) {
        if (!ObjectId.isValid(teacherID)) {
          return res
            .status(400)
            .json({ status: false, message: "Invalid teacherID" });
        } else {
          console.log("valied id");
        }

        const getTeacherData = await Teacher.aggregate([
          {
            $match: {
              _id: ObjectId.createFromHexString(teacherID),
            },
          },
          {
            $lookup: {
              from: "schools",
              localField: "schoolID",
              foreignField: "_id",
              as: "schoolDetails",
            },
          },
        ]);
        if (getTeacherData.length > 0) {
          return res.status(200).json({
            status: true,
            message: "Teacher Data found Sucessfully",
            data: getTeacherData,
          });
        } else {
          return res.status(404).json({
            status: false,
            message: "No teacher data found for the given ID",
          });
        }
      }
      //Student Data
      else if (
        schoolID == undefined &&
        teacherID == undefined &&
        studentID != undefined
      ) {
        if (!ObjectId.isValid(studentID)) {
          return res
            .status(400)
            .json({ status: false, message: "Invalid studentID" });
        } else {
          console.log("valied id");
        }
        const getStudnetData = await Student.aggregate([
          {
            $match: {
              _id: ObjectId.createFromHexString(studentID),
            },
          },
          {
            $lookup: {
              from: "schools",
              localField: "schoolID",
              foreignField: "_id",
              as: "studentDetails",
            },
          },
        ]);
        console.log("data---", getStudnetData);
        if (getStudnetData.length > 0) {
          return res.status(200).json({
            status: true,
            message: "Student Data found Sucessfully",
            data: getStudnetData,
          });
        } else {
          return res.status(404).json({
            status: false,
            message: "No Studnet data found for the given ID",
          });
        }
      }
      //School & Teacher Data
      else if (
        schoolID != undefined &&
        teacherID != undefined &&
        studentID == undefined
      ) {
        if (!ObjectId.isValid(schoolID) && schoolID.length === 24) {
          return res
            .status(400)
            .json({ status: false, message: "Invalid schooID" });
        } else if (!ObjectId.isValid(teacherID) && teacherID.length === 24) {
          return res
            .status(400)
            .json({ status: false, message: "Invalid teacherID" });
        } else {
          console.log("valied id");
        }

        const getSchoolDetails = await School.aggregate([
          {
            $match: {
              _id: ObjectId.createFromHexString(schoolID),
            },
          },
        ]);
        console.log("getSchoolDetails", getSchoolDetails);
        const getTeacherDetails = await Teacher.aggregate([
          {
            $match: {
              _id: ObjectId.createFromHexString(teacherID),
            },
          },
          {
            $lookup: {
              from: "schools",
              localField: "schoolID",
              foreignField: "_id",
              as: "SchoolsDetails",
            },
          },
        ]);
        console.log("getTeacherDetails--", getTeacherDetails);
        if (getSchoolDetails.length > 0 && getTeacherDetails.length > 0) {
          return res.status(200).json({
            status: true,
            message: "School & Teacher Data found Sucessfully",
            schoolInfo: getSchoolDetails,
            teacherInfo: getTeacherDetails,
          });
        } else {
          return res.status(404).json({
            status: false,
            message: "No data found for the given ID's",
          });
        }
      }
      // School & Teacher & Student Data
      else if (
        schoolID != undefined &&
        teacherID != undefined &&
        studentID != undefined
      ) {
        if (!ObjectId.isValid(schoolID) && schoolID.length === 24) {
          return res
            .status(400)
            .json({ status: false, message: "Invalid schooID" });
        } else if (!ObjectId.isValid(teacherID) && teacherID.length === 24) {
          return res
            .status(400)
            .json({ status: false, message: "Invalid teacherID" });
        } else if (!ObjectId.isValid(studentID) && studentID.length === 24) {
          return res
            .status(400)
            .json({ status: false, message: "Invalid StudentID" });
        } else {
          console.log("valied id");
        }
        const getSchoolDetails = await School.aggregate([
          {
            $match: {
              _id: ObjectId.createFromHexString(schoolID),
            },
          },
        ]);

        const getTeacherDetails = await Teacher.aggregate([
          {
            $match: {
              _id: ObjectId.createFromHexString(teacherID),
            },
          },
          {
            $lookup: {
              from: "schools",
              localField: "schoolID",
              foreignField: "_id",
              as: "schoolsDetails",
            },
          },
        ]);

        const getStudentDetails = await Student.aggregate([
          {
            $match: {
              _id: ObjectId.createFromHexString(studentID),
            },
          },
          {
            $lookup: {
              from: "schools",
              localField: "schoolID",
              foreignField: "_id",
              as: "schoolDetails",
            },
          },
        ]);
        if (
          getSchoolDetails.length > 0 &&
          getTeacherDetails.length > 0 &&
          getStudentDetails.length > 0
        ) {
          return res.status(200).json({
            status: true,
            message: "School, Teacher & Student Data found Sucessfully",
            schoolInfo: getSchoolDetails,
            teacherInfo: getTeacherDetails,
            studentInfo: getStudentDetails,
          });
        } else {
          return res.status(404).json({
            status: false,
            message: "No data found for the given ID's",
          });
        }
      }
      //Teachere & Student Data
      else if (
        schoolID == undefined &&
        teacherID != undefined &&
        studentID != undefined
      ) {
        if (!ObjectId.isValid(teacherID) && teacherID.length === 24) {
          return res
            .status(400)
            .json({ status: false, message: "Invalid teacherID" });
        } else if (!ObjectId.isValid(studentID) && studentID.length === 24) {
          return res
            .status(400)
            .json({ status: false, message: "Invalid StudentID" });
        } else {
          console.log("valied id");
        }

        const getTeacherDetails = await Teacher.aggregate([
          {
            $match: {
              _id: ObjectId.createFromHexString(teacherID),
            },
          },
          {
            $lookup: {
              from: "schools",
              localField: "schoolID",
              foreignField: "_id",
              as: "schoolsDetails",
            },
          },
        ]);

        const getStudentDetails = await Student.aggregate([
          {
            $match: {
              _id: ObjectId.createFromHexString(studentID),
            },
          },
          {
            $lookup: {
              from: "schools",
              localField: "schoolID",
              foreignField: "_id",
              as: "schoolDetails",
            },
          },
        ]);
        if (getTeacherDetails.length > 0 && getStudentDetails.length > 0) {
          return res.status(200).json({
            status: true,
            message: "Teacher & Student Data found Sucessfully",
            teacherInfo: getTeacherDetails,
            studentInfo: getStudentDetails,
          });
        } else {
          return res.status(404).json({
            status: false,
            message: "No data found for the given ID's",
          });
        }
      }
      // Schoool with teacheres and Students
      else if (schoolID && teacher) {
        if (!ObjectId.isValid(schoolID) && schoolID.length === 24) {
          return res
            .status(400)
            .json({ status: false, message: "Invalid schooID" });
        } else {
          console.log("valied id");
        }

        const getSchoolTeacher = await School.aggregate([
          {
            $match: {
              _id: ObjectId.createFromHexString(schoolID),
            },
          },
          {
            $lookup: {
              from: "teachers",
              localField: "_id",
              foreignField: "schoolID",
              as: "teacherInfo",
            },
          },
          // To displeay the Ascending or decending order in the array of documentd by specify filed
          {
            $addFields: {
              teacherInfo: {
                $sortArray: {
                  input: "$teacherInfo",
                  sortBy: { name: 1 }, // Sort by name in ascending order
                },
              },
            },
          },
          {
            $addFields: {
              totalTeachers: { $size: "$teacherInfo" },
            },
          },
        ]);
        if (getSchoolTeacher.length > 0) {
          return res.status(200).json({
            status: true,
            message: "School Data found Sucessfully",
            data: getSchoolTeacher,
          });
        } else {
          return res.status(404).json({
            status: false,
            message: "No data found for the given ID",
          });
        }
      }

      // ************** 1st way *********
      // else if (schoolID && student) {
      //   if (!ObjectId.isValid(schoolID) && schoolID.length === 24) {
      //     return res
      //       .status(400)
      //       .json({ status: false, message: "Invalid schooID" });
      //   } else {
      //     console.log("valied id");
      //   }
      //   const getSchoolStudentInfo = await School.aggregate([
      //     {
      //       $match: {
      //         _id: ObjectId.createFromHexString(schoolID),
      //       },
      //     },
      //     {
      //       $lookup: {
      //         from: "students",
      //         localField: "_id",
      //         foreignField: "schoolID",
      //         as: "studentInfo",
      //       },
      //     },
      //     // To displeay the Ascending or decending order in the array of documentd by specify filed
      //     {
      //       $addFields: {
      //         studentInfo: {
      //           $sortArray: {
      //             input: "$studentInfo",
      //             sortBy: { name: 1 }, // Sort by name in ascending order
      //           },
      //         },
      //       },
      //     },
      //     {
      //       $addFields: {
      //         totalStudents: { $size: "$studentInfo" },
      //       },
      //     },

      //     {
      //       $facet: {
      //         schoolDetails: [
      //           {
      //             $project: {
      //               _id: 1,
      //               schoolName: 1,
      //               mobile: 1,
      //               totalStudent: 1,
      //               medium: 1,
      //               address: 1,
      //               createdAt: 1,
      //               updatedAt: 1,
      //               studentInfo: 1,
      //               totalStudents: 1,
      //             },
      //           },
      //         ],
      //         classSummery: [
      //           {
      //             $unwind: "$studentInfo",
      //           },
      //           {
      //             $group: {
      //               _id: "$studentInfo.StudentClass",
      //               totalStudent: { $sum: 1 },
      //             },
      //           },
      //           {
      //             $project: {
      //               _id: 0,
      //               totalStudent: 1,
      //               classNo: "$_id",
      //             },
      //           },
      //         ],
      //       },
      //     },
      //   ]);

      //   if (!classNo) {
      //     if (getSchoolStudentInfo.length > 0) {
      //       return res.status(200).json({
      //         status: true,
      //         message: "Student Data found Sucessfully",
      //         data: getSchoolStudentInfo,
      //       });
      //     } else {
      //       return res.status(404).json({
      //         status: false,
      //         message: "No data found for the given ID",
      //       });
      //     }
      //   } else {
      //     const schoolStudentDetalis = [];
      //     getSchoolStudentInfo.map((students) => {
      //       students.schoolDetails.map((studentsInfomation) => {
      //         studentsInfomation.studentInfo.filter((student) => {
      //           if (student.StudentClass == classNo) {
      //             schoolStudentDetalis.push(student);
      //           }
      //         });
      //       });
      //     });
      //     const totalStudent = {
      //       ["totalStudent"]: schoolStudentDetalis.length,
      //     };
      //     schoolStudentDetalis.push(totalStudent);
      //     if (schoolStudentDetalis.length > 0) {
      //       return res.status(200).json({
      //         status: true,
      //         message: `Total ${
      //           schoolStudentDetalis.length - 1
      //         } Student found Sucessfully in ${classNo}th class`,
      //         data: schoolStudentDetalis,
      //       });
      //     } else {
      //       return res.status(404).json({
      //         status: false,
      //         message: `No Student found in ${classNo} class`,
      //       });
      //     }
      //   }
      // }

      // ********** 2nd way ***************
      else if ((schoolID && student) || classNo) {
        if (!ObjectId.isValid(schoolID) && schoolID.length === 24) {
          return res
            .status(400)
            .json({ status: false, message: "Invalid schooID" });
        } else {
          console.log("valied id");
        }
        // const pipeline = [];

        // // Match the specific school by `schoolID`
        // pipeline.push({
        //   $match: {
        //     _id: ObjectId.createFromHexString(schoolID),
        //   },
        // });

        // // Lookup students associated with the school
        // pipeline.push({
        //   $lookup: {
        //     from: "students",
        //     localField: "_id",
        //     foreignField: "schoolID",
        //     as: "studentInfo",
        //   },
        // });

        // // If `classNo` is provided, filter the students in `studentInfo`
        // if (classNo) {
        //   console.log("r6uyyiu");
        //   pipeline.push({
        //     $addFields: {
        //       studentInfo: {
        //         $filter: {
        //           input: "$studentInfo",
        //           as: "student",
        //           cond: { $eq: ["$$student.StudentClass", classNoConvert] },
        //         },
        //       },
        //     },
        //   });
        // }

        // // Sort students by name
        // pipeline.push({
        //   $addFields: {
        //     studentInfo: {
        //       $sortArray: {
        //         input: "$studentInfo",
        //         sortBy: { name: 1 }, // Sort by name in ascending order
        //       },
        //     },
        //   },
        // });

        // // Add total students count
        // pipeline.push({
        //   $addFields: {
        //     totalStudents: { $size: "$studentInfo" },
        //   },
        // });

        // // Use $facet to prepare data for both `schoolDetails` and `classSummery`
        // pipeline.push({
        //   $facet: {
        //     schoolDetails: [
        //       {
        //         $project: {
        //           _id: 1,
        //           schoolName: 1,
        //           mobile: 1,
        //           totalStudent: 1,
        //           medium: 1,
        //           address: 1,
        //           createdAt: 1,
        //           updatedAt: 1,
        //           studentInfo: 1,
        //           totalStudents: 1,
        //         },
        //       },
        //     ],
        //     classSummery: [
        //       {
        //         $unwind: "$student",
        //       },
        //       {
        //         $match: classNo
        //           ? { "studentInfo.StudentClass": classNoConvert }
        //           : {}, // Match only the given classNo, if provided
        //       },
        //       {
        //         $group: {
        //           _id: "$studentInfo.StudentClass",
        //           totalStudent: { $sum: 1 },
        //         },
        //       },
        //       {
        //         $project: {
        //           _id: 0,
        //           totalStudent: 1,
        //           classNo: "$_id",
        //         },
        //       },
        //     ],
        //   },
        // });

        // // Execute the pipeline
        // const getSchoolStudentInfo = await School.aggregate(pipeline);

        // *************** 3rd way ***************
        const getSchoolStudentInfo = await School.aggregate([
          {
            $match: {
              _id: ObjectId.createFromHexString(schoolID), // Match the specific school by ID
            },
          },
          {
            $lookup: {
              from: "students", // The name of the students collection
              let: { schoolId: "$_id", studentClass: classNoConvert }, // Define variables for filtering
              pipeline: [
                {
                  $match: {
                    $expr: {
                      $and: [
                        { $eq: ["$schoolID", "$$schoolId"] }, // Match students by schoolId

                        ...(classNoConvert // Only add the class filter if classNoConvert is provided
                          ? [{ $eq: ["$StudentClass", "$$studentClass"] }]
                          : []),
                      ],
                    },
                  },
                },
                {
                  $project: {
                    _id: 1,
                    name: 1,
                    StudentClass: 1,
                    enrollNumber: 1,
                    age: 1,
                    mobile: 1,
                    address: 1,
                  },
                },
              ],
              as: "students",
            },
          },
          {
            $addFields: {
              totalStudents: { $size: "$students" },
            },
          },
          {
            $project: {
              _id: 1,
              schoolName: 1,
              address: 1,
              mobile: 1,
              medium: 1,
              totalStudents: 1,
              students: 1,
            },
          },
        ]);

        console.log(getSchoolStudentInfo);

        if (getSchoolStudentInfo.length > 0) {
          return res.status(200).json({
            status: true,
            message: `Total ${getSchoolStudentInfo.length} Student found Sucessfully in ${classNo}th class`,
            data: getSchoolStudentInfo,
          });
        } else {
          return res.status(404).json({
            status: false,
            message: `No Student found in ${classNo} class`,
          });
        }
      }
    } catch (error) {
      console.log(error.message);
      return res.status(500).json({
        status: false,
        message: "Internal Server Error",
        error: error.message,
      });
    }
  },
  getSchoolAndStudentAndVehicleDetails: async (req, res) => {
    try {
      const { schoolId } = req.query;
      if (!schoolId) {
        return res.status(400).json({
          status: false,
          message: "Please Provide School ID",
        });
      }
      if (!ObjectId.isValid(schoolId)) {
        return res
          .status(400)
          .json({ status: false, message: "Invalid schoolId" });
      } else {
        console.log("valied id");
      }
      if (schoolId) {
        const schoolDetails = await School.aggregate([
          {
            $match: {
              _id: ObjectId.createFromHexString(schoolId),
            },
          },
          {
            $lookup: {
              from: "students",
              let: { schoolId: "$_id" },
              pipeline: [
                {
                  $match: {
                    $expr: {
                      $eq: ["$schoolID", "$$schoolId"],
                    },
                    StudentClass: { $gte: 10 },
                  },
                },

                {
                  $project: {
                    name: 1,
                    enrollNumber: 1,
                    age: 1,
                    StudentClass: 1,
                    mobile: 1,
                    address: 1,
                    vehicleID: 1,
                  },
                },

                {
                  $lookup: {
                    from: "vehicles",
                    let: { dbVehicleDriverId: "$vehicleID" },
                    pipeline: [
                      {
                        $match: {
                          $expr: {
                            $eq: ["$_id", "$$dbVehicleDriverId"],
                          },
                        },
                      },
                      {
                        $project: {
                          name: 1,
                          enroll_Id: 1,
                          vehicleNo: 1,
                          age: 1,
                          mobile: 1,
                          address: 1,
                        },
                      },
                    ],
                    as: "vehicleDriverDetails",
                  },
                },
              ],
              as: "studentDetails",
            },
          },

          {
            $addFields: {
              totalStudents: { $size: "$studentDetails" },
            },
          },
        ]);
        if (schoolDetails.length > 0) {
          return res.status(201).json({
            status: true,
            message: "School Details Get Scucessfully",
            data: schoolDetails,
          });
        } else {
          return res.status(404).json({
            status: false,
            message: "Sorry! No School Found",
          });
        }
      }
    } catch (error) {
      return res.status(500).json({
        status: false,
        message: "Internal Server Error",
        error: error.message,
      });
    }
  },

  // Find the School with the Most Students in Each Class
  getMostStudentsWithEachClass: async (req, res) => {
    try {
      const studentsWithClass = await School.aggregate([
        //Join the students collection with School.
        {
          $lookup: {
            from: "students",
            localField: "_id",
            foreignField: "schoolID",
            as: "studentDetails",
          },
        },
        // Flatten students array to process each student individually
        { $unwind: "$studentDetails" },

        //Group by school and class, counting students per class per school.
        {
          $group: {
            _id: { schoolId: "$_id", class: "$studentDetails.StudentClass" },
            schoolName: { $first: "$schoolName" },
            totalStudents: { $sum: 1 },
          },
        },
        //Sort by the total number of students
        {
          $sort: { totalStudents: -1 },
        },
        // Group by class to find the school with the most students.
        {
          $group: {
            _id: "$_id.class",
            topSchool: { $first: "$schoolName" },
            totalStudents: { $first: "$totalStudents" },
          },
        },
        // Clean up the result to display only relevant fields.
        {
          $project: {
            class: "$_id",
            topSchool: 1,
            totalStudents: 1,
            _id: 0,
          },
        },
      ]);
      if (studentsWithClass.length) {
        return res.status(201).json({
          status: true,
          message: "School Details Get Scucessfully",
          data: studentsWithClass,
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

  // Find Students Without Assigned Vehicles in specific school.
  getStudentWithoutVehicles: async (req, res) => {
    try {
      const { schoolId } = req.query;
      if (!schoolId) {
        return res.status(400).json({
          status: false,
          message: "Please Provide School ID",
        });
      }
      if (!ObjectId.isValid(schoolId)) {
        return res
          .status(400)
          .json({ status: false, message: "Invalid schoolId" });
      } else {
        console.log("valied id");
      }
      const getStudentWithoutVehicles = await School.aggregate([
        {
          $match: { _id: ObjectId.createFromHexString(schoolId) },
        },
        {
          $lookup: {
            from: "students",
            localField: "_id",
            foreignField: "schoolID",
            as: "studentDetalis",
          },
        },

        {
          $unwind: "$studentDetalis",
        },

        {
          $match: {
            "studentDetalis?.vehicleID": { $exists: null },
          },
        },

        {
          $project: {
            _id: 0,
            StudentName: "$studentDetalis.name",
            enrollNumber: "$studentDetalis.enrollNumber",
            class: "$studentDetalis.StudentClass",
            age: "$studentDetalis.age",
            address: "$studentDetalis.address",
          },
        },
        {
          $sort: {
            StudentName: 1,
          },
        },
      ]);
      if (getStudentWithoutVehicles.length) {
        return res.status(201).json({
          status: true,
          message: "School Details Get Scucessfully",
          data: getStudentWithoutVehicles,
          totalStudent: getStudentWithoutVehicles.length,
        });
      } else {
        return res.status(404).json({
          status: false,
          message: "Sorry! No Student Found",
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
  // Find Students Without Assigned Vehicles in specific school also School Details.
  getSchoolAndStudentsWithoutVehicles: async (req, res) => {
    try {
      const { schoolId } = req.query;
      if (!schoolId) {
        return res.status(400).json({
          status: false,
          message: "Please Provide School ID",
        });
      }
      if (!ObjectId.isValid(schoolId)) {
        return res
          .status(400)
          .json({ status: false, message: "Invalid schoolId" });
      } else {
        console.log("valied id");
      }

      const getSchoolAndStudentsWithoutVehicles = await School.aggregate([
        {
          $match: { _id: ObjectId.createFromHexString(schoolId) },
        },
        {
          $lookup: {
            from: "students",
            localField: "_id",
            foreignField: "schoolID",
            as: "studentDetails",
          },
        },
        {
          $addFields: {
            studentsWithoutVehicles: {
              $filter: {
                input: "$studentDetails",
                as: "studentDetail",
                cond: { $eq: ["$$studentDetail.vehicleID", null] },
              },
            },
          },
        },
        {
          $project: {
            _id: 0,
            schoolDetails: {
              schoolName: "$schoolName",
              medium: "$medium",
              address: "$address",
            },
            studentsWithoutVehicles: {
              $map: {
                input: "$studentsWithoutVehicles",
                as: "student",
                in: {
                  StudentName: "$$student.name",
                  enrollNumber: "$$student.enrollNumber",
                  class: "$$student.StudentClass",
                  age: "$$student.age",
                  address: "$$student.address",
                },
              },
            },
          },
        },
        {
          $addFields: {
            studentsWithoutVehicles: {
              $sortArray: {
                input: "$studentsWithoutVehicles",
                sortBy: { StudentName: 1 },
              },
            },
          },
        },
      ]);
      if (getSchoolAndStudentsWithoutVehicles.length > 0) {
        return res.status(201).json({
          status: true,
          message: "School Details Get Scucessfully",
          data: getSchoolAndStudentsWithoutVehicles,
        });
      } else {
        return res.status(404).json({
          status: false,
          message: "Sorry! No Student Found",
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

  //Calculate Average Age of Students by Class in a specipic school
  calculateAgeOfStudens: async (req, res) => {
    try {
      const { schoolId } = req.query;
      if (!schoolId) {
        return res.status(400).json({
          status: false,
          message: "Please Provide School ID",
        });
      }
      if (!ObjectId.isValid(schoolId)) {
        return res
          .status(400)
          .json({ status: false, message: "Invalid schoolId" });
      } else {
        console.log("valied id");
      }
      const calculateAgeOfStudens = await School.aggregate([
        {
          $match: { _id: ObjectId.createFromHexString(schoolId) },
        },
        {
          $lookup: {
            from: "students",
            localField: "_id",
            foreignField: "schoolID",
            as: "studentDetails",
          },
        },
        { $unwind: "$studentDetails" },
        {
          $group: {
            _id: "$studentDetails.StudentClass",
            schoolName: { $first: "$schoolName" },
            averageAge: { $avg: "$studentDetails.age" },
          },
        },
        {
          $sort: { _id: 1 },
        },
      ]);
      if (calculateAgeOfStudens.length > 0) {
        return res.status(201).json({
          status: true,
          message: "School Details Get Scucessfully",
          data: calculateAgeOfStudens,
        });
      } else {
        return res.status(404).json({
          status: false,
          message: "Sorry! No Student Found",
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

export default schoolDetailsController;
