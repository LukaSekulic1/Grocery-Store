const authorizeManager = (req, res, next) => {
  if (req.user.role !== "MANAGER") {
    return res.status(403).json({ message: "You are not authorized to perform this action" });
  }
  next();
}

module.exports = authorizeManager;