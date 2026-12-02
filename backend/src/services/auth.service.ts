import { dbStore, verifyPassword, AdminUser } from "../config/store";
import { signToken } from "../utils/jwt";
import { AppError } from "../utils/AppError";

function publicUser(user: AdminUser) {
  return { id: user.id, name: user.name, email: user.email, role: user.role, messId: user.messId };
}

export const authService = {
  async login(email: string, pass: string) {
    const user = dbStore.get("users").find(u => u.email.toLowerCase() === email.toLowerCase() && u.isActive);
    if (!user || !verifyPassword(pass, user.passwordHash, user.salt, user.passwordIterations || 1000)) throw new AppError("Invalid email or password", 401, "INVALID_CREDENTIALS");
    const token = signToken({ id: user.id, role: user.role, messId: user.messId, email: user.email, name: user.name });
    return { token, user: publicUser(user) };
  },
  async getCurrentUser(userId: string) {
    const user = dbStore.get("users").find(u => u.id === userId);
    if (!user) throw new AppError("User not found", 404, "NOT_FOUND");
    return publicUser(user);
  }
};
