import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import paymentRoutes from './routes/payment.routes';
import { swaggerSpec } from './config/swagger';

const app: Application = express();

const allowedOrigins = (process.env.CLIENT_URL || '').split(',').map((origin) => origin.trim());

app.use(helmet());
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);
app.use(morgan('dev'));
app.use(express.json());

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use(
  '/api-docs',
  (req: Request, res: Response, next: NextFunction) => {
    res.removeHeader('Content-Security-Policy');
    next();
  },
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec)
);
app.get('/api-docs.json', (req, res) => {
  res.json(swaggerSpec);
});

app.use('/api/payment', paymentRoutes);

export default app;
