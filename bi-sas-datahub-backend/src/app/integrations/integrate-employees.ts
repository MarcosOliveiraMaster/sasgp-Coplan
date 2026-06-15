import { EmployeesInfo } from '../@types/external-db/employees-info';
import { consisaDbQuery } from '../database/consisa-db';
import { internalDB } from '../database/internal-db';
import '@colors/colors';
import { EmployeesRepository } from '../repositories/implementations/employees-repository';

const employeesRepository = new EmployeesRepository();

async function integrateEmployees() {
  const startTime = new Date().toISOString();

  try {
    let successQuantity = 0;
    let failQuantity = 0;

    console.log('[EMPLOYEES_SYNC] Iniciando sincronização das informações dos colaboradores...\n'.brightGreen);

    const employeesInfo = await consisaDbQuery('SELECT * FROM CNET_EMPREGADOS', [])
      .catch(err => {
        console.log(`[EMPLOYEES_SYNC]: Erro ao buscar registros de integração...\n ${err}`.red);
      }) as unknown as Array<EmployeesInfo>;

    for ( const employee of employeesInfo ) {
      try {
        const createdInfo = await employeesRepository.create(employee);

        console.log(`[EMPLOYEES_SYNC] Registro integrado com sucesso... Nome: ${createdInfo?.nomeEmpregado} Código: ${createdInfo?.codEmpregado}.`.green);

        successQuantity++;
      } catch(err) {
        console.log(`[EMPLOYEES_SYNC] Erro ao integrar informação do colaborador... Nome: ${employee.NM_EMPREGADO} Código: ${employee.CD_EMPREGADO}.`.red);
        failQuantity++;
        continue;
      }
    }

    const integrationLog = await internalDB.integrationLog.create({
      data: {
        successQuantity,
        failQuantity,
        startTime: startTime,
        process: 'EMPLOYEES_SYNC',
        status: 'SUCCESS'
      }
    }).catch(err => {
      console.log(`[EMPLOYEES_SYNC]: Erro ao inserir log de integração...\n ${err}`.red);
    });

    console.log(`\n[EMPLOYEES_SYNC]: Integração das informações dos colaboradores finalizada! Sucesso: ${integrationLog?.successQuantity} Erros: ${integrationLog?.failQuantity}`.green);
    process.exit();

  } catch (err) {
    await internalDB.integrationLog.create({
      data: {
        successQuantity: 0,
        failQuantity: 0,
        startTime: startTime,
        process: 'EMPLOYEES_SYNC',
        status: 'ERROR'
      }
    });

    console.log(`[EMPLOYEES_SYNC]: ${err}`);
  }
}

export { integrateEmployees };
