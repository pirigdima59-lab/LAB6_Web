import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yaml';

import healthRouter from './routes/health.js';
import linksRouter from './routes/links.js';
import redirectRouter from './routes/redirect.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const openApiPath = path.resolve(__dirname, '..', 'openapi.yaml');
const openApiDocument = YAML.parse(fs.readFileSync(openApiPath, 'utf8'));

export function createApp() {
  const app = express();

  app.use(express.json());

  app.use('/docs', swaggerUi.serve, swaggerUi.setup(openApiDocument));
  app.use('/', healthRouter);
  app.use('/api/links', linksRouter);
  app.use('/', redirectRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
