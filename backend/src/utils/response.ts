
export const successResponse = (res: any, data: any, message = 'Success', statusCode = 200) => {
    return res.status(statusCode).json({
        success: true,
        message,
        data,
    });
};

export const errorResponse = (res: any, error: any, message = 'Error', statusCode = 500) => {
    return res.status(statusCode).json({
        success: false,
        message,
        error: typeof error === 'string' ? error : error?.message || error,
    });
};

