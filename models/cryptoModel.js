const CryptoModel = (sequelize, Datatypes) => {
  const Crypto = sequelize.define("crypto", {
    id: {
      type: Datatypes.INTEGER,
      allowNull: false,
      primaryKey: true,
      autoIncrement: true,
    },
    email: { type: Datatypes.STRING, defaultValue: "", allowNull: false },
    btc: { type: Datatypes.STRING, defaultValue: "", allowNull: false },
    eth: { type: Datatypes.STRING, defaultValue: "", allowNull: false },
    usdt: { type: Datatypes.STRING, defaultValue: "", allowNull: false },
    createdAt: { type: Datatypes.DATE, defaultValue: Datatypes.NOW },
  });

  return Crypto;
};

module.exports = CryptoModel;
