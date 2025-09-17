import { Request, Response, NextFunction } from 'express';
import { QueryFailedError, EntityNotFoundError } from 'typeorm';
import config from '../config';

export interface ApiError extends Error {
  statusCode?: number;
  isOperational?: boolean;
}

/**
 * Custom error class for API errors
 */
export class AppError extends Error implements ApiError {
  public readonly statusCode: number;
  public readonly isOperational: boolean;

  constructor(message: string, statusCode: number = 500, isOperational: boolean = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;

    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Global error handling middleware
 */
export function errorHandler(
  error: Error | ApiError,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  let statusCode = 500;
  let message = 'Internal server error';
  let details: any = undefined;

  // Handle different types of errors
  if (error instanceof AppError) {
    statusCode = error.statusCode;
    message = error.message;
  } else if (error instanceof EntityNotFoundError) {
    statusCode = 404;
    message = 'Resource not found';
  } else if (error instanceof QueryFailedError) {
    statusCode = 400;
    message = 'Database query failed';
    
    // Handle specific PostgreSQL errors
    const pgError = error as any;
    if (pgError.code) {
      switch (pgError.code) {
        case '23505': // Unique violation
          message = 'Resource already exists';
          statusCode = 409;
          break;
        case '23503': // Foreign key violation
          message = 'Referenced resource does not exist';
          statusCode = 400;
          break;
        case '23502': // Not null violation
          message = 'Required field is missing';
          statusCode = 400;
          break;
        case '22001': // String data right truncation
          message = 'Data too long for field';
          statusCode = 400;
          break;
        default:
          message = 'Database constraint violation';
      }
    }
  } else if (error.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed';
  } else if (error.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid data format';
  } else if (error.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
  } else if (error.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expired';
  }

  // Log error details
  console.error('Error occurred:', {
    message: error.message,
    stack: error.stack,
    url: req.url,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    timestamp: new Date().toISOString(),
  });

  // Include error details in development
  if (config.server.nodeEnv === 'development') {
    details = {
      stack: error.stack,
      name: error.name,
    };
  }

  // Send error response
  res.status(statusCode).json({
    success: false,
    message,
    error: details,
    timestamp: new Date().toISOString(),
    path: req.path,
  });
}

/**
 * Async error wrapper to catch async errors in route handlers
 */
export function asyncHandler<T extends Request, U extends Response>(
  fn: (req: T, res: U, next: NextFunction) => Promise<any>
) {
  return (req: T, res: U, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * 404 Not Found handler
 */
export function notFoundHandler(req: Request, res: Response, next: NextFunction): void {
  const error = new AppError(`Route ${req.originalUrl} not found`, 404);
  next(error);
}

/**
 * Create standardized API responses
 */
export class ApiResponse {
  static success(res: Response, data: any = null, message: string = 'Success', statusCode: number = 200) {
    return res.status(statusCode).json({
      success: true,
      message,
      data,
      timestamp: new Date().toISOString(),
    });
  }

  static error(res: Response, message: string = 'Error', statusCode: number = 500, errors: any = null) {
    return res.status(statusCode).json({
      success: false,
      message,
      errors,
      timestamp: new Date().toISOString(),
    });
  }

  static created(res: Response, data: any = null, message: string = 'Created successfully') {
    return this.success(res, data, message, 201);
  }

  static noContent(res: Response, message: string = 'No content') {
    return res.status(204).json({
      success: true,
      message,
      timestamp: new Date().toISOString(),
    });
  }
}
