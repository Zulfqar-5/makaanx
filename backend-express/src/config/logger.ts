import winston from 'winston';
import path from 'path';
import config from './index';

const { combine, timestamp, printf, colorize, errors } = winston.format;

const customFormat = printf(({ level, message, timestamp, stack }) => {
  if (stack) {
    return `${timestamp} [${level}]: ${message}\n${stack}`;
  }
  return `${timestamp} [${level}]: ${message}`;
});

const logger = winston.createLogger({
  level: config.logging.level,
  format: combine(
    colorize(),
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    errors({ stack: true }),
    customFormat
  ),
  defaultMeta: { service: 'makaanx-backend' },
  transports: [
    // Log to console
    new winston.transports.Console(),
    
    // Log errors to file
    new winston.transports.File({
      filename: path.join('logs', 'error.log'),
      level: 'error',
    }),
    
    // Log everything to file
    new winston.transports.File({
      filename: path.join('logs', 'combined.log'),
    }),
  ],
});

export default logger;
