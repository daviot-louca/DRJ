import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import routes from './modules/routes/index.routes.js';
import { notFound, errorHandler } from './modules/middlewares/error.middleware.js';

const app = express();

app.disable('x-powered-by');
// Nécessaire derrière un reverse proxy (nginx) pour que le rate-limit voie la vraie IP
app.set('trust proxy', 1);

app.use(helmet());
app.use(
  cors({
    origin: (process.env.CORS_ORIGIN || '').split(',').map((o) => o.trim()).filter(Boolean),
    credentials: true,
  })
);
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);

export default app;
