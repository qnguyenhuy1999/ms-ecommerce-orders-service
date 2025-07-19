interface IZodError {
  path: string;
  message: string;
}

interface MiddlewareError {
  name: string;
  message: string;
  stack?: string;
}

export { IZodError, MiddlewareError };
