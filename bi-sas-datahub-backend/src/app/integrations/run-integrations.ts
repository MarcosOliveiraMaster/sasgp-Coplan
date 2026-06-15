import yargs from 'yargs';
import { integrateServices } from './integrate-services';
import { integrateUsers } from './integrate-users';
import { integrateTramites } from './integrate-tramite';
import { integrateEmployeesClienteMais } from './integrate-employees-clientemais';
import { integrateCalls } from './integrate-cxpress-calls';
import { integrateServicesPlanning } from './integrate-services-planning';
import { integrateClients } from './integrate-coplan-client';
import { integrateDevs } from './integrate-devs';
import { integrateDevInfo } from './integrate-dev-info';

yargs
  .command('integrate-all', 'Realiza todas as integrações.', {}, () => (integrateTramites(), integrateServices(), integrateServicesPlanning(), integrateCalls(), integrateClients(), integrateDevs(), integrateDevInfo(), integrateUsers(), integrateEmployeesClienteMais()))
  .command('integrate_services', 'Realiza a integração dos atendimentos.', {}, () => integrateServices())
  .command('integrate_users', 'Realiza a integração dos usuarios.', {}, () => integrateUsers())
  .command('integrate_tramites', 'Realiza a integração dos usuarios.', {}, () => integrateTramites())
  .command('integrate_employees', 'Realiza a integração dos usuarios.', {}, () => integrateEmployeesClienteMais())
  .command('integrate_calls', 'Realização de ligações', {}, () => integrateCalls())
  .demandCommand()
  .help().argv;
