import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import routeRoutes from '../../adapters/inbound/http/routes/routeRoutes';
import complianceRoutes from '../../adapters/inbound/http/routes/complianceRoutes';
import bankingRoutes from '../../adapters/inbound/http/routes/bankingRoutes';
import poolRoutes from '../../adapters/inbound/http/routes/poolRoutes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

// Routes
app.use('/routes', routeRoutes);
app.use('/compliance', complianceRoutes);
app.use('/banking', bankingRoutes);
app.use('/pools', poolRoutes);

// 404 handler
app.use((_req, res) => res.status(404).json({ error: 'Route not found' }));

// Error handler
app.use((err: any, _req: any, res: any, _next: any) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`🚢 FuelEU Backend running on http://localhost:${PORT}`);
  });
}

export default app;
