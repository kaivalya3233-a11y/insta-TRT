import jwt from 'jsonwebtoken';

/**
 * @param {object} payload - The data to be encoded in the token.
 * @returns {string} The generated JWT token.
 */
export const generateToken = (payload) => {
  /**** Generate a token with a 1-week expiration ****/
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: '1w'
  });
  /**** End of token generation ****/
};