const UserModel = (sequelize, DataTypes) => {
  const User = sequelize.define("user", {
    id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true,
      autoIncrement: true,
    },
    firstName: { type: DataTypes.STRING, allowNull: false },
    secondName: { type: DataTypes.STRING, allowNull: false },
    gender: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false },
    phone: { type: DataTypes.STRING, allowNull: false },
    btc: { type: DataTypes.STRING },
    eth: { type: DataTypes.STRING },
    kycStatus: { type: DataTypes.STRING },
    
    // Store each half of the KYC document as separate fields
    kycTopHalf: {
      type: DataTypes.TEXT('long'), // For the top half of the KYC image
      allowNull: true,
    },
    kycBottomHalf: {
      type: DataTypes.TEXT('long'), // For the bottom half of the KYC image
      allowNull: true,
    },

    password: { type: DataTypes.STRING, allowNull: false },
    dob: { type: DataTypes.STRING, allowNull: false },
    homeAddress: { type: DataTypes.STRING, allowNull: false },
    city: { type: DataTypes.STRING, allowNull: false },
    state: { type: DataTypes.STRING, allowNull: false },
    zipCode: { type: DataTypes.STRING, allowNull: false },
    country: { type: DataTypes.STRING, allowNull: false },
    accountType: { type: DataTypes.STRING, allowNull: false },
    accountNumber: { type: DataTypes.STRING, allowNull: false },
    totalBalance: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0.00,
    },
    role: { type: DataTypes.STRING, allowNull: false, defaultValue: "user" },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "pending",
    },
    profilePicture: {
      type: DataTypes.TEXT, 
      defaultValue: "https://cdn-icons-png.flaticon.com/512/727/727399.png",
    },
  }, {
    timestamps: true, 
  });

  return User;
};

module.exports = UserModel;
