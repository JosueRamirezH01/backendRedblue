import { IUser, IUserRepository } from '../types/user.types';
import { db } from '../config/database';
import { users } from '../models/schema';
import { eq } from 'drizzle-orm';

const transformUser = (user: any): IUser => ({
    ...user,
    deviceToken: user.deviceToken ?? undefined,
    profilePictureUrl: user.profilePictureUrl ?? undefined,
    lastLogin: user.lastLogin ?? undefined
});

export class UserRepository implements IUserRepository {
    async findAll(): Promise<IUser[]> {
        try {
            const allUsers = await db.select().from(users);
            return allUsers.map(transformUser);
        } catch (error) {
            console.error('[UserRepository] Error al obtener usuarios:', error);
            throw error;
        }
    }

    async findById(id: string): Promise<IUser | null> {
        const user = await db.select()
            .from(users)
            .where(eq(users.id, id))
            .limit(1);
        
        return user[0] ? transformUser(user[0]) : null;
    }

    async updateStatus(id: string, isActive: boolean): Promise<IUser | null> {
        const [updatedUser] = await db.update(users)
            .set({ 
                isActive,
                updatedAt: new Date()
            })
            .where(eq(users.id, id))
            .returning();
        
        return updatedUser ? transformUser(updatedUser) : null;
    }

    async update(id: string, userData: Partial<IUser>): Promise<IUser | null> {
        const [updatedUser] = await db.update(users)
            .set({ 
                ...userData,
                updatedAt: new Date()
            })
            .where(eq(users.id, id))
            .returning();
        
        return updatedUser ? transformUser(updatedUser) : null;
    }

    async delete(id: string): Promise<IUser | null> {
        const [deletedUser] = await db.delete(users)
            .where(eq(users.id, id))
            .returning();
        
        return deletedUser ? transformUser(deletedUser) : null;
    }
} 