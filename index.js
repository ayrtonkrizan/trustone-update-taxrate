import dotenv from 'dotenv';
import { logger } from './src/logger.js';
import { getExchangeRates } from './src/providers/index.js';
import { SAPServiceLayer } from './src/sap.js';

process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

dotenv.config();

async function main() {
  logger.info('========================================');
  logger.info('Iniciando processo de atualização de taxas de câmbio');
  logger.info(`Moeda base: ${(process.env.BASE_CURRENCY || 'BRL').trim().toUpperCase()}`);
  logger.info('========================================');

  try {
    const { SAP_SERVER, SAP_COMPANY, SAP_USER, SAP_PASS } = process.env;

    if (!SAP_SERVER || !SAP_COMPANY || !SAP_USER || !SAP_PASS) {
      throw new Error('Variáveis de ambiente não configuradas. Verifique o arquivo .env');
    }

    const exchangeRates = await getExchangeRates();

    if (!exchangeRates || exchangeRates.length === 0) {
      logger.warn('Nenhuma taxa de câmbio disponível para atualizar');
      logger.info('Processo finalizado sem atualizações');
      return;
    }

    const sap = new SAPServiceLayer(SAP_SERVER, SAP_COMPANY, SAP_USER, SAP_PASS);

    await sap.login();

    let successCount = 0;
    let errorCount = 0;

    for (const rateData of exchangeRates) {
      try {
        logger.info(`Processando ${rateData.currency}: ${rateData.rate}`);
        await sap.updateCurrencyRate(rateData.currency, rateData.dateSAP, rateData.rate);
        successCount++;
      } catch (error) {
        logger.error(`Erro ao atualizar ${rateData.currency}: ${error.message}`);
        errorCount++;
      }
    }

    await sap.logout();

    logger.info('========================================');
    logger.info(`Moedas atualizadas com sucesso: ${successCount}`);
    if (errorCount > 0) {
      logger.warn(`Moedas com erro: ${errorCount}`);
    }
    logger.success('Processo finalizado!');
    logger.info('========================================');

  } catch (error) {
    logger.error('========================================');
    logger.error(`ERRO FATAL: ${error.message}`);
    logger.error('========================================');
    process.exit(1);
  }
}

main();
