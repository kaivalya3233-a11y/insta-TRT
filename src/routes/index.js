import express from 'express';
const router = express.Router();

import userRoute from './user.route.js';
import authRoute from './auth.route.js';
import ticketRoute from './ticket.route.js';
import messageRoute from './message.route.js';
/**
 * Function contains Application routes
 *
 * @returns router
 */
const routes = () => {
  router.get('/', (req, res) => {
    res.json('Welcome');
  });
  router.use('/users', userRoute);
  router.use('/auth', authRoute);
  router.use('/ticket', ticketRoute);
  router.use('/message', messageRoute);

  return router;
};

export default routes;
