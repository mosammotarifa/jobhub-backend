const { ObjectId } = require("mongodb");
const AppError = require("./AppError");

const parseObjectId = (id, label = "ID") => {
  if (!ObjectId.isValid(id)) {
    throw new AppError(`Invalid ${label}`, 400);
  }
  return new ObjectId(id);
};

module.exports = parseObjectId;
