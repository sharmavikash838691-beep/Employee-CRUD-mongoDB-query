import express from "express";
const router = express.Router();    
import empController from "../controller/employee.js"
import verifyToken from "../middleware/authMiddleware.js";
router.post('/login', empController.employeelogin);
router.get('/CompanyDetails', empController.getEmployeeWithCompanyDetails);
router.get('/getEmployeeBySpecificAge', empController.getEmployeeBySpecificAge);
router.get('/getWorkingEmployeeCompany', empController.getWorkingEmployeeCompany);
router.get('/getEmployeeDetailsBySpecificAge', empController.getEmployeeDetailsBySpecificAge);
router.get('/getLastThreeEmplyeeBySpecifyAge', empController.getLastThreeEmplyeeBySpecifyAge);
router.get('/getCompanyAndEmployeeDetails', empController.getCompanyAndEmployeeDetails);

router.post('/', empController.createEmployee);
router.get('/:id',verifyToken, empController.getEmployeeById);
router.get('/', verifyToken, empController.getAllEmpoyee);
router.put('/:id', empController.updateEmployee);
router.delete('/:id', empController.deleteEmployee);

export default router;      