/**
 * CORS Plugin
 * Configures Cross-Origin Resource Sharing based on environment variables
 */

import { FastifyInstance } from 'fastify';
import cors from '@fastify/cors';

/**
 * Registers CORS plugin with Fastify
 * @param fastify - Fastify instance
 * @param allowedOrigins - Allowed origins string (comma-separated or '*')
 */
export async function registerCors(fastify: FastifyInstance, allowedOrigins: string) {
  const origins = allowedOrigins === '*' 
    ? '*' 
    : allowedOrigins.split(',').map(origin => origin.trim());
  
  await fastify.register(cors, {
    origin: origins,
    credentials: true,
  });
  
  console.log(`CORS enabled for origins: ${allowedOrigins}`);
}
