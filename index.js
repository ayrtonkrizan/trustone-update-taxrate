import dotenv from 'dotenv';
import { logger } from './src/logger.js';
import { getExchangeRate } from './src/bcb.js';
import { SAPServiceLayer } from './src/sap.js';

process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

dotenv.config();

async function main() {
  logger.info('========================================');
  logger.info('Iniciando processo de atualização de taxa de câmbio');
  logger.info('========================================');

  try {
    const { SAP_SERVER, SAP_COMPANY, SAP_USER, SAP_PASS } = process.env;

    if (!SAP_SERVER || !SAP_COMPANY || !SAP_USER || !SAP_PASS) {
      throw new Error('Variáveis de ambiente não configuradas. Verifique o arquivo .env');
    }

    const exchangeRateData = await getExchangeRate();

    if (!exchangeRateData) {
      logger.warn('Nenhuma taxa de câmbio disponível para atualizar');
      logger.info('Processo finalizado sem atualizações');
      return;
    }

    logger.info(`Taxa encontrada: ${exchangeRateData.rate} para ${exchangeRateData.datePTAX}`);

    const sap = new SAPServiceLayer(SAP_SERVER, SAP_COMPANY, SAP_USER, SAP_PASS);

    await sap.login();

    await sap.updateCurrencyRate('USD', exchangeRateData.dateSAP, exchangeRateData.rate);

    await sap.logout();

    logger.info('========================================');
    logger.success('Processo finalizado com sucesso!');
    logger.info('========================================');

  } catch (error) {
    logger.error('========================================');
    logger.error(`ERRO FATAL: ${error.message}`);
    logger.error('========================================');
    process.exit(1);
  }
}

main();
