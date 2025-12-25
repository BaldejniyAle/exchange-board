/**
 * Rate Limiting Plugin
 * Limits requests per IP address based on environment configuration
 */

import { FastifyInstance } from 'fastify';
import rateLimit from '@fastify/rate-limit';

/**
 * Registers rate limiting plugin with Fastify
 * @param fastify - Fastify instance
 * @param windowMs - Time window in milliseconds
 * @param max - Maximum number of requests per window
 */
export async function registerRateLimit(
  fastify: FastifyInstance,
  windowMs: number,
  max: number
) {
  await fastify.register(rateLimit, {
    max,
    timeWindow: windowMs,
    statusCode: 429, // Return 429 Too Many Requests instead of default 500
    errorResponseBuilder: () => {
      return {
        error: 'Слишком частые запросы. Попробуйте через минуту.',
      };
    },
  });
  
  console.log(`Rate limiting enabled: ${max} requests per ${windowMs}ms`);
}
