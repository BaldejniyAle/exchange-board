/**
 * History Route Handler
 * Handles GET /api/v1/history endpoint
 */

import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { getLastHistoryRecords } from '../db/index.js';

/**
 * Registers history routes with Fastify
 * @param fastify - Fastify instance
 */
export async function registerHistoryRoutes(fastify: FastifyInstance) {
  /**
   * GET /api/v1/history
   * Returns the last 10 history records sorted by timestamp descending
   */
  fastify.get('/api/v1/history', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      console.log('Fetching history records...');
      const records = await getLastHistoryRecords(10);
      console.log(`Successfully fetched ${records.length} history records`);
      
      return records;
    } catch (error) {
      console.error('Error fetching history records:', error);
      console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
      console.error('Error message:', error instanceof Error ? error.message : String(error));
      
      reply.code(500);
      return {
        error: 'Не удалось получить историю запросов.',
      };
    }
  });
}
