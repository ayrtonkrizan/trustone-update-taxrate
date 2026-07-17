import { logger } from '../logger.js';
import * as bcbProvider from './bcbProvider.js';
import * as frankfurterProvider from './frankfurterProvider.js';

const providers = {
  BCB: bcbProvider,
  FRANKFURTER: frankfurterProvider
};

export async function getExchangeRates() {
  const providerName = (process.env.EXCHANGE_API_PROVIDER || 'BCB').trim().toUpperCase();
  const provider = providers[providerName];

  if (!provider) {
    throw new Error(`Provider de taxas de câmbio não suportado: ${providerName}. Use BCB ou FRANKFURTER.`);
  }

  logger.info(`Provider de taxas de câmbio selecionado: ${providerName}`);

  return provider.getExchangeRates();
}
