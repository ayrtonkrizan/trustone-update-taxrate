import https from 'https';
import { logger } from './logger.js';

export class SAPServiceLayer {
  constructor(server, company, user, password) {
    this.server = server;
    this.company = company;
    this.user = user;
    this.password = password;
    this.sessionId = null;
    this.cookies = null;
    this.httpsAgent = new https.Agent({
      rejectUnauthorized: false
    });
  }

  async login() {
    try {
      logger.info('Iniciando login no SAP Service Layer...');
      
      const loginUrl = `https://${this.server}:50000/b1s/v1/Login`;
      
      const response = await fetch(loginUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          CompanyDB: this.company,
          UserName: this.user,
          Password: this.password
        }),
        agent: this.httpsAgent
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Erro no login SAP: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      this.sessionId = data.SessionId;
      
      const setCookieHeader = response.headers.get('set-cookie');
      if (setCookieHeader) {
        this.cookies = setCookieHeader;
      }

      logger.success(`Login realizado com sucesso. SessionId: ${this.sessionId}`);
      
      return true;
    } catch (error) {
      logger.error(`Erro ao fazer login no SAP: ${error.message}`);
      throw error;
    }
  }

  async updateCurrencyRate(currency, date, rate) {
    try {
      if (!this.sessionId) {
        throw new Error('Sessão não iniciada. Execute login() primeiro.');
      }

      logger.info(`Atualizando taxa de câmbio para ${currency} na data ${date}...`);
      
      const updateUrl = `https://${this.server}:50000/b1s/v1/SBOBobService_SetCurrencyRate`;
      
      const headers = {
        'Content-Type': 'application/json'
      };

      if (this.cookies) {
        headers['Cookie'] = this.cookies;
      }

      const bodyData = {
        Currency: currency,
        Rate: String(rate),
        RateDate: date
      };

      logger.info(`Body enviado: ${JSON.stringify(bodyData)}`);

      const response = await fetch(updateUrl, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(bodyData),
        agent: this.httpsAgent
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Erro ao atualizar taxa: ${response.status} - ${errorText}`);
      }

      const responseText = await response.text();
      
      let result = null;
      if (responseText && responseText.trim() !== '') {
        try {
          result = JSON.parse(responseText);
        } catch (e) {
          logger.warn(`Resposta não é JSON válido: ${responseText}`);
        }
      }
      
      logger.success(`Taxa de câmbio atualizada com sucesso no SAP`);
      
      return result;
    } catch (error) {
      logger.error(`Erro ao atualizar taxa de câmbio no SAP: ${error.message}`);
      throw error;
    }
  }

  async logout() {
    try {
      if (!this.sessionId) {
        return;
      }

      logger.info('Encerrando sessão no SAP...');
      
      const logoutUrl = `https://${this.server}:50000/b1s/v1/Logout`;
      
      const headers = {
        'Content-Type': 'application/json'
      };

      if (this.cookies) {
        headers['Cookie'] = this.cookies;
      }

      await fetch(logoutUrl, {
        method: 'POST',
        headers: headers,
        agent: this.httpsAgent
      });

      this.sessionId = null;
      this.cookies = null;
      
      logger.info('Sessão encerrada com sucesso');
    } catch (error) {
      logger.warn(`Erro ao fazer logout: ${error.message}`);
    }
  }
}
