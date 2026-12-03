import jwt from "jsonwebtoken";

const isLoggedIn = (req, res) => {
  const key = process.env.JWT_SECRET;
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({ message: `unauthorized ${err.message}` });
  }

  try {
    jwt.verify(token, key);
    return res.status(200).json({ message: "Your Logged in" });
  } catch (err) {
    return res.status(401).json({ message: `unauthorized ${err.message}` });
  }
};
const middleware = (req, res, next) => {
  const key = process.env.JWT_SECRET;
  const token = req.cookies.token;
  console.log("Token from cookies:", token); // Debugging line
  if (!token) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const decoded = jwt.verify(token, key);

    req.user = decoded;
    console.log(req.user);

    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

const generateToken = (user) => {
  const key = process.env.JWT_SECRET;
  const payload = {
    id: user.id,
    name: user.name,
    role: user.role,
  };

  return jwt.sign(payload, key, { expiresIn: "365d" });
};

export { middleware, generateToken, isLoggedIn };
