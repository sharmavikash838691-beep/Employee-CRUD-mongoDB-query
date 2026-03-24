import JWT from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();
function verifyToken(req, res, next) {
  console.log("secrea--->", process.env.SECRET_KEY);
  const token = req.header("authorization")?.split(" ")[1];
  //   const token = authHeader.split(" ")[1];
  console.log("token", token);
  if (!token) {
    return res.status(401).json({ status: false, error: "Access denied" });
  }
  try {
    const decodedToken = JWT.verify(token, process.env.SECRET_KEY);
    req.empId = decodedToken.empId;
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ error: "Token expired" });
    }
    console.log(error.name);
    res.status(401).json({ error: "Invalid token" });
  }
}
export default verifyToken;
