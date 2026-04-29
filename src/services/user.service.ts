import { UserRepository } from '../repositories/user.repository';
import { NotificationService } from './notification.service';
import { IUser, IUserService, IUpdateUserDTO } from '../types/user.types';

export class UserService implements IUserService {
    private userRepository: UserRepository;
    private notificationService: NotificationService;

    constructor() {
        this.userRepository = new UserRepository();
        this.notificationService = new NotificationService();
    }

    async getAllUsers(): Promise<IUser[]> {
        try {
            console.log('[UserService] getAllUsers');
            return this.userRepository.findAll();
        } catch (error) {
            console.error('[UserService] Error al obtener usuarios:', error);
            throw error;
        }
    }

    async getUserById(id: string): Promise<IUser> {
        const user = await this.userRepository.findById(id);
        if (!user) {
            throw new Error('Usuario no encontrado');
        }
        return user;
    }

    async updateUserStatus(id: string, isActive: boolean): Promise<IUser> {
        // Obtener el usuario antes de la actualización para comparar estados
        const currentUser = await this.userRepository.findById(id);
        if (!currentUser) {
            throw new Error('Usuario no encontrado');
        }

        // Actualizar el estado del usuario
        const user = await this.userRepository.updateStatus(id, isActive);
        if (!user) {
            throw new Error('Usuario no encontrado');
        }

        // Si el usuario fue habilitado (cambió de inactivo a activo), enviar notificación
        if (!currentUser.isActive && isActive) {
            console.log(`📱 Logging: Sending account activation notification to user ${user.fullName} (${user.id})`);
            
            try {
                const alert = {
                    id: `user-activated-${Date.now()}`,
                    title: '🎉 ¡Cuenta Activada!',
                    content: 'Tu cuenta ha sido habilitada por un administrador. Ya puedes acceder a todas las funcionalidades.',
                    type: 'info',
                    status: 'active' as const,
                    createdAt: new Date()
                };

                await this.notificationService.sendNotification(user.id, alert);
                console.log(`📱 Logging: Account activation notification sent successfully to user ${user.fullName}`);
            } catch (notificationError) {
                console.error(`📱 Logging: Error sending activation notification to user ${user.fullName}:`, notificationError);
                // No lanzamos el error para que la activación del usuario no falle
            }
        }

        return user;
    }

    async updateUser(id: string, userData: IUpdateUserDTO): Promise<IUser> {
        const user = await this.userRepository.update(id, userData);
        if (!user) {
            throw new Error('Usuario no encontrado');
        }
        return user;
    }

    async deleteUser(id: string): Promise<void> {
        const user = await this.userRepository.delete(id);
        if (!user) {
            throw new Error('Usuario no encontrado');
        }
    }
} 