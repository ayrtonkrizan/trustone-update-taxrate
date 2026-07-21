import { logger } from '../logger.js';

const FRANKFURTER_API_BASE_URL = 'https://api.frankfurter.dev/v2/rate';

function getLastBusinessDay() {
  const today = new Date();
  let lastBusinessDay = new Date(today);
  lastBusinessDay.setDate(today.getDate() - 1);

  while (lastBusinessDay.getDay() === 0 || lastBusinessDay.getDay() === 6) {
    lastBusinessDay.setDate(lastBusinessDay.getDate() - 1);
  }

  return lastBusinessDay;
}

function formatDateISO(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDateSAP(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
}

async function getCurrencyRate(currencyCode, baseCurrency, dateISO, providers) {
  const apiUrl = `${FRANKFURTER_API_BASE_URL}/${currencyCode}/${baseCurrency}?date=${dateISO}&providers=${providers}`;

  logger.info(`Buscando taxa de ${currencyCode} para o dia: ${dateISO}`);

  const response = await fetch(apiUrl, {
    headers: {
      'accept': 'application/json'
    }
  });

  if (!response.ok) {
    throw new Error(`Erro na API Frankfurter para ${currencyCode}: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();

  if (data.rate === undefined || data.rate === null) {
    logger.warn(`Nenhuma cotação encontrada para ${currencyCode} em ${dateISO}`);
    return null;
  }
  // Alterado para vir inteiro - David Seabra 21-07
  const rate = Math.round(parseFloat(data.rate));

  logger.success(`Taxa de ${currencyCode} encontrada: ${rate} (${currencyCode}/${baseCurrency} - ${dateISO})`);

  return {
    currency: currencyCode,
    rate: rate,
    date: data.date
  };
}

export async function getExchangeRates() {
  try {
    logger.info('Iniciando busca das taxas de câmbio na API Frankfurter...');

    const lastBusinessDay = getLastBusinessDay();
    const dateISO = formatDateISO(lastBusinessDay);
    const today = new Date();
    const dateSAPCurrent = formatDateSAP(today);
    const baseCurrency = (process.env.BASE_CURRENCY || 'BRL').trim().toUpperCase();
    const providers = (process.env.FRANKFURTER_PROVIDERS || 'BCP').trim();

    logger.info(`Data de consulta: ${dateISO}`);
    logger.info(`Data de atualização no SAP: ${dateSAPCurrent}`);
    logger.info(`Moeda base configurada: ${baseCurrency}`);
    logger.info(`Providers Frankfurter: ${providers}`);

    const targetCurrencies = ['USD', 'EUR'];
    const rates = [];

    for (const currency of targetCurrencies) {
      const rateData = await getCurrencyRate(currency, baseCurrency, dateISO, providers);
      if (rateData) {
        rates.push({
          ...rateData,
          dateSAP: dateSAPCurrent,
          dateAPI: dateISO,
          baseCurrency: baseCurrency
        });
      }
    }

    if (rates.length === 0) {
      logger.warn('Nenhuma taxa de câmbio disponível');
      return null;
    }

    logger.info(`Total de ${rates.length} moeda(s) encontrada(s)`);

    return rates;

  } catch (error) {
    logger.error(`Erro ao buscar taxas de câmbio: ${error.message}`);
    throw error;
  }
}
