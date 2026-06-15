import { consisaDbQuery } from '../database/consisa-db';
import '@colors/colors';
import { internalDB } from '../database/internal-db';
import { EmployeesAbsencesInfoExternal } from '../@types/external-db/employees-absences-info';
import { EmployeesRepository } from '../repositories/implementations/employees-repository';

const employeesRepository = new EmployeesRepository();

async function integrateAbsencesInfo() {
  const startTime = new Date().toISOString();
  console.log('[ABSENCES_INFO_SYNC] Iniciando sincronização das informações sobre afastamentos de colaboradores...\n'.brightGreen);

  try {
    let successQuantity = 0;
    let failQuantity = 0;

    const absencesInfos = await consisaDbQuery('SELECT * FROM CNET_AFASTAMENTOEMPREGADO', [])
      .catch(err => {
        console.log(`[ABSENCES_INFO_SYNC]: Erro ao buscar registros para integração...\n ${err}`.red);
      }) as Array<EmployeesAbsencesInfoExternal>;

    for (const info of absencesInfos) {
      try {
        const isInfoAlreadyInserted = await employeesRepository.findEmployeeAbsenceInfo(info);

        if (isInfoAlreadyInserted) {
          const updatedInfo = await employeesRepository.updateEmployeeAbsenceInfo(isInfoAlreadyInserted);
          console.log(`[ABSENCES_INFO_SYNC] Registro atualizado com sucesso... NOME: ${updatedInfo?.nomeEmpregado}.`.green);

          successQuantity++;

        } else {
          const insertedInfo = await employeesRepository.insertEmployeeAbsenceInfo(info);
          console.log(`[ABSENCES_INFO_SYNC] Registro integrado com sucesso... NOME: ${insertedInfo?.nomeEmpregado}.`.green);

          successQuantity++;
        }

      } catch (err) {
        console.log(`[ABSENCES_INFO_SYNC] Erro ao integrar informação de afastamento do colaborador... ${info.NM_EMPREGADO}.`.red);
        console.log(err);
        failQuantity++;
        continue;
      }
    }

    const integrationLog = await internalDB.integrationLog.create({
      data: {
        successQuantity,
        failQuantity,
        startTime: startTime,
        process: 'ABSENCES_INFO_SYNC',
        status: 'SUCCESS'
      }
    }).catch(err => {
      console.log(`[ABSENCES_INFO_SYNC]: Erro ao inserir log de integração...\n ${err}`.red);
    });

    console.log(`\n[ABSENCES_INFO_SYNC]: Integração das informações dos colaboradores finalizada! Sucesso: ${integrationLog?.successQuantity} Erros: ${integrationLog?.failQuantity}`.green);
  } catch (err) {
    await internalDB.integrationLog.create({
      data: {
        successQuantity: 0,
        failQuantity: 0,
        startTime: startTime,
        process: 'ABSENCES_INFO_SYNC',
        status: 'ERROR'
      }
    });

    console.log(`[ABSENCES_INFO_SYNC]: ${err}`);

  } finally {
    process.exit();
  }
}

integrateAbsencesInfo();
