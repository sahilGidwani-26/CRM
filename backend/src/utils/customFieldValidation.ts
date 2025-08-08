import CustomFieldModel from 'src/models/CustomField.model';
import { logger } from './logger';

export const validateCustomFields = async (
  tenantId: string,
  module: string,
  customFields: Record<string, any> = {} // Default to empty object
): Promise<{ isValid: boolean; errors: string[] }> => {
  const errors: string[] = [];

  const fieldDefs = await CustomFieldModel.find({ tenantId, module });
  const validFieldNames = fieldDefs.map((f) => f.name);

  // Check for invalid field names
  for (const key of Object.keys(customFields)) {
    if (!fieldDefs.find(f => f.name === key)) {
      errors.push(`Invalid custom field: ${key}`);
    }
  }


  // Validate field types and required fields
  for (const fieldDef of fieldDefs) {
    const value = customFields[fieldDef.name];

    // Check required fields
    if (fieldDef.required && (value === undefined || value === null || value === '')) {
      errors.push(`${fieldDef.label || fieldDef.name} is required`);
    }


    // Validate field type
    if (value !== undefined && value !== null) {
      switch (fieldDef.type) {
        case 'string':
          if (typeof value !== 'string') errors.push(`${fieldDef.label} must be a string`);
          break;
        case 'number':
          if (typeof value !== 'number' || isNaN(value)) errors.push(`${fieldDef.label} must be a number`);
          break;
        case 'boolean':
          if (typeof value !== 'boolean') errors.push(`${fieldDef.label} must be a boolean`);
          break;
        case 'date':
          if (isNaN(Date.parse(value))) errors.push(`${fieldDef.label} must be a valid date`);
          break;
        case 'dropdown':
          if (fieldDef.options && !fieldDef.options.includes(value)) {
            errors.push(`${fieldDef.label} must be one of: ${fieldDef.options.join(', ')}`);
          } else if (!fieldDef.options) {
            errors.push(`${fieldDef.label} has no valid options defined`);
          }
          break;
        case 'file':
          // Add file validation logic if needed
          break;
      }
    }
  }

  if (errors.length > 0) {
    logger.error(`Custom field validation failed for tenant ${tenantId}, module ${module}: ${errors.join('; ')}`);
  }

  return { isValid: errors.length === 0, errors };
};