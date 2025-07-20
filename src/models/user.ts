interface IUser {
  userId: string;
  email: string;
  password: string;
  roleId?: string | null;
  googleId?: string | null;
  accessToken?: string | null;
  refreshToken?: string | null;
  isVerified: boolean;
  isLocked: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export { IUser };
