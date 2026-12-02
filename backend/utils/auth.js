import jwt from 'jsonwebtoken';

const key = process.env.JWT_SECRET ;

const isLoggedIn = (req) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return false;
  }

  try {
    jwt.verify(token, key);
    return true;
  } catch (err) {
    return false;
  }
}
const middleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, key);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' });
  }
}

const generateToken = (user) => {
  const payload = {
    id: user.id,
    email: user.email,
  };

  return jwt.sign(payload, key, { expiresIn: '365d' });
}


export {middleware, generateToken, isLoggedIn};