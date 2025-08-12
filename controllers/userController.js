const db = require("../models");
const crypto = require("crypto");
const nodemailer = require("nodemailer");
const validator = require("validator");

//Models
const User = db.users;
const Transaction = db.transactions;
const Loan = db.loans;
const Deposit = db.deposits;
const CryptoDeposit = db.cryptoDeposit;

function capitalizeFirstLetter(string) {
  return string.charAt(0).toUpperCase() + string.slice(1);
}

// ================= HANDLE REGISTER NEW USER =====================================
const registerUser = async (req, res) => {
  try {
    let {
      firstName,
      secondName,
      email,
      gender,
      phone,
      profilePicture,
      dob,
      homeAddress,
      city,
      state,
      zipCode,
      country,
      accountType,
      password,
      btc,
      eth,
      kyc,
    } = req.body;

    firstName = firstName ? validator.trim(validator.escape(firstName)) : "";
    secondName = secondName ? validator.trim(validator.escape(secondName)) : "";
    email = email ? validator.normalizeEmail(email) : "";
    phone = phone ? validator.trim(phone) : "";
    homeAddress = homeAddress
      ? validator.trim(validator.escape(homeAddress))
      : "";
    city = city ? validator.trim(validator.escape(city)) : "";
    state = state ? validator.trim(validator.escape(state)) : "";
    country = country ? validator.trim(validator.escape(country)) : "";
    gender = gender ? validator.trim(gender.toLowerCase()) : "";
    accountType = accountType ? validator.trim(accountType.toLowerCase()) : "";
    zipCode = zipCode ? validator.trim(zipCode) : "";
    btc = btc ? btc.trim() : "";
    eth = eth ? eth.trim() : "";

    if (!validator.isEmail(email)) {
      return res.status(400).json({ error: "Invalid email format" });
    }

    if (!validator.isMobilePhone(phone, "any")) {
      return res.status(400).json({ error: "Invalid phone number" });
    }

    if (!validator.isStrongPassword(password, { minLength: 8 })) {
      return res.status(400).json({
        error: "Password must be at least 8 characters long and strong",
      });
    }

    if (!validator.isIn(gender, ["male", "female", "other"])) {
      return res.status(400).json({ error: "Invalid gender" });
    }

    if (!validator.isIn(accountType, ["savings", "current", "business"])) {
      return res.status(400).json({ error: "Invalid account type" });
    }

    if (!validator.isNumeric(zipCode)) {
      return res.status(400).json({ error: "ZIP code must be numeric" });
    }

    function generateRandom10DigitNumber() {
      return Math.floor(1000000000 + Math.random() * 9000000000).toString();
    }

    function generateRandomSixDigit() {
      return Math.floor(100000 + Math.random() * 900000);
    }

    const accountNumber = generateRandom10DigitNumber();
    const code = generateRandomSixDigit();

    const verificationTemplate = `
          <h2>Welcome to OptimaHoldin, ${
            firstName.charAt(0).toUpperCase() + firstName.slice(1)
          }!</h2>
          
          <p>We’re thrilled to have you on board. Your new OptimaHoldin account opens the door to a secure and seamless banking experience designed to help you manage, grow, and invest your wealth with confidence.</p>

          <p>At OptimaHoldin, we prioritize financial stability, reliability, and long-term growth while also providing opportunities for swift wealth accumulation. Your financial journey starts here, and we're committed to supporting you every step of the way.</p>

          <p>If you ever have questions or need assistance, our support team is always ready to help at <strong>support@optimaholdin.com</strong>.</p>

          <p>Welcome aboard!</p>

          <p>Best Regards,</p>
          <strong>OptimaHoldin Team</strong>
    `;

    const existingUser = await User.findOne({ where: { email } });

    if (existingUser) {
      return res.status(409).json({ error: "Email already exists" });
    }

    const newUser = await User.create({
      firstName,
      secondName,
      gender,
      email,
      phone,
      dob,
      homeAddress,
      country,
      state,
      city,
      zipCode,
      accountType,
      accountNumber,
      password,
      profilePicture,
      btc,
      eth,
      kyc,
      kycStatus: "none",
    });

    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      host: process.env.EMAIL_PORT,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        host: process.env.EMAIL_PASSWORD,
      },
    });

    await transporter.sendMail({
      from: `"${process.env.EMAIL_SENDER}" <${process.env.EMAIL_SENDER_ADDRESS}>`,
      to: email,
      subject: "Welcome to OptimaHoldin",
      html: verificationTemplate,
    });

    return res.status(200).json({
      profile: newUser,
      code,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// ================= HANDLE VERIFY EMAIL ============================================

const handleVerifyEmail = async (req, res) => {
  const { email } = req.body;

  function generateRandomSixDigit() {
    return Math.floor(100000 + Math.random() * 900000);
  }

  const code = generateRandomSixDigit();

  const verificationTemplate = `
    <h2>Your email confirmation code</h2>
    <span>Hi,</span>
    <p>To help us confirm your identity on OptimaHoldin, we need to verify your email address.</p>
    <p>This code can only be used once. If you didn't request a code, please ignore this email. Never share this code with anyone else.</p>
    <div style="text-align: center">
      <h4>Your email confirmation code</h4>
      <h3 style="letter-spacing: 3px">${code}</h3>
    </div>
    <span>Thanks,</span><br>
    <span>The OptimaHoldin Team</span>
  `;

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      host: process.env.EMAIL_PORT,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        host: process.env.EMAIL_PASSWORD,
      },
    });

    const info = await transporter.sendMail({
      from: `"${process.env.EMAIL_SENDER}" <${process.env.EMAIL_SENDER_ADDRESS}>`, 
      to: `${email}`, 
      subject: "Your email confirmation code", 
      text: "", 
      html: verificationTemplate, 
    });

    console.log("Message sent: %s", info.messageId);

    // Only send the code back if the email was sent successfully
    if (info.messageId) {
      return res.status(200).json({ email, code });
    } else {
      throw new Error("Error sending email");
    }
  } catch (error) {
    console.error("Error sending email:", error);
    return res.status(500).json({ msg: error.message });
  }
};

// ================= HANDLE USER LOGIN ============================================
const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    // ---------- Check if user exist  --------------------
    const user = await User.findOne({ where: { email: email } });

    if (user === null) throw new Error("Invalid credentials");

    // ---------- Verify password --------------------
    if (password === user.password) {
      const transactions = await Transaction.findAll({
        where: { email: email },
      });

      const cryptoDeposit = await CryptoDeposit.findOne({
        where: { email: "info@optimaholdin.com" },
      });

      const responseData = {
        profile: user,
        transactions: transactions.reverse(),
        crypto: cryptoDeposit,
      };

      res.status(200).json(responseData);
    } else {
      throw new Error("Invalid credentials");
    }
  } catch (error) {
    res.status(409).json({ msg: error.message });
  }
};

// ================= HANDLE UPDATE USER DATA =======================================
const updateProfile = async (req, res) => {
  const { email, totalBalance, status, kyc, profilePicture } = req.body;

  try {
    const user = await User.findOne({ where: { email: email } });
    (user.totalBalance = totalBalance ? totalBalance : user.totalBalance),
      (user.status = status ? status : user.status),
      (user.kyc = kyc ? kyc : user.kyc);
    user.profilePicture = profilePicture ? profilePicture : user.profilePicture;
    await user.save();

    res.status(200).json(user);
  } catch (error) {
    res.json({ msg: error.message });
  }
};

// ================= HANDLE UPDATE USER Picture =======================================
const handleUpdateImage = async (req, res) => {
  const { email, profilePicture } = req.body;

  try {
    const user = await User.findOne({ where: { email: email } });
    user.profilePicture = profilePicture ? profilePicture : user.profilePicture;
    user.save();

    res.status(200).json(user);
  } catch (error) {
    res.json({ msg: error.message });
  }
};

// ================= HANDLE CHANGE PASSWORD ========================================
const changePassword = async (req, res) => {
  const { _id, oldPassword, newPassword } = req.body;
  const user = await User.findOne({ where: { id: _id } });

  try {
    if (oldPassword === user.password) {
      user.password = newPassword;
      user.save();

      res.status(200).json("Password changed successfully");
    } else {
      throw new Error("Old password is incorrect");
    }
  } catch (error) {
    res.json({ msg: error.message });
  }
};

// ================= HANDLE RESET PASSWORD ========================================

const ResetPassword = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ where: { email } });

    const currentDate = new Date();

    const resetTemplate = `
    <h2>Password Reset</h2>
    <span>Dear ${capitalizeFirstLetter(
      user?.firstName
    )} ${capitalizeFirstLetter(user?.secondName)}</span>
    <p> You successfully reset your password on ${currentDate} </p>

    <p> If you didn't initiate this action, please contact our 24/7 contact center immediately by sending an email to support@optimaholdin.com </p>

    <p> Thank you for choosing OptimaHoldin </p>
  `;

    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    user.password = password;
    await user.save();

    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      host: process.env.EMAIL_PORT,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        host: process.env.EMAIL_PASSWORD,
      },
    });

    const info = await transporter.sendMail({
      from: `"${process.env.EMAIL_SENDER}" <${process.env.EMAIL_SENDER_ADDRESS}>`,
      to: `${email}`,
      subject: "Your email confirmation code",
      text: "",
      html: resetTemplate,
    });

    console.log("Message sent: %s", info.messageId);

    res.status(200).json("Password changed successfully");
  } catch (error) {
    console.error("Error resetting password:", error);
    res.status(500).json({ msg: error.message });
  }
};

// ================= HANDLE FETCH USER DATA ========================================
const getUserData = async (req, res) => {
  const { email } = req.body;

  const updatedUser = await User.findOne({
    where: { email: email },
  });

  const transactions = await Transaction.findAll({
    where: { email: email },
  });

  const cryptoDeposit = await CryptoDeposit.findOne({
    where: { email: "info@optimaholdin.com" },
  });

  res.status(200).json({
    profile: updatedUser,
    crypto: cryptoDeposit,
    transactions: transactions.reverse(),
  });
};

// ================= HANDLE FETCH USER TRANSACTIONS ================================
const getTransactions = async (req, res) => {
  const { email } = req.body;

  const transactions = await Transaction.findAll({
    where: { email: email },
  });

  res.status(200).json(transactions.reverse());
};

// ================= HANDLE UPDATE USER TRANSACTIONS ================================
const updateDate = async (req, res) => {
  const { email, referenceId, date, type, amount, status } = req.body;

  const dateInstance = date ? new Date(date) : null;

  const user = await User.findOne({
    where: { email: email },
  });

  const updatedTransaction = await Transaction.findOne({
    where: { referenceId: referenceId },
  });

  if (!updatedTransaction) {
    return res.status(404).json({ error: "Transaction not found" });
  }

  if (dateInstance) updatedTransaction.date = dateInstance;
  if (type) updatedTransaction.type = type;
  if (amount) updatedTransaction.amount = amount;
  if (status) {
    updatedTransaction.status = status;
    if (status === "declined") {
      user.totalBalance = parseFloat(user.totalBalance) + parseFloat(amount);
      await user.save();
    }
  }

  await updatedTransaction.save();

  const transactions = await Transaction.findAll({
    where: { email: email },
  });

  res.status(200).json(transactions.reverse());
};

// ================= HANDLE FETCH ALL USERS  ========================================
const getAllUsers = async (req, res) => {
  const users = await User.findAll();
  res.status(200).json(users.reverse());
};

// ================= HANDLE REQUEST LOAN ========================================
const requestLoan = async (req, res) => {
  const {
    email,
    amount,
    type,
    reason,
    duration,
    PIN,
    interestRate,
    interest,
    totalRepayment,
    frontTop,
    frontBottom,
    backTop,
    backBottom,
    proofOfIncomeTop,
    proofOfIncomeBottom,
  } = req.body;
  const currentDate = new Date();

  try {
    const user = await User.findOne({ where: { email } });

    const newLoan = await Loan.create({
      referenceId: crypto.randomBytes(10).toString("hex"),
      amount: amount,
      type: type ? type.toString().toLowerCase() : "",
      email: email ? email.toString().toLowerCase() : "",
      reason: reason ? reason.toString().toLowerCase() : "",
      duration: duration ? duration.toString().toLowerCase() : "",
      PIN: PIN ? PIN.toString().toLowerCase() : "",
      interestRate: interestRate ? interestRate.toString().toLowerCase() : "",
      interest: interest ? interest.toString().toLowerCase() : "",
      totalRepayment: totalRepayment
        ? totalRepayment.toString().toLowerCase()
        : "",
      frontTop: frontTop,
      frontBottom: frontBottom,
      backTop: backTop,
      backBottom: backBottom,
      proofOfIncomeTop: proofOfIncomeTop,
      proofOfIncomeBottom: proofOfIncomeBottom,
    });

    const resetTemplate = `
    <h2>Loan Request</h2>
    <span>Dear ${capitalizeFirstLetter(
      user?.firstName
    )} ${capitalizeFirstLetter(user?.secondName)}</span>
    <p> You have Requested a ${type} loan of $${amount} on ${currentDate} </p>
    <p/> Please be patient while we review and process your request </p>

    <p> If you didn't initiate this action, please contact our 24/7 contact center immediately by sending an email to support@optimaholdin.com </p>

    <p> Thank you for choosing OptimaHoldin </p>
  `;

    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      host: process.env.EMAIL_PORT,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        host: process.env.EMAIL_PASSWORD,
      },
    });

    const info = await transporter.sendMail({
      from: `"${process.env.EMAIL_SENDER}" <${process.env.EMAIL_SENDER_ADDRESS}>`, 
      to: `${email}`, 
      subject: "Your email confirmation code", 
      text: "", 
      html: resetTemplate, 
    });

    // Only send the code back if the email was sent successfully
    if (info.messageId) {
      res.status(200).json(newLoan);
    } else {
      throw new Error("Error sending email");
    }
  } catch (error) {
    res.status(409).json({ msg: error.message });
  }
};

// ================= GET A USER LOAN REQUESTS ====================================
const getLoans = async (req, res) => {
  const { email } = req.body;

  try {
    const loans = await Loan.findAll({ where: { email: email } });

    res.status(200).json(loans.reverse());
  } catch (error) {
    res.status(409).json({ msg: error.message });
  }
};

// ================= HANDLE DEPOSIT====================================
const handleDeposit = async (req, res) => {
  const { email, amount, proof } = req.body;

  try {
    const user = await User.findOne({ where: { email } });

    const currentDate = new Date();

    const resetTemplate = `
    <h2>Deposit Notification</h2>
    <span>Dear ${capitalizeFirstLetter(
      user?.firstName
    )} ${capitalizeFirstLetter(user?.secondName)}</span>
    <p>You have successfully made a deposit of $${amount.toLocaleString(
      ""
    )} to your account on ${currentDate}.</p>
    <p>Please be patient while we review and process your transaction.</p>


    <p> Thank you for choosing OptimaHoldin </p>
  `;

    const deposit = await Deposit.create({
      referenceId: crypto.randomBytes(10).toString("hex"),
      email: email.toString().toLowerCase(),
      amount: Number(amount),
      proof: proof,
    });

    if (!deposit) {
      return res.status(404).json({ msg: "Something went wrong" });
    }

    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      host: process.env.EMAIL_PORT,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        host: process.env.EMAIL_PASSWORD,
      },
    });

    const info = await transporter.sendMail({
      from: `"${process.env.EMAIL_SENDER}" <${process.env.EMAIL_SENDER_ADDRESS}>`, 
      to: `${email}`, 
      subject: "Your email confirmation code", 
      text: "", 
      html: resetTemplate, 
    });

    console.log("Message sent: %s", info.messageId);

    res.status(200).json({ msg: "Deposit under review" });
  } catch (error) {
    res.status(409).json({ msg: error.message });
  }
};

// ================= HANDLE CREATE CRYPTO ==================================
const updateCrypto = async (req, res) => {
  const { email, btc, eth, usdt } = req.body;

  try {
    const user = await CryptoDeposit.create({
      email: email,
      btc: btc,
      eth: eth,
      usdt: usdt,
    });

    res.status(200).json(user);
  } catch (error) {
    res.status(409).json({ msg: error.message });
  }
};
// ================= HANDLE UPDATE CRYPTO ==================================
const setCrypto = async (req, res) => {
  const { email, btc, eth, usdt } = req.body;

  const existCrypto = await CryptoDeposit.findOne({
    where: { email: email },
  });

  try {
    if (existCrypto) {
      existCrypto.btc = btc ? btc : existCrypto.btc;
      existCrypto.eth = eth ? eth : existCrypto.eth;
      existCrypto.usdt = usdt ? usdt : existCrypto.usdt;
      await existCrypto.save();
    } else {
      await CryptoDeposit.create({
        email: "info@optimaholdin.com",
        btc: btc,
        eth: eth,
        usdt: usdt,
      });
    }

    res.status(200).json(existCrypto);
  } catch (error) {
    res.status(409).json({ msg: error.message });
  }
};

// ================= HANDLE GET ALL LOANS ==================================
const getAllLoans = async (req, res) => {
  try {
    const loans = await Loan.findAll();
    res.status(200).json(loans.reverse());
  } catch (error) {
    console.log(error);
  }
};

// ================= HANDLE HANDLE REJECT LOAN ===============================
const rejectLoan = async (req, res) => {
  const { referenceId, status, email } = req.body;
  const verificationTemplate = `
  <h2> Loan Application Status</h2>
  <span>Dear Applicant,</span>
  <p>Thank you for your recent loan application with OptimaHoldin. After careful review, we regret to inform you that we are unable to approve your request at this time due to your current credit history, income level.</p>

  <p>If you have any questions or would like further details, please contact us at support@optimaholdin.com. We appreciate your interest and hope to assist you in the future.</p>
 
  <span>Thanks,</span><br>
  <span>The OptimaHoldin Team</span>
`;

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      host: process.env.EMAIL_PORT,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        host: process.env.EMAIL_PASSWORD,
      },
    });

    const info = await transporter.sendMail({
      from: `"${process.env.EMAIL_SENDER}" <${process.env.EMAIL_SENDER_ADDRESS}>`, 
      to: `${email}`, 
      subject: "Your email confirmation code", 
      text: "", 
      html: verificationTemplate, 
    });

    const loan = await Loan.findOne({ where: { referenceId: referenceId } });
    loan.status = status;
    await loan.save();

    const allLoans = await Loan.findAll();

    if (info.messageId) {
      res.status(200).json(allLoans.reverse());
    } else {
      throw new Error("Error sending email");
    }
  } catch (error) {
    console.log(error);
  }
};

// ================= HANDLE HANDLE APPROVE LOAN ===============================
const approveLoan = async (req, res) => {
  const { referenceId, status, email, amount, duration } = req.body;
  const verificationTemplate = `
  <h2> Loan Application Status</h2>
  <span>Dear Applicant,</span>
  <p>We are pleased to inform you that your loan application with OptimaHoldin has been approved for the amount of $${amount} with a repayment period of ${duration}(s).</p>

  <p>If you have any questions or would like further details, please contact us at support@optimaholdin.com. We appreciate your interest and hope to assist you in the future.</p>
 
  <span>Thanks,</span><br>
  <span>The OptimaHoldin Team</span>
`;

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      host: process.env.EMAIL_PORT,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        host: process.env.EMAIL_PASSWORD,
      },
    });

    const info = await transporter.sendMail({
      from: `"${process.env.EMAIL_SENDER}" <${process.env.EMAIL_SENDER_ADDRESS}>`, 
      to: `${email}`, 
      subject: "Your email confirmation code", 
      text: "", 
      html: verificationTemplate, 
    });
    const user = await User.findOne({ where: { email: email } });
    user.totalBalance = parseInt(user.totalBalance) + parseInt(amount);
    await user.save();

    const loan = await Loan.findOne({ where: { referenceId: referenceId } });
    loan.status = status;
    await loan.save();

    const allLoans = await Loan.findAll();

    if (info.messageId) {
      res.status(200).json(allLoans.reverse());
    } else {
      throw new Error("Error sending email");
    }
  } catch (error) {
    console.log(error);
  }
};

// ================= HANDLE APPROVE USER ===============================
const approveUser = async (req, res) => {
  const { email, status } = req.body;

  const verificationTemplate = `
  <h2> Registration Approved </h2>
  <span>Hi,</span>
  <p>We are excited to inform you that your registration with OptimaHoldin has been approved! You can now access your account and enjoy our services.</p>

  <p>If you have any questions or need assistance, please feel free to reach out to us at support@optimaholdin.com.</p>
  <p> Welcome aboard! </p>
 
  <span>Thanks,</span><br>
  <span>The OptimaHoldin Team</span>
`;

  try {
    const user = await User.findOne({ where: { email: email } });
    user.status = status;
    await user.save();

    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      host: process.env.EMAIL_PORT,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        host: process.env.EMAIL_PASSWORD,
      },
    });

    const info = await transporter.sendMail({
      from: `"${process.env.EMAIL_SENDER}" <${process.env.EMAIL_SENDER_ADDRESS}>`, 
      to: `${email}`, 
      subject: "Your email confirmation code", 
      text: "", 
      html: verificationTemplate, 
    });

    if (info.messageId) {
      res.status(200).json(user);
    } else {
      throw new Error("Error sending email");
    }
  } catch (error) {
    res.status(409).json({ msg: error.message });
  }
};

// ================= HANDLE SUSPEND USER ===============================
const suspendUser = async (req, res) => {
  const { email, status } = req.body;

  try {
    const user = await User.findOne({ where: { email: email } });
    user.status = status;
    await user.save();

    res.status(200).json(user);
  } catch (error) {
    res.status(409).json({ msg: error.message });
  }
};
// ================= HANDLE UNSUSPEND USER ===============================
const unsuspendUser = async (req, res) => {
  const { email, status } = req.body;

  try {
    const user = await User.findOne({ where: { email: email } });
    user.status = status;
    await user.save();

    res.status(200).json(user);
  } catch (error) {
    res.status(409).json({ msg: error.message });
  }
};

// ================= HANDLE GET ALL LOANS ==================================
const getAllDeposit = async (req, res) => {
  const { email } = req.body;

  try {
    const deposits = await Deposit.findAll({ where: { email: email } });
    res.status(200).json(deposits.reverse());
  } catch (error) {
    console.log(error);
  }
};

// ================= HANDLE UPLOAD KYC ===============================
const uploadKYC = async (req, res) => {
  const { email, kycBottom, kycTop } = req.body;

  try {
    const user = await User.findOne({ where: { email: email } });
    user.kycTopHalf = kycTop;
    user.kycBottomHalf = kycBottom;
    user.kycStatus = "pending";
    await user.save();

    const verificationTemplate = `
    <h2>  KYC Documents Uploaded Successfully</h2>
    <span> Dear ${capitalizeFirstLetter(
      user.firstName
    )} ${capitalizeFirstLetter(user.secondName)} </span>
    <p>We are pleased to inform you that your KYC documents have been uploaded successfully. Our team will now begin the verification process, which typically takes over 24 hours</p>
  
    <p>You will receive a notification once the verification is complete. If you have any questions in the meantime, please feel free to contact us at support@optimaholdin.com</p>
   
    <span>Thank you for your cooperation.</span><br>
    <span>The OptimaHoldin Team</span>
  `;

    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      host: process.env.EMAIL_PORT,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        host: process.env.EMAIL_PASSWORD,
      },
    });

    const info = await transporter.sendMail({
      from: `"${process.env.EMAIL_SENDER}" <${process.env.EMAIL_SENDER_ADDRESS}>`, 
      to: `${email}`, 
      subject: "Your email confirmation code", 
      text: "", 
      html: verificationTemplate, 
    });

    if (info.messageId) {
      res.status(200).json(user);
    } else {
      throw new Error("Error sending email");
    }
  } catch (error) {
    res.status(409).json({ msg: error.message });
  }
};

// ================= HANDLE APPROVE USER ===============================
const approveKYC = async (req, res) => {
  const { email, status } = req.body;

  try {
    const user = await User.findOne({ where: { email: email } });
    user.kycStatus = status;
    await user.save();

    const verificationTemplate = `
    <h2> KYC Verification Approved</h2>
    <span> Dear ${capitalizeFirstLetter(
      user.firstName
    )} ${capitalizeFirstLetter(user.secondName)} </span>
    <p>We are pleased to inform you that your KYC verification for your account with OptimaHoldin has been successfully approved. Your account is now fully activated, and you can enjoy uninterrupted access to all our services.</p>
  
    <p>If you have any questions or need assistance, please feel free to reach out to us at support@optimaholdin.com.</p>
    <p> Welcome aboard! </p>
   
    <span>Thanks,</span><br>
    <span>The OptimaHoldin Team</span>
  `;

    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      host: process.env.EMAIL_PORT,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        host: process.env.EMAIL_PASSWORD,
      },
    });

    const info = await transporter.sendMail({
      from: `"${process.env.EMAIL_SENDER}" <${process.env.EMAIL_SENDER_ADDRESS}>`, 
      to: `${email}`, 
      subject: "Your email confirmation code", 
      text: "", 
      html: verificationTemplate, 
    });

    if (info.messageId) {
      res.status(200).json(user);
    } else {
      throw new Error("Error sending email");
    }
  } catch (error) {
    res.status(409).json({ msg: error.message });
  }
};

// ================= HANDLE Reject USER ===============================
const rejectKYC = async (req, res) => {
  const { email, status } = req.body;

  try {
    const user = await User.findOne({ where: { email: email } });
    user.kycStatus = status;
    await user.save();

    const verificationTemplate = `
    <h2> KYC Verification Unsuccessful</h2>
    <span> Dear ${user.firstName} ${user.secondName} </span>
    <p> Thank you for submitting your KYC documents to OptimaHoldin. After reviewing your information, we regret to inform you that your KYC verification was not successful.</p>
  
    <p>To proceed with your account activation, please resubmit your KYC documents with the necessary corrections. You can do so by logging into your account and following the instructions provided.</p>
    <p> If you have any questions or need further assistance, please feel free to contact us at support@optimaholdin.com </p>
   
    <span>Thank you for your cooperation.</span><br>
    <span>The OptimaHoldin Team</span>
  `;

    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      host: process.env.EMAIL_PORT,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        host: process.env.EMAIL_PASSWORD,
      },
    });

    const info = await transporter.sendMail({
      from: `"${process.env.EMAIL_SENDER}" <${process.env.EMAIL_SENDER_ADDRESS}>`, 
      to: `${email}`, 
      subject: "Your email confirmation code", 
      text: "", 
      html: verificationTemplate, 
    });

    if (info.messageId) {
      res.status(200).json(user);
    } else {
      throw new Error("Error sending email");
    }
  } catch (error) {
    res.status(409).json({ msg: error.message });
  }
};

// ================= HANDLE UPDATE USER ROLE ===============================
const upDateRole = async (req, res) => {
  const { email, role } = req.body;

  try {
    const user = await User.findOne({ where: { email: email } });
    user.role = role;
    await user.save();

    res.status(200).json(user);
  } catch (error) {
    res.status(409).json({ msg: error.message });
  }
};

module.exports = {
  registerUser,
  login,
  updateProfile,
  changePassword,
  getUserData,
  getAllUsers,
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
};
