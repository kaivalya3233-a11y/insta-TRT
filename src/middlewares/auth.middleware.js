import HttpStatus from 'http-status-codes';
import jwt from 'jsonwebtoken';
import models from '../models/index.js';

const { User } = models;

export const userAuth = async (req, res, next) => {

  console.log("In userAuth middleware");
  /**** List of public routes that don't require authentication ****/
  const publicRoutes = [
    '/api/v1/auth/login',
    '/api/v1/auth/register',
    '/api/v1/auth/forgot',
    '/api/v1/'
  ];

  /**** Check if the current request URL is in the public routes array ****/
  if (publicRoutes.includes(req.originalUrl)) {
    return next();
  }

  if (req.headers.upgrade && req.headers.upgrade.toLowerCase() === 'websocket') {
    return next();
  }

  try {
    /**** Extract token from headers ****/
    let bearerToken = req.header('Authorization');
    if (!bearerToken)
      throw {
        code: HttpStatus.BAD_REQUEST,
        message: 'Authorization token is required'
      };
    bearerToken = bearerToken.split(' ')[1];

    /**** Verify token and find user ****/
    const decoded = jwt.verify(bearerToken, process.env.JWT_SECRET);
    const user = await User.findByPk(decoded.id);

    if (!user) {
      throw {
        code: HttpStatus.UNAUTHORIZED,
        message: 'Authentication failed: User not found'
      };
    }

    /**** Attach user to the request object ****/
    req.user = user;
    next();
  } catch (error) {
    res.status(error.code || 500).json({
      status: error.code || 500,
      message: error.message || 'Internal Server Error'
    });
  }
};

export const authorize = (roles = []) => {
  /**** roles can be a single string or an array of strings ****/
  if (typeof roles === 'string') {
    roles = [roles];
  }

  return (req, res, next) => {
    /**** Check if a user object exists on the request ****/
    console.log("In authorize middleware for roles:", roles);
    console.log("User in request:", req.user);
    if (!req.user || !req.user.role) {
      return res.status(401).json({ message: 'Unauthorized: User role not found' });
    }

    /**** Check if the user's role is in the allowed roles array ****/
    if (roles.length && !roles.includes(req.user.role)) {
      /**** If the role is not allowed, send a 403 Forbidden response ****/
      return res.status(403).json({ message: 'Forbidden: You do not have the required permissions' });
    }

    /**** If the user is authorized, proceed to the next middleware or route handler ****/
    next();
  };
};


