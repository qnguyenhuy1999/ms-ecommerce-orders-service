import { InternalAxiosRequestConfig } from "axios";

const getUserAccessToken = (req: InternalAxiosRequestConfig): string | null => {
  const authHeader: string = req.headers.authorization;
  if (!authHeader) {
    return null;
  }

  const token = authHeader.split(" ")[1];
  if (!token) {
    return null;
  }

  return token;
};

export { getUserAccessToken };
