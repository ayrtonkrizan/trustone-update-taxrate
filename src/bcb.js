import { logger } from './logger.js';

const BCB_API_BASE_URL = 'https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata';

function getLastBusinessDay() {
  const today = new Date();
  let lastBusinessDay = new Date(today);
  lastBusinessDay.setDate(today.getDate() - 1);
  
  while (lastBusinessDay.getDay() === 0 || lastBusinessDay.getDay() === 6) {
    lastBusinessDay.setDate(lastBusinessDay.getDate() - 1);
  }
  
  return lastBusinessDay;
}

function formatDatePTAX(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const year = date.getFullYear();
  return `${month}-${day}-${year}`;
}

function formatDateSAP(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
}

export async function getExchangeRate() {
  try {
    logger.info('Iniciando busca da taxa de câmbio na API PTAX do BCB...');
    
    const lastBusinessDay = getLastBusinessDay();
    const datePTAX = formatDatePTAX(lastBusinessDay);
    
    const apiUrl = `${BCB_API_BASE_URL}/CotacaoDolarDia(dataCotacao=@dataCotacao)?@dataCotacao='${datePTAX}'&$format=json`;
    
    logger.info(`Buscando taxa para o dia: ${datePTAX}`);
    
    const response = await fetch(apiUrl, {
      headers: {
        'accept': 'application/json;odata.metadata=minimal'
      }
    });
    
    if (!response.ok) {
      throw new Error(`Erro na API do BCB: ${response.status} ${response.statusText}`);
    }
    
    const data = await response.json();
    
    if (!data.value || data.value.length === 0) {
      logger.warn(`Nenhuma cotação encontrada para ${datePTAX}`);
      return null;
    }
    
    const cotacao = data.value[0];
    const rate = cotacao.cotacaoVenda;
    
    logger.success(`Taxa de câmbio encontrada: ${rate} (Data: ${datePTAX})`);
    
    const today = new Date();
    const dateSAPCurrent = formatDateSAP(today);
    
    logger.info(`Taxa será atualizada no SAP para a data atual: ${dateSAPCurrent}`);
    
    return {
      date: lastBusinessDay,
      dateSAP: dateSAPCurrent,
      datePTAX: datePTAX,
      rate: parseFloat(rate)
    };
    
  } catch (error) {
    logger.error(`Erro ao buscar taxa de câmbio: ${error.message}`);
    throw error;
  }
}
