import { z } from 'zod';

export const userRoleSchema = z.enum(['admin', 'user']);
export type UserRole = z.infer<typeof userRoleSchema>;

export const userSchema = z.object({
    id: z.string().uuid(),
    email: z.string().email('Email inválido').max(255),
    passwordHash: z.string().min(1, 'La contraseña es requerida').max(255),
    fullName: z.string().min(3, 'El nombre debe tener al menos 3 caracteres').max(255),
    role: userRoleSchema.default('user'),
    deviceToken: z.string().max(255).optional(),
    profilePictureUrl: z.string().max(500).optional(),
    createdAt: z.date(),
    updatedAt: z.date(),
    lastLogin: z.date().optional(),
    isActive: z.boolean().default(true)
});

export const userResponseSchema = userSchema.omit({ passwordHash: true });

export const updateUserSchema = z.object({
    fullName: z.string().min(3, 'El nombre debe tener al menos 3 caracteres').max(255).optional(),
    email: z.string().email('Email inválido').max(255).optional(),
    deviceToken: z.string().max(255).optional(),
    profilePictureUrl: z.string().max(500).optional()
});

export const updateStatusSchema = z.object({
    isActive: z.boolean()
});

export type IUser = z.infer<typeof userSchema>;
export type IUserResponse = z.infer<typeof userResponseSchema>;
export type IUpdateUserDTO = z.infer<typeof updateUserSchema>;
export type IUpdateStatusDTO = z.infer<typeof updateStatusSchema>;

export interface IUserRepository {
    findAll(): Promise<IUser[]>;
    findById(id: string): Promise<IUser | null>;
    updateStatus(id: string, isActive: boolean): Promise<IUser | null>;
    update(id: string, userData: Partial<IUser>): Promise<IUser | null>;
    delete(id: string): Promise<IUser | null>;
}

export interface IUserService {
    getAllUsers(): Promise<IUser[]>;
    getUserById(id: string): Promise<IUser>;
    updateUserStatus(id: string, isActive: boolean): Promise<IUser>;
    updateUser(id: string, userData: Partial<IUser>): Promise<IUser>;
    deleteUser(id: string): Promise<void>;
} 