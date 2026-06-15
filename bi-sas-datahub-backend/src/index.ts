import 'express-async-errors';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { errorMiddleware } from './app/middlewares/error-middleware';
import { serviceRoutes } from './app/routes/services-routes';
import { hrRoutes } from './app/routes/hr-routes';
import { usersRoutes } from './app/routes/users-routes';
import { employeesRoutes } from './app/routes/employees-routes';
import { devsRoutes } from './app/routes/devs-routes';
import { integrationsRoutes } from './app/routes/integrations-routes';
import { callsRoutes } from './app/routes/calls-routes';
import { integrationJobs } from './app/integrations/jobs/integration-jobs';
import { custosRouter } from './app/routes/custos-routes';
import { productsRoutes } from './app/routes/products-routes';

dotenv.config();

const app = express();

const PORT = process.env.PORT || 3001;
process.env.TZ = 'America/Cuiaba';

app.use(cors());
app.use(express.json());

app.use(serviceRoutes);
app.use(hrRoutes);
app.use(usersRoutes);
app.use(employeesRoutes);
app.use(devsRoutes);
app.use(integrationsRoutes);
app.use(callsRoutes);
app.use(custosRouter);
app.use(productsRoutes);

integrationJobs();

app.use(errorMiddleware);

app.listen(PORT, () => {
  console.clear();
  console.log(`🔥 Server is running at http://localhost:${PORT}`);
});
