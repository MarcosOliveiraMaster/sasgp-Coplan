import ExcelJS from 'exceljs';
import { Call } from '../@types/internal-db/call';
import '@colors/colors';
import { LigacaoRepository } from '../repositories/implementations/ligacao-repository';
import { internalDB } from '../database/internal-db';

type RowType = number | string
type CallsData = Array<Set<RowType>>

async function readCallSheet(filename: string) : Promise<CallsData> {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filename).catch(err => {
    throw new Error(`Arquivo ${filename} não encontrado`);
  });
  const worksheet = workbook.worksheets[0];
  const rowCount = worksheet.actualRowCount;
  const values: CallsData = [];
  let header = false;
  for (let i = 1; i < rowCount; i++) {
    const columnCount = worksheet.getRow(i).values.length;
    const rowValues: Set<RowType> = new Set();
    if (columnCount !== 27) {
      continue;
    }
    if (!header) {
      header = true;
      continue;
    }
    for (let j = 1; j < columnCount; j++) {
      const value = worksheet.getRow(i).getCell(j).value;
      if (value === null) {
        continue;
      }
      rowValues.add(value as RowType);
    }
    values.push(rowValues);
  }
  return values;
}

function getData(dateString: string, timeString: string): Date {
  const date = new Date(dateString);
  const timeParts = timeString.split(':');
  const [hour, minute, second] = timeParts.map((part) => Number(part));
  date.setHours(hour, minute, second);
  return date;
}

function getDurationInSeconds(timeString: string) {
  let duration = 0;
  const timeParts = timeString.split(':');
  duration += Number(timeParts[2]);
  duration += Number(timeParts[1]) * 60;
  duration += Number(timeParts[0]) * 60 * 60;
  return duration;
}

function getCall(callData: RowType[]) : Call {
  const dateString = callData[0] as string;
  const timeString = callData[1] as string;
  const durationString = callData[4] as string;
  const durationWithCostString = (callData.length === 8 ? callData[5] : callData[4]) as string;
  const date = getData(dateString, timeString);
  const duration = getDurationInSeconds(durationString);
  const durationWithCost = getDurationInSeconds(durationWithCostString);
  const call: Call = {
    date: date,
    origin: callData[2] as string,
    destiny: callData[3] as string,
    duration: duration,
    durationWithCost: durationWithCost,
    status: (callData.length === 8 ? callData[6] : callData[5]) as string,
    value: (callData.length === 8 ? callData[7] : callData[6]) as number
  };
  return call;
}

async function writeCalls(callsData: CallsData): Promise<{successQuantity: number, failQuantity: number}> {
  const ligacaoRepository = new LigacaoRepository();
  let successQuantity = 0;
  let failQuantity = 0;
  for (const callData of callsData) {
    try {
      const callDataArray = Array.from(callData);
      const call = getCall(callDataArray);
      const insertedLigacao = await ligacaoRepository.create(call);
      console.log(`[CALL_SYNC]: Ligação integrada com sucesso... data ${insertedLigacao.data}`.green);
      successQuantity++;
    } catch (err) {
      console.log(`[CALL_SYNC]: Houve um erro na integração...\n ${err}`.red);
      failQuantity++;
      continue;
    }
  }
  return {
    successQuantity,
    failQuantity
  };
}

async function integrateCallsSheet(args: string[]) {
  const startTime = new Date().toISOString();

  try {
    if (process.argv.length < 3) {
      throw new Error('Arquivo excel não fornecido');
    }
    const callsData = await readCallSheet(args[2]);
    const {successQuantity, failQuantity} = await writeCalls(callsData);
    await internalDB.integrationLog.create({
      data: {
        successQuantity,
        failQuantity,
        startTime: startTime,
        process: 'CALL_SYNC',
        status: 'SUCCESS'
      }
    });
  } catch (err) {
    await internalDB.integrationLog.create({
      data: {
        successQuantity: 0,
        failQuantity: 0,
        startTime,
        process: 'CALL_SYNC',
        status: 'ERROR'
      }
    });
    console.log(`[CALL_SYNC]: Houve um erro: ${err}`);
  } finally {
    process.exit();
  }
}

integrateCallsSheet(process.argv);

