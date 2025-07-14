import axios from 'axios';
import { logger } from '../utils/logger';

export const syncTallyData = async (tenantId: string, data: { ledgerName: string }) => {
  try {
    const xmlPayload = `
      <ENVELOPE>
        <HEADER><TALLYREQUEST>Export Data</TALLYREQUEST></HEADER>
        <BODY>
          <EXPORTDATA>
            <REQUESTDESC>
              <REPORTNAME>Ledger Vouchers</REPORTNAME>
              <STATICVARIABLES>
                <LEDGERNAME>${data.ledgerName}</LEDGERNAME>
              </STATICVARIABLES>
            </REQUESTDESC>
          </EXPORTDATA>
        </BODY>
      </ENVELOPE>
    `;

    const response = await axios.post(process.env.TALLY_API_URL!, xmlPayload, {
      headers: { 'Content-Type': 'application/xml' },
    });
    logger.info(`Tally sync successful for tenant ${tenantId}`);
    return response.data;
  } catch (error) {
    logger.error(`Tally sync error for tenant ${tenantId}: ${error}`);
    throw new Error('Failed to sync with Tally');
  }
};