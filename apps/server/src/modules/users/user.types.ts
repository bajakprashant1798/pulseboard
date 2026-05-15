export interface IUser {
  name: string;

  email: string;

  password: string;

  refreshToken?: string;

  createdAt: Date;

  updatedAt: Date;
}