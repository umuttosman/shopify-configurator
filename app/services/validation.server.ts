/**
 * Input Validation and Sanitization Service
 * Protects against SQL injection, XSS, and invalid inputs
 */

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  sanitizedData?: any;
}

export class InputValidator {
  /**
   * Validate pricing configuration input
   */
  static validatePricingConfig(config: any): ValidationResult {
    const errors: string[] = [];

    // Check required fields
    if (!config.boy && config.boy !== 0) {
      errors.push("Boy (height) is required");
    }
    if (!config.en && config.en !== 0) {
      errors.push("En (width) is required");
    }
    if (!config.materyal) {
      errors.push("Materyal (material) is required");
    }

    // Validate boy
    if (typeof config.boy !== "number" || isNaN(config.boy)) {
      errors.push("Boy must be a valid number");
    } else if (config.boy <= 0) {
      errors.push("Boy must be greater than 0");
    } else if (config.boy > 3000) {
      errors.push("Boy cannot exceed 3000mm");
    }

    // Validate en
    if (typeof config.en !== "number" || isNaN(config.en)) {
      errors.push("En must be a valid number");
    } else if (config.en <= 0) {
      errors.push("En must be greater than 0");
    } else if (config.en > 2000) {
      errors.push("En cannot exceed 2000mm");
    }

    // Validate materyal
    const validMaterials = ["ahşap", "metal", "plastik", "cam"];
    if (config.materyal && !validMaterials.includes(config.materyal.toLowerCase())) {
      errors.push(`Materyal must be one of: ${validMaterials.join(", ")}`);
    }

    // Sanitize data
    const sanitizedData = {
      boy: Math.round(Number(config.boy)),
      en: Math.round(Number(config.en)),
      materyal: this.sanitizeString(config.materyal || "").toLowerCase(),
    };

    return {
      isValid: errors.length === 0,
      errors,
      sanitizedData: errors.length === 0 ? sanitizedData : undefined,
    };
  }

  /**
   * Validate product creation input
   */
  static validateProductCreation(data: any): ValidationResult {
    const errors: string[] = [];

    // Validate config
    if (!data.config) {
      errors.push("Configuration is required");
    } else {
      const configValidation = this.validatePricingConfig(data.config);
      if (!configValidation.isValid) {
        errors.push(...configValidation.errors);
      }
    }

    // Validate price
    if (!data.price) {
      errors.push("Price data is required");
    } else {
      if (typeof data.price.totalPrice !== "number" || data.price.totalPrice < 0) {
        errors.push("Invalid total price");
      }
      if (typeof data.price.basePrice !== "number" || data.price.basePrice < 0) {
        errors.push("Invalid base price");
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      sanitizedData: {
        config: data.config,
        price: data.price,
      },
    };
  }

  /**
   * Validate cleanup manager input
   */
  static validateCleanupAction(action: string): ValidationResult {
    const errors: string[] = [];
    const validActions = ["start", "stop", "manual", "stats"];

    if (!action) {
      errors.push("Action is required");
    } else if (!validActions.includes(action)) {
      errors.push(`Invalid action. Must be one of: ${validActions.join(", ")}`);
    }

    return {
      isValid: errors.length === 0,
      errors,
      sanitizedData: action,
    };
  }

  /**
   * Sanitize string input (prevent XSS)
   */
  static sanitizeString(input: string): string {
    if (typeof input !== "string") {
      return "";
    }

    return input
      .replace(/[<>]/g, "") // Remove < and >
      .replace(/javascript:/gi, "") // Remove javascript: protocol
      .replace(/on\w+=/gi, "") // Remove event handlers like onclick=
      .trim()
      .slice(0, 255); // Limit length
  }

  /**
   * Sanitize number input
   */
  static sanitizeNumber(input: any, min?: number, max?: number): number | null {
    const num = Number(input);

    if (isNaN(num) || !isFinite(num)) {
      return null;
    }

    let sanitized = num;

    if (min !== undefined && sanitized < min) {
      sanitized = min;
    }
    if (max !== undefined && sanitized > max) {
      sanitized = max;
    }

    return sanitized;
  }

  /**
   * Validate and sanitize JSON input
   */
  static validateJSON(input: string): ValidationResult {
    const errors: string[] = [];
    let parsed: any;

    try {
      parsed = JSON.parse(input);
    } catch (error) {
      errors.push("Invalid JSON format");
      return { isValid: false, errors };
    }

    // Check for dangerous properties
    const dangerousKeys = ["__proto__", "constructor", "prototype"];
    const hasDangerousKeys = (obj: any): boolean => {
      if (typeof obj !== "object" || obj === null) return false;

      for (const key of Object.keys(obj)) {
        if (dangerousKeys.includes(key)) return true;
        if (typeof obj[key] === "object" && hasDangerousKeys(obj[key])) {
          return true;
        }
      }
      return false;
    };

    if (hasDangerousKeys(parsed)) {
      errors.push("JSON contains dangerous properties");
      return { isValid: false, errors };
    }

    return {
      isValid: true,
      errors: [],
      sanitizedData: parsed,
    };
  }

  /**
   * Validate Shopify product ID format
   */
  static validateShopifyId(id: string, type: "Product" | "Variant" | "Order"): ValidationResult {
    const errors: string[] = [];

    if (!id) {
      errors.push("ID is required");
      return { isValid: false, errors };
    }

    const expectedPrefix = `gid://shopify/${type}/`;
    if (!id.startsWith(expectedPrefix)) {
      errors.push(`Invalid ${type} ID format. Expected format: ${expectedPrefix}...`);
      return { isValid: false, errors };
    }

    const numericPart = id.replace(expectedPrefix, "");
    if (!/^\d+$/.test(numericPart)) {
      errors.push("ID must contain only numeric characters after prefix");
      return { isValid: false, errors };
    }

    return {
      isValid: true,
      errors: [],
      sanitizedData: id,
    };
  }

  /**
   * Rate limit validation
   */
  static validateRateLimit(
    identifier: string,
    windowMs: number,
    maxRequests: number
  ): boolean {
    // This is a simple in-memory rate limiter
    // In production, use Redis or similar
    if (!this.rateLimitStore) {
      this.rateLimitStore = new Map();
    }

    const now = Date.now();
    const key = identifier;

    let record = this.rateLimitStore.get(key);

    if (!record || now - record.resetTime > windowMs) {
      // Create new record
      this.rateLimitStore.set(key, {
        count: 1,
        resetTime: now + windowMs,
      });
      return true;
    }

    if (record.count >= maxRequests) {
      return false; // Rate limit exceeded
    }

    record.count++;
    return true;
  }

  private static rateLimitStore: Map<
    string,
    { count: number; resetTime: number }
  > | null = null;

  /**
   * Sanitize object recursively
   */
  static sanitizeObject(obj: any, maxDepth: number = 5): any {
    if (maxDepth <= 0) return null;
    if (obj === null || obj === undefined) return obj;

    if (typeof obj === "string") {
      return this.sanitizeString(obj);
    }

    if (typeof obj === "number") {
      return isFinite(obj) ? obj : null;
    }

    if (typeof obj === "boolean") {
      return obj;
    }

    if (Array.isArray(obj)) {
      return obj.map((item) => this.sanitizeObject(item, maxDepth - 1));
    }

    if (typeof obj === "object") {
      const sanitized: any = {};
      for (const [key, value] of Object.entries(obj)) {
        const sanitizedKey = this.sanitizeString(key);
        if (sanitizedKey) {
          sanitized[sanitizedKey] = this.sanitizeObject(value, maxDepth - 1);
        }
      }
      return sanitized;
    }

    return null;
  }
}
