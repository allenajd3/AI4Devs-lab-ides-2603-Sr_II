import { Request, Response, NextFunction } from 'express';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { prisma } from './prisma';
import candidatesRouter from './routes/candidates';

dotenv.config();

export const app = express();
export { prisma };
export default prisma;

const port = 3010;

const corsOrigin =
  process.env.FRONTEND_ORIGIN === undefined || process.env.FRONTEND_ORIGIN === ''
    ? true
    : process.env.FRONTEND_ORIGIN.split(',').map((s) => s.trim());

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: corsOrigin }));

app.get('/', (req, res) => {
  res.send('Hola LTI!');
});

app.get('/api/hello', (req, res) => {
  res.json({ message: 'Hola LTI!' });
});

/** Alta de candidato: POST multipart /api/candidates (campos texto + archivo opcional cv). */
app.use('/api/candidates', candidatesRouter);

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Error no controlado en el servidor');
  res.status(500).json({ error: 'Error interno del servidor.' });
});

if (process.env.NODE_ENV !== 'test') {
  app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
  });
}
