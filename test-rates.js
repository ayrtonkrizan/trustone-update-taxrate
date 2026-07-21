import dotenv from 'dotenv';
dotenv.config();

process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

import { getExchangeRates } from './src/providers/frankfurterProvider.js';

const rates = await getExchangeRates();
console.log(JSON.stringify(rates, null, 2));
