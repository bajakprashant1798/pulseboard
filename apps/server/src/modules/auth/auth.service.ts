import { ApiError } from "@/common/errors/ApiError.js";

import {
  comparePassword,
  hashPassword,
} from "@/common/utils/password.js";

import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "@/common/utils/jwt.js";

import { UserRepository } from "@/modules/users/user.repository.js";

export class AuthService {
  static async register(data: {
    name: string;
    email: string;
    password: string;
  }) {
    const existingUser =
      await UserRepository.findByEmail(
        data.email
      );

    if (existingUser) {
      throw new ApiError(
        409,
        "User already exists"
      );
    }

    const hashedPassword =
      await hashPassword(data.password);

    const user =
      await UserRepository.createUser({
        ...data,

        password: hashedPassword,
      });

    return user;
  }

  static async login(data: {
    email: string;
    password: string;
  }) {
    const user =
      await UserRepository.findByEmail(
        data.email
      );

    if (!user) {
      throw new ApiError(
        401,
        "Invalid credentials"
      );
    }
    

    const isPasswordCorrect =
      await comparePassword(
        data.password,
        user.password
      );

    if (!isPasswordCorrect) {
      throw new ApiError(
        401,
        "Invalid credentials"
      );
    }

    const accessToken =
      generateAccessToken(user.id);

    const refreshToken =
      generateRefreshToken(user.id);

    await UserRepository.updateRefreshToken(
      user.id,
      refreshToken
    );

    return {
      user,

      accessToken,

      refreshToken,
    };
  }

    static async logout(userId: string) {
        await UserRepository.updateRefreshToken(
            userId,
            ""
        );
    }

    static async refreshAccessToken(
        refreshToken: string
    ) {
    if (!refreshToken) {
        throw new ApiError(
        401,
        "Refresh token missing"
        );
    }

  const decoded =
    verifyRefreshToken(refreshToken);

  const user =
    await UserRepository.findByRefreshToken(
      refreshToken
    );

  if (!user) {
    throw new ApiError(
      401,
      "Invalid refresh token"
    );
  }

  const accessToken =
    generateAccessToken(
      decoded.userId
    );

  return {
    accessToken,
  };
}
}