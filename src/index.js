import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import http from 'http';

import routes from './routes/index.js';
import {
  appErrorHandler,
  genericErrorHandler,
  notFound
} from './middlewares/error.middleware.js';
import logger, { logStream } from './config/logger.js';

import morgan from 'morgan';
import { userAuth } from './middlewares/auth.middleware.js';
import { initializeWebSocket } from './utils/websocket.js';

const app = express();
const host = process.env.APP_HOST;
const port = process.env.APP_PORT;
const api_version = process.env.API_VERSION;

app.use(cors());
app.use(helmet());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(morgan('combined', { stream: logStream }));

// Middleware to handle auth and WebSocket protocol detection
app.use(userAuth);

// Routes
app.use(`/api/${api_version}`, routes());

// Error Handlers
app.use(appErrorHandler);
app.use(genericErrorHandler);
app.use(notFound);

// Create the HTTP server using the express app
const server = http.createServer(app);

// Attach WebSocket logic to the server instance
initializeWebSocket(server);

// Start the server instance
server.listen(port, () => {
  logger.info(`Server started at ${host}:${port}/api/${api_version}/`);
});

export default app;