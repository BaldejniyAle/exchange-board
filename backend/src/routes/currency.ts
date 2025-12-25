/**
 * Currency Route Handler
 * Handles GET /api/v1/currency endpoint
 */

import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { getCurrentAndPreviousRates } from '../services/cbrClient.js';
import { saveHistoryRecord } from '../db/index.js';
import { toISOString, getCurrentUTCDate } from '../services/dateUtils.js';

/**
 * Registers currency routes with Fastify
 * @param fastify - Fastify instance
 */
export async function registerCurrencyRoutes(fastify: FastifyInstance) {
  /**
   * GET /api/v1/currency
   * Returns current and previous currency rates
   * Saves request to history database
   * Rate limited to 1 request per minute per IP
   */
  fastify.get('/api/v1/currency', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      // Fetch currency rates from CBR
      const data = await getCurrentAndPreviousRates();
      
      // Get client IP address
      const clientIp = request.ip || 'unknown';
      
      // Save to history
      try {
        await saveHistoryRecord({
          timestamp: toISOString(getCurrentUTCDate()),
          ip: clientIp,
          rates: data.current.rates,
        });
      } catch (dbError) {
        // Log database error but don't fail the request
        console.error('Failed to save history record:', dbError);
      }
      
      // Return response
      return {
        date: data.current.date,
        rates: data.current.rates,
        previous: {
          date: data.previous.date,
          rates: data.previous.rates,
        },
      };
    } catch (error) {
      console.error('Error fetching currency rates:', error);
      console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
      console.error('Error message:', error instanceof Error ? error.message : String(error));
      
      // Return 502 Bad Gateway for external API errors
      reply.code(502);
      return {
        error: 'Не удалось получить курсы валют. Повторите позже.',
      };
    }
  });
}
