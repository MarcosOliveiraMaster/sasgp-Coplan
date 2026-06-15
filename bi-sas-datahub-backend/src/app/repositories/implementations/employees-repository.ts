import { DevAtendimentoInfo, EmployeesAbsencesInfo, EmployesInfo, Prisma } from '@prisma/client';
import { EmployeesInfo } from '../../@types/external-db/employees-info';
import { IEmployeesRepository } from '../interfaces/i-employees-repository';
import { internalDB } from '../../database/internal-db';
import { EmployeesAbsencesInfoExternal } from '../../@types/external-db/employees-absences-info';
import { DateGroupBy } from '../../@types/internal-db/data-group-by';
import { DevOSInfo } from '../../@types/external-db/dev-os-info';
import { DevGroupByMonth } from '../../@types/internal-db/dev-group-by-month';

class EmployeesRepository implements IEmployeesRepository {
  async getActiveEmployees(): Promise<number | null> {
    const activeEmployees = await internalDB.employesInfo.count({
      where: {
        dataDesligamento: null,
      }
    });

    return activeEmployees;
  }

  async getEmployeesAverageIncome(): Promise<number | null> {
    const averageIncome = await internalDB.employesInfo.aggregate({
      _avg: {
        vlrRemuneracao: true,
      },
      where: {
        dataDesligamento: null,
      }
    });

    return averageIncome._avg.vlrRemuneracao;
  }

  async getDevelopersQuantity(): Promise<number | null> {
    const developersQuantity = await internalDB.employesInfo.count({
      where: {
        codSetor: 4,
        dataDesligamento: null,
      },
    });

    return developersQuantity;
  }

  async getAverageDevelopersMonthlyHours(): Promise<number | null> {
    const averageHours = await internalDB.employesInfo.aggregate({
      _avg: {
        numHoraMensal: true,
      },
      where: {
        codSetor: 4,
        dataDesligamento: null,
      }
    });

    return averageHours._avg.numHoraMensal;
  }

  async getAverageIncomeBySector(): Promise<(Prisma.PickEnumerable<Prisma.EmployesInfoGroupByOutputType, 'descSetor'> & { _avg: { vlrRemuneracao: number | null } })[]> {
    const result = await internalDB.employesInfo.groupBy({
      by: 'descSetor',
      _avg: { vlrRemuneracao: true },
      where: {
        dataDesligamento: null,
      }
    });

    return result;
  }

  async getEmployeesBySector(): Promise<(Prisma.PickEnumerable<Prisma.EmployesInfoGroupByOutputType, 'descSetor'> & { _count: { descSetor: number } })[] | null> {
    const result = await internalDB.employesInfo.groupBy({
      by: 'descSetor',
      _count: { descSetor: true },
      where: {
        dataDesligamento: null,
        NOT: { descSetor: null }
      }
    });

    return result;
  }

  async getEmployeesByRole(): Promise<(Prisma.PickEnumerable<Prisma.EmployesInfoGroupByOutputType, 'descFuncao'> & { _count: { descFuncao: number } })[] | null> {
    const result = await internalDB.employesInfo.groupBy({
      by: 'descFuncao',
      _count: { descFuncao: true },
      where: {
        dataDesligamento: null,
        NOT: { descFuncao: null }
      }
    });

    return result;
  }

  async getLast12MonthsHireQuantityByMonth(): Promise<DateGroupBy[] | null> {
    const result = await internalDB.$queryRaw<DateGroupBy[] | null>`
        select count(1) as quantity, date_trunc('month', ei.data_admissao) as date
          from employes_info ei
        where ei.data_admissao >= current_date - interval '12' month
        group by date
        order by date desc;
    `;

    return result;
  }

  async getLast12MonthsAbsencesInfoQuantityByMonth(): Promise<DateGroupBy[] | null> {
    const result = await internalDB.$queryRaw<DateGroupBy[] | null>`
        select count(1) as quantity, date_trunc('month', eai.dt_inicioafast) as date
          from employees_absences_info eai
        where eai.dt_inicioafast >= current_date - interval '12' month
        group by date
        order by date desc;
    `;

    return result;
  }

  async create(employeeInfo: EmployeesInfo): Promise<EmployesInfo | null> {
    const info = await internalDB.employesInfo.upsert({
      where: { codEmpregado: employeeInfo.CD_EMPREGADO },

      create: {
        codEmpresa: employeeInfo.CD_EMPRESA,
        codCentro: employeeInfo.CD_CENTRO,
        codDepartamento: employeeInfo.CD_DEPARTAMENTO,
        codEmpregado: employeeInfo.CD_EMPREGADO,
        codFilial: employeeInfo.CD_FILIAL,
        codFuncao: employeeInfo.CD_FUNCAO,
        codIniciativaRecisao: employeeInfo.CD_INICIATIVARESCISAO,
        codMotivoRecisao: employeeInfo.CD_MOTIVORESCISAO,
        codNegocio: employeeInfo.CD_NEGOCIO,
        codSetor: employeeInfo.CD_SETOR,
        dataDesligamento: employeeInfo.DT_DESLIGAMENTO,
        dataAdmissao: employeeInfo.DT_ADMISSAO,
        descCentro: employeeInfo.DS_CENTRO,
        descDepartamento: employeeInfo.DS_DEPARTAMENTO,
        descEmpresa: employeeInfo.DS_EMPRESA,
        descFantasia: employeeInfo.DS_FANTASIA,
        descFilial: employeeInfo.DS_FILIAL,
        descFuncao: employeeInfo.DS_FUNCAO,
        descIniciativaRecisao: employeeInfo.DS_INICIATIVARESCISAO,
        descMotivoRecisao: employeeInfo.DS_MOTIVORESCISAO,
        descNegocio: employeeInfo.DS_NEGOCIO,
        descSetor: employeeInfo.DS_SETOR,
        nomeEmpregado: employeeInfo.NM_EMPREGADO,
        numCPF: employeeInfo.NR_CPF,
        numHoraSemanal: employeeInfo.NR_HORASSEMANAL,
        numHoraMensal: employeeInfo.NR_HORASMENSAL,
        numRegistro: employeeInfo.NR_REGISTRO,
        vlrRemuneracao: employeeInfo.VL_REMUNERACAO
      },

      update: {
        codEmpresa: employeeInfo.CD_EMPRESA,
        codCentro: employeeInfo.CD_CENTRO,
        codDepartamento: employeeInfo.CD_DEPARTAMENTO,
        codEmpregado: employeeInfo.CD_EMPREGADO,
        codFilial: employeeInfo.CD_FILIAL,
        codFuncao: employeeInfo.CD_FUNCAO,
        codIniciativaRecisao: employeeInfo.CD_INICIATIVARESCISAO,
        codMotivoRecisao: employeeInfo.CD_MOTIVORESCISAO,
        codNegocio: employeeInfo.CD_NEGOCIO,
        codSetor: employeeInfo.CD_SETOR,
        dataDesligamento: employeeInfo.DT_DESLIGAMENTO,
        dataAdmissao: employeeInfo.DT_ADMISSAO,
        descCentro: employeeInfo.DS_CENTRO,
        descDepartamento: employeeInfo.DS_DEPARTAMENTO,
        descEmpresa: employeeInfo.DS_EMPRESA,
        descFantasia: employeeInfo.DS_FANTASIA,
        descFilial: employeeInfo.DS_FILIAL,
        descFuncao: employeeInfo.DS_FUNCAO,
        descIniciativaRecisao: employeeInfo.DS_INICIATIVARESCISAO,
        descMotivoRecisao: employeeInfo.DS_MOTIVORESCISAO,
        descNegocio: employeeInfo.DS_NEGOCIO,
        descSetor: employeeInfo.DS_SETOR,
        nomeEmpregado: employeeInfo.NM_EMPREGADO,
        numCPF: employeeInfo.NR_CPF,
        numHoraSemanal: employeeInfo.NR_HORASSEMANAL,
        numHoraMensal: employeeInfo.NR_HORASMENSAL,
        numRegistro: employeeInfo.NR_REGISTRO,
        vlrRemuneracao: employeeInfo.VL_REMUNERACAO
      },
    });

    return info;
  }

  async findEmployeeAbsenceInfo(info: EmployeesAbsencesInfoExternal): Promise<EmployeesAbsencesInfo | null> {
    const foundInfo = await internalDB.employeesAbsencesInfo.findFirst({
      where: {
        AND: {
          codEmpregado: info.CD_EMPREGADO,
          dataInicioAfast: info.DT_INICIOAFAST,
        },
      },
    });

    return foundInfo;
  }

  async getEmployeesAbsencesByReason(): Promise<(Prisma.PickEnumerable<Prisma.EmployeesAbsencesInfoGroupByOutputType, 'descMovGFIPAfast'> & { _count: { descMovGFIPAfast: number } })[] | null> {
    const result = internalDB.employeesAbsencesInfo.groupBy({
      by: 'descMovGFIPAfast',
      _count: { descMovGFIPAfast: true },
      where: {
        NOT: { descMovGFIPAfast: null }
      }
    });

    return result;
  }

  async insertEmployeeAbsenceInfo(info: EmployeesAbsencesInfoExternal): Promise<EmployeesAbsencesInfo | null> {
    const insertedInfo = await internalDB.employeesAbsencesInfo.create({
      data: {
        codAfastamento: info.CD_AFASTAMENTO,
        codAfastGFIP: info.CD_AFASTGFIP,
        codCrmMedico: info.CD_CRMMEDICO,
        codEmpregado: info.CD_EMPREGADO,
        codEmpresa: info.CD_EMPRESA,
        codFilial: info.CD_FILIAL,
        codHistoricoAfast: info.CD_HISTORICOAFAST,
        codLegalAfast: info.CD_LEGALAFAST,
        codLegalAfastRais: info.CD_LEGALAFASTRAIS,
        codLegalRet: info.CD_LEGALRET,
        codLegalSitaFast: info.CD_LEGALSITAFAST,
        codLegalSocial: info.CD_LEGALESOCIAL,
        codRetornoGFIP: info.CD_RETORNOGFIP,
        codTabAfastamentoRais: info.CD_TABAFASTAMENTORAIS,
        codTabMotivoAfastEsocial: info.CD_TABMOTIVOAFASTESOCIAL,
        codTabMotivoAfastEsocialAnt: info.CD_TABMOTIVOAFASTESOCIALANT,
        codUsuarioCadastro: info.CD_USUARIOCADASTRO,
        codUsuarioUltimaAlt: info.CD_USUARIOULTIMAALT,
        dataFimAfast: info.DT_FIMAFAST,
        dataInicioAfast: info.DT_INICIOAFAST,
        dataReqBeneficio: info.DT_REQBENEFICIO,
        dateAltMotivoEsocial: info.DT_ALTMOTIVOESOCIAL,
        dateBaixaServMilitar: info.DT_BAIXASERVMILITAR,
        dateCadastroUsuario: info.DT_CADASTROUSUARIO,
        dateUltimaAlt: info.DT_ULTIMAALT,
        descAcidenteTransito: info.DS_ACIDENTETRANSITO,
        descAtestadoMedico: info.DS_ATESTADOMEDICO,
        descConcessaoBeneficio: info.DS_CONCESSAOBENEFICIO,
        descDiasCargoEmpresa: info.DS_DIASCARGOEMPRESA,
        descIndPGToPrev: info.DS_INDPGTOPREV,
        descMotivoAfast: info.DS_MOTIVOAFAST,
        descMovGFIPAfast: info.DS_MOVGFIPAFAST,
        descMovGFIPRet: info.DS_MOVGFIPRET,
        descObito: info.DS_OBITO,
        descObservacaoRetorno: info.DS_OBSERVACAORETORNO,
        descOnusRemuneracao: info.DS_ONUSREMUNERACAO,
        descSituacao: info.DS_SITUACAO,
        descSuspendeContrato: info.DS_SUSPENDECONTRATO,
        descVinculo: info.DS_VINCULO,
        nomeEmpregado: info.NM_EMPREGADO,
        nomeMedico: info.NM_MEDICO,
        nrCid: info.NR_CID,
        nrCnpjSindicato: info.NR_CNPJSINDICATO,
        nrEsocialHash: info.NR_ESOCIALHASH,
        nrHorasAfast: info.NR_HORASAFAST,
        stAtestadoMedico: info.ST_ATESTADOMEDICO,
        stConcessaoBeneficio: info.ST_CONCESSAOBENEFICIO,
        stObito: info.ST_OBITO,
        stSuspendeContrato: info.ST_SUSPENDECONTRATO,
        tpAcidenteTransito: info.TP_ACIDENTETRANSITO,
        tpDiasCargoEmpresa: info.TP_DIASCARGOEMPRESA,
        tpIndPGToPrev: info.TP_INDPGTOPREV,
        tpOnusRemuneracao: info.TP_ONUSREMUNERACAO,
        tpVinculo: info.TP_VINCULO,
        vlDecimoPGToPrev: info.VL_DECIMOPGTOPREV
      }
    });

    return insertedInfo;
  }

  async updateEmployeeAbsenceInfo(info: EmployeesAbsencesInfo): Promise<EmployeesAbsencesInfo | null> {
    const updatedInfo = await internalDB.employeesAbsencesInfo.update({
      where: { id: info.id },
      data: {
        codAfastamento: info.codAfastamento,
        codAfastGFIP: info.codAfastGFIP,
        codCrmMedico: info.codCrmMedico,
        codEmpregado: info.codEmpregado,
        codEmpresa: info.codEmpresa,
        codFilial: info.codFilial,
        codHistoricoAfast: info.codHistoricoAfast,
        codLegalAfast: info.codLegalAfast,
        codLegalAfastRais: info.codLegalAfastRais,
        codLegalRet: info.codLegalRet,
        codLegalSitaFast: info.codLegalSitaFast,
        codLegalSocial: info.codLegalSocial,
        codRetornoGFIP: info.codRetornoGFIP,
        codTabAfastamentoRais: info.codTabAfastamentoRais,
        codTabMotivoAfastEsocial: info.codTabMotivoAfastEsocial,
        codTabMotivoAfastEsocialAnt: info.codTabMotivoAfastEsocialAnt,
        codUsuarioCadastro: info.codUsuarioCadastro,
        codUsuarioUltimaAlt: info.codUsuarioUltimaAlt,
        dataFimAfast: info.dataFimAfast,
        dataInicioAfast: info.dataInicioAfast,
        dataReqBeneficio: info.dataReqBeneficio,
        dateAltMotivoEsocial: info.dateAltMotivoEsocial,
        dateBaixaServMilitar: info.dateBaixaServMilitar,
        dateCadastroUsuario: info.dateCadastroUsuario,
        dateUltimaAlt: info.dateUltimaAlt,
        descAcidenteTransito: info.descAcidenteTransito,
        descAtestadoMedico: info.descAtestadoMedico,
        descConcessaoBeneficio: info.descConcessaoBeneficio,
        descDiasCargoEmpresa: info.descDiasCargoEmpresa,
        descIndPGToPrev: info.descIndPGToPrev,
        descMotivoAfast: info.descMotivoAfast,
        descMovGFIPAfast: info.descMovGFIPAfast,
        descMovGFIPRet: info.descMovGFIPRet,
        descObito: info.descObito,
        descObservacaoRetorno: info.descObservacaoRetorno,
        descOnusRemuneracao: info.descOnusRemuneracao,
        descSituacao: info.descSituacao,
        descSuspendeContrato: info.descSuspendeContrato,
        descVinculo: info.descVinculo,
        nomeEmpregado: info.nomeEmpregado,
        nomeMedico: info.nomeMedico,
        nrCid: info.nrCid,
        nrCnpjSindicato: info.nrCnpjSindicato,
        nrEsocialHash: info.nrEsocialHash,
        nrHorasAfast: info.nrHorasAfast,
        stAtestadoMedico: info.stAtestadoMedico,
        stConcessaoBeneficio: info.stConcessaoBeneficio,
        stObito: info.stObito,
        stSuspendeContrato: info.stSuspendeContrato,
        tpAcidenteTransito: info.tpAcidenteTransito,
        tpDiasCargoEmpresa: info.tpDiasCargoEmpresa,
        tpIndPGToPrev: info.tpIndPGToPrev,
        tpOnusRemuneracao: info.tpOnusRemuneracao,
        tpVinculo: info.tpVinculo,
        vlDecimoPGToPrev: info.vlDecimoPGToPrev
      }
    });

    return updatedInfo;
  }

  async createDevInfo(devInfo: DevOSInfo): Promise<DevAtendimentoInfo | null> {
    const createdInfo = await internalDB.devAtendimentoInfo.upsert({
      where: { planejamentoID: devInfo.atdo_plan_id },

      create: {
        planejamentoID: devInfo.atdo_plan_id,
        atendimentoID: devInfo.atendimento_online_id,
        cargaHorariaPlanejada: devInfo.usuario_atend_carga_horaria,
        dataFimPlanejamento: devInfo.atdo_plan_data,
        dataInicioPlanejamento: devInfo.atdo_plan_inc_em,
        nomePessoa: devInfo.pessoa_razao_social,
        tempoPlanejamento: devInfo.atdo_plan_tempo,
        usuarioID: devInfo.usuario_id,
      },

      update: {
        atendimentoID: devInfo.atendimento_online_id,
        cargaHorariaPlanejada: devInfo.usuario_atend_carga_horaria,
        dataFimPlanejamento: devInfo.atdo_plan_data,
        dataInicioPlanejamento: devInfo.atdo_plan_inc_em,
        nomePessoa: devInfo.pessoa_razao_social,
        tempoPlanejamento: devInfo.atdo_plan_tempo,
        usuarioID: devInfo.usuario_id,
      },
    });

    return createdInfo;
  }

  async getServicesByMonthAndDev(): Promise<DevGroupByMonth[] | null> {
    const result = await internalDB.$queryRaw<DevGroupByMonth[] | null>`
      select nome_pessoa as name, date_trunc('month', data_inicio_planejamento) as date, count(1) as quantity
        from dev_atendimento_info dai
      group by name, date
      order by date desc;
    `;

    return result;
  }

  async getTotalHoursByMonthAndDev(): Promise<DevGroupByMonth[] | null> {
    const result = await internalDB.$queryRaw<DevGroupByMonth[]>`
      select nome_pessoa as name, date_trunc('month', data_inicio_planejamento) as date, sum(tempo_planejamento::int) as quantity
        from dev_atendimento_info dai
      where dai.tempo_planejamento is not null
      group by name, date
      order by date desc;
    `;

    return result;
  }
}

export { EmployeesRepository };
