const express = require("express");
const {
  registerUser,
  login,
  getUserData,
  getAllUsers,
  updateProfile,
  requestLoan,
  getLoans,
  handleUpdateImage,
  getTransactions,
  updateDate,
  handleVerifyEmail,
  ResetPassword,
  handleDeposit,
  updateCrypto,
  setCrypto,
  getAllLoans,
  rejectLoan,
  approveLoan,
  approveUser,
  suspendUser,
  unsuspendUser,
  getAllDeposit,
  approveKYC,
  rejectKYC,
  uploadKYC,
  upDateRole,
} = require("../controllers/userController.js");

const user = express.Router();

user.post("/register", registerUser);
user.post("/login", login);
user.post("/getuserdata", getUserData);
user.get("/getallusers", getAllUsers);
user.post("/updateprofile", updateProfile);
user.post("/requestloan", requestLoan);
user.post("/getloans", getLoans);
user.post("/updateimage", handleUpdateImage);
user.post("/gettransactions", getTransactions);
user.post("/updatedate", updateDate);
user.post("/handleverifyemail", handleVerifyEmail);
user.post("/resetpassword", ResetPassword);
user.post("/deposit", handleDeposit);
user.post("/updatecrypto", updateCrypto);
user.post("/setcrypto", setCrypto);
user.get("/getallloans", getAllLoans);
user.post("/rejectloan", rejectLoan);
user.post("/approveloan", approveLoan);
user.post("/approveuser", approveUser);
user.post("/suspenduser", suspendUser);
user.post("/unsuspenduser", unsuspendUser);
user.post("/getalldeposit", getAllDeposit);
user.post("/approvekyc", approveKYC);
user.post("/rejectkyc", rejectKYC);
user.post("/uploadkyc", uploadKYC);
user.post("/updaterole", upDateRole);

module.exports = user;
