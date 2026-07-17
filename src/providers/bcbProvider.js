import { logger } from '../logger.js';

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

async function getCurrencyRate(currencyCode, datePTAX) {
  const apiUrl = `${BCB_API_BASE_URL}/CotacaoMoedaDia(moeda=@moeda,dataCotacao=@dataCotacao)?@moeda='${currencyCode}'&@dataCotacao='${datePTAX}'`;

  logger.info(`Buscando taxa de ${currencyCode} para o dia: ${datePTAX}`);

  const response = await fetch(apiUrl, {
    headers: {
      'accept': 'application/json;odata.metadata=minimal'
    }
  });

  if (!response.ok) {
    throw new Error(`Erro na API do BCB para ${currencyCode}: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();

  if (!data.value || data.value.length === 0) {
    logger.warn(`Nenhuma cotação encontrada para ${currencyCode} em ${datePTAX}`);
    return null;
  }

  const fechamentoPTAX = data.value.find(item => item.tipoBoletim === 'Fechamento PTAX');

  if (!fechamentoPTAX) {
    logger.warn(`Fechamento PTAX não encontrado para ${currencyCode} em ${datePTAX}`);
    return null;
  }

  const rate = fechamentoPTAX.cotacaoVenda;

  logger.success(`Taxa de ${currencyCode} encontrada: ${rate} (Fechamento PTAX - ${datePTAX})`);

  return {
    currency: currencyCode,
    rate: parseFloat(rate),
    dataHoraCotacao: fechamentoPTAX.dataHoraCotacao
  };
}

export async function getExchangeRates() {
  try {
    logger.info('Iniciando busca das taxas de câmbio na API PTAX do BCB...');

    const lastBusinessDay = getLastBusinessDay();
    const datePTAX = formatDatePTAX(lastBusinessDay);
    const today = new Date();
    const dateSAPCurrent = formatDateSAP(today);
    const baseCurrency = (process.env.BASE_CURRENCY || 'BRL').trim().toUpperCase();

    logger.info(`Data de consulta: ${datePTAX}`);
    logger.info(`Data de atualização no SAP: ${dateSAPCurrent}`);
    logger.info(`Moeda base configurada: ${baseCurrency}`);

    const targetCurrencies = ['USD', 'EUR'];
    const rates = [];

    for (const currency of targetCurrencies) {
      const rateData = await getCurrencyRate(currency, datePTAX);
      if (rateData) {
        rates.push({
          ...rateData,
          dateSAP: dateSAPCurrent,
          datePTAX: datePTAX
        });
      }
    }

    if (rates.length === 0) {
      logger.warn('Nenhuma taxa de câmbio disponível');
      return null;
    }

    if (baseCurrency !== 'BRL') {
      logger.info(`Convertendo taxas para a moeda base ${baseCurrency}...`);

      const baseRateData = await getCurrencyRate(baseCurrency, datePTAX);

      if (!baseRateData) {
        throw new Error(`Não foi possível obter a taxa de ${baseCurrency} (moeda base) em ${datePTAX}`);
      }

      const baseRate = parseFloat(baseRateData.rate);

      for (const rateData of rates) {
        const rateInBRL = rateData.rate;
        const convertedRate = rateInBRL / baseRate;

        logger.info(`Taxa ${rateData.currency}: ${rateInBRL} BRL -> ${convertedRate} ${baseCurrency}`);

        rateData.rate = convertedRate;
        rateData.baseCurrency = baseCurrency;
      }
    }

    logger.info(`Total de ${rates.length} moeda(s) encontrada(s)`);

    return rates;

  } catch (error) {
    logger.error(`Erro ao buscar taxas de câmbio: ${error.message}`);
    throw error;
  }
}
