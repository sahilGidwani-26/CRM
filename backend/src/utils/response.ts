// utils/response.ts
import { Response } from 'express';

interface SuccessResponse {
  success: true;
  message: string;
  data: any;
  error: null;
}

interface ErrorResponse {
  success: false;
  message: string;
  data: null;
  error: string;
}

export const successResponse = (
  res: Response,
  data: any,
  message: string = 'Success',
  statusCode: number = 200
): Response<SuccessResponse> => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    error: null,
  });
};

export const errorResponse = (
  res: Response,
  error: unknown,
  message: string = 'Error',
  statusCode: number = 500
): Response<ErrorResponse> => {
  const errorMessage = error instanceof Error ? error.message : String(error || 'Unknown error');
  return res.status(statusCode).json({
    success: false,
    message,
    data: null,
    error: errorMessage,
  });
};