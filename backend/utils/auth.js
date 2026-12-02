import jwt from "jsonwebtoken";

const key = process.env.JWT_SECRET;

const isLoggedIn = (req) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return false;
  }

  try {
    jwt.verify(token, key);
    return true;
  } catch (err) {
    return false;
  }
};
const middleware = (req, res, next) => {
  const authorization = req.headers.authorization;
  const bearerToken = authorization?.startsWith("Bearer ")
    ? authorization.slice(7)
    : null;
  const token = req.cookies?.token || req.cookies?.Token || bearerToken;

  if (!token) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const decoded = jwt.verify(token, key);

    req.user = decoded;

    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

const generateToken = (user) => {
  const payload = {
    id: user.id,
    email: user.email,
    role: user.role,
  };

  return jwt.sign(payload, key, { expiresIn: "365d" });
};

export { middleware, generateToken, isLoggedIn };
