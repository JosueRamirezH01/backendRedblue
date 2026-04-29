import { Request, Response } from 'express';
import { UserService } from '../services/user.service';
import { z } from 'zod';
import { IUpdateUserDTO, IUpdateStatusDTO } from '../types/user.types';

// Esquemas de validación
const updateUserSchema = z.object({
    name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres').optional(),
    email: z.string().email('Email inválido').optional(),
}) satisfies z.ZodType<IUpdateUserDTO>;

const updateStatusSchema = z.object({
    isActive: z.boolean()
}) satisfies z.ZodType<IUpdateStatusDTO>;

export class UserController {
    private userService: UserService;

    constructor() {
        this.userService = new UserService();
    }

    async getAllUsers(req: Request, res: Response) {
        try {
            const users = await this.userService.getAllUsers();
            
            res.status(200).json(users);
        } catch (error) {
            console.error('[UserController] Error in getAllUsers:', error);
            res.status(500).json({ 
                message: 'Error al obtener usuarios', 
                error: error instanceof Error ? error.message : 'Error desconocido'
            });
        }
    }

    async getUserById(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const user = await this.userService.getUserById(id);
            res.status(200).json(user);
        } catch (error) {
            if (error instanceof Error && error.message === 'Usuario no encontrado') {
                return res.status(404).json({ message: error.message });
            }
            res.status(500).json({ message: 'Error al obtener usuario', error });
        }
    }

    async updateUserStatus(req: Request, res: Response) {
        try {
            const { id } = req.params;
            
            const validationResult = updateStatusSchema.safeParse(req.body);
            
            if (!validationResult.success) {
                return res.status(400).json({ 
                    message: 'Datos inválidos', 
                    errors: validationResult.error.errors 
                });
            }

            const { isActive } = validationResult.data;
            
            // Obtener el usuario antes de la actualización para comparar estados
            const currentUser = await this.userService.getUserById(id);
            const user = await this.userService.updateUserStatus(id, isActive);
            
            // Mensaje diferente si fue una activación
            let message = `Usuario ${isActive ? 'habilitado' : 'deshabilitado'} exitosamente`;
            if (!currentUser.isActive && isActive) {
                message += '. Se ha enviado una notificación al usuario.';
            }
            
            res.status(200).json({
                message,
                user
            });
        } catch (error) {
            if (error instanceof Error && error.message === 'Usuario no encontrado') {
                return res.status(404).json({ message: error.message });
            }
            res.status(500).json({ message: 'Error al actualizar estado del usuario', error });
        }
    }

    async updateUser(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const validationResult = updateUserSchema.safeParse(req.body);
            
            if (!validationResult.success) {
                return res.status(400).json({ 
                    message: 'Datos inválidos', 
                    errors: validationResult.error.errors 
                });
            }

            const user = await this.userService.updateUser(id, validationResult.data);
            
            res.status(200).json({
                message: 'Usuario actualizado exitosamente',
                user
            });
        } catch (error) {
            if (error instanceof Error && error.message === 'Usuario no encontrado') {
                return res.status(404).json({ message: error.message });
            }
            res.status(500).json({ message: 'Error al actualizar usuario', error });
        }
    }

    async deleteUser(req: Request, res: Response) {
        try {
            const { id } = req.params;
            await this.userService.deleteUser(id);
            res.status(200).json({ message: 'Usuario eliminado exitosamente' });
        } catch (error) {
            if (error instanceof Error && error.message === 'Usuario no encontrado') {
                return res.status(404).json({ message: error.message });
            }
            res.status(500).json({ message: 'Error al eliminar usuario', error });
        }
    }
} 