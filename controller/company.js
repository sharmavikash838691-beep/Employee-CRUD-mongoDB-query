import Company from "../model/companyModel.js";

const companyController = {
    createCompany : async(req, res)=>{
        try {
            const {companyName,departments,companySize,mobile,address} = req.body;
            if(!companyName && !departments && !companySize && !mobile && !address){
                return res.status(400).json({
                    status: false,
                    message: "Please Fill all required filed",
                  });
            }
            const isExistCompany = await Company.findOne({ companyName });
            if(!isExistCompany){
                const newCompany = new Company({
                    companyName,
                    departments,
                    companySize,
                    mobile,
                    address,
                  });
                  await newCompany.save();
                  return res.status(201).json({
                    status: true,
                    message: "Company Register",
                    data: newCompany,
                  });
            }else{
                return res.status(200).json({
                    status: true,
                    message: "Company already registerd, Please Enter another name",
                  });
            }
        } catch (error) {
            return res.status(500).json({
                status: false,
                message: "Internal Server Error",
                error: error.message,
              });
        }
    }
}

export default companyController;