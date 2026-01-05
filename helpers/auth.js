const bcrypt = require("bcrypt");

//adding password from user
exports.hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10); //10=medium strength password
  return await bcrypt.hash(password, salt);
};

//checking of password
exports.comparePassword = async (password, hashed) => {
  return await bcrypt.compare(password, hashed);
};
