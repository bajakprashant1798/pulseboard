import { UserModel } from "./user.model.js";

export class UserRepository {
  static async findByEmail(email: string) {
    return UserModel.findOne({ email }).select(
      "+password"
    );
  }

  static async createUser(data: any) {
    return UserModel.create(data);
  }

  static async findById(userId: string) {
    return UserModel.findById(userId);
  }

  static async updateRefreshToken(
    userId: string,
    refreshToken: string
  ) {
    return UserModel.findByIdAndUpdate(userId, {
      refreshToken,
    });
  }

  static async findByRefreshToken(
   refreshToken: string
  ) {
  return UserModel.findOne({
      refreshToken,
  });
}
}