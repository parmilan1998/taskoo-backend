import { Request, Response, NextFunction } from "express";
import { validate, ValidationError } from "class-validator";
import { plainToClass } from "class-transformer";

export interface ValidationOptions {
  skipMissingProperties?: boolean;
  whitelist?: boolean;
  forbidNonWhitelisted?: boolean;
}

/**
 * Validation middleware factory
 * @param type - The class to validate against
 * @param options - Validation options
 */
export function validateBody<T>(
  type: new () => T,
  options: ValidationOptions = {}
) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const dto = plainToClass(type, req.body);
      const errors = await validate(dto as object, {
        skipMissingProperties: options.skipMissingProperties || false,
        whitelist: options.whitelist || true,
        forbidNonWhitelisted: options.forbidNonWhitelisted || true,
      });

      if (errors.length > 0) {
        const validationErrors = formatValidationErrors(errors);
        return res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: validationErrors,
        });
      }

      req.body = dto;
      next();
    } catch (error) {
      console.error("Validation middleware error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error during validation",
      });
    }
  };
}

/**
 * Validate query parameters
 */
export function validateQuery<T>(
  type: new () => T,
  options: ValidationOptions = {}
) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const dto = plainToClass(type, req.query);
      const errors = await validate(dto as object, {
        skipMissingProperties: options.skipMissingProperties || true,
        whitelist: options.whitelist || true,
        forbidNonWhitelisted: options.forbidNonWhitelisted || false,
      });

      if (errors.length > 0) {
        const validationErrors = formatValidationErrors(errors);
        return res.status(400).json({
          success: false,
          message: "Query validation failed",
          errors: validationErrors,
        });
      }

      // Store validated query in a custom property instead of overwriting req.query
      (req as any).validatedQuery = dto;
      next();
    } catch (error) {
      console.error("Query validation middleware error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error during query validation",
      });
    }
  };
}

/**
 * Validate route parameters
 */
export function validateParams<T>(
  type: new () => T,
  options: ValidationOptions = {}
) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const dto = plainToClass(type, req.params);
      const errors = await validate(dto as object, {
        skipMissingProperties: options.skipMissingProperties || false,
        whitelist: options.whitelist || true,
        forbidNonWhitelisted: options.forbidNonWhitelisted || true,
      });

      if (errors.length > 0) {
        const validationErrors = formatValidationErrors(errors);
        return res.status(400).json({
          success: false,
          message: "Parameter validation failed",
          errors: validationErrors,
        });
      }

      req.params = dto as any;
      next();
    } catch (error) {
      console.error("Parameter validation middleware error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error during parameter validation",
      });
    }
  };
}

/**
 * Format validation errors for consistent API response
 */
function formatValidationErrors(errors: ValidationError[]): any[] {
  return errors.map((error) => ({
    property: error.property,
    value: error.value,
    constraints: error.constraints,
    children:
      error.children && error.children.length > 0
        ? formatValidationErrors(error.children)
        : undefined,
  }));
}
