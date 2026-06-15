import cron from 'node-cron';
import { integrateServices } from '../integrate-services';
import { integrateServicesPlanning } from '../integrate-services-planning';
import { integrateTramites } from '../integrate-tramite';
import { integrateCalls } from '../integrate-cxpress-calls';
import { integrateClients } from '../integrate-coplan-client';
import { integrateDevs } from '../integrate-devs';
import { integrateDevInfo } from '../integrate-dev-info';
import { integrateEmployeesClienteMais } from '../integrate-employees-clientemais';
import { integrateUsers } from '../integrate-users';
import { integrateProducts } from '../integrate-products';

function integrationJobs() {
  cron.schedule('*/10 * * * *', () => {
    integrateServices();
    integrateTramites();
    integrateEmployeesClienteMais();
    integrateUsers();
    integrateDevs();
    integrateProducts();
  });

  cron.schedule('*/30 * * * *', () => {
    integrateServicesPlanning();
    integrateCalls();
  });

  cron.schedule('* */24 * * *', () => {
    integrateClients();
    integrateDevInfo();
  });
}

export { integrationJobs };
