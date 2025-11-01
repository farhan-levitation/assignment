import { NextApiRequest, NextApiResponse } from 'next';

type ResponseData<T = unknown> = {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
};

export const sendSuccess = <T = unknown>(
  res: NextApiResponse,
  data: T,
  statusCode = 200
): void => {
  const response: ResponseData<T> = {
    success: true,
    data,
  };
  res.status(statusCode).json(response);
};

export const sendError = (
  res: NextApiResponse,
  message: string,
  statusCode = 400,
  error?: unknown
): void => {
  const errorMessage = error instanceof Error ? error.message : String(error);
  const response: ResponseData = {
    success: false,
    message,
    error: process.env.NODE_ENV === 'development' ? errorMessage : undefined,
  };
  res.status(statusCode).json(response);
};

export const validateRequest = (
  req: NextApiRequest,
  res: NextApiResponse,
  method: string
): void | ReturnType<typeof sendError> => {
  if (req.method !== method) {
    return sendError(res, `Method ${req.method} not allowed`, 405);
  }
};
