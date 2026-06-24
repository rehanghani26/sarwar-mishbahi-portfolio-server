export const setFolder = (folder) => (req, res, next) => {
  req.folder = folder;
  next();
};