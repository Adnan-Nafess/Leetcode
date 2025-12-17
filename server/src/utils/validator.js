const validator = require("validator");

const validate = (data) => {
  const mandatoryFields = ["firstName", "emailId", "password"];

  const hasAllMandatoryFields = mandatoryFields.every(
    (field) => Object.keys(data).includes(field)
  );

  if (!hasAllMandatoryFields) {
    throw new Error("Some mandatory fields are missing");
  }

  if (!validator.isEmail(data.emailId)) {
    throw new Error("Invalid email");
  }

  if (!validator.isStrongPassword(data.password)) {
    throw new Error("Weak password");
  }
};

module.exports = validate;
