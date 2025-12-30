import { DataSource } from 'typeorm';
import { UserEntity } from '../../domains/users/infrastructure/entities/user-uuid.entity';
import { UserRole } from '../../domains/users/application/dto/create-user.dto';
import * as bcrypt from 'bcryptjs';

export class DatabaseSeeder {
    constructor(private dataSource: DataSource) { }

    async run() {
        const userRepository = this.dataSource.getRepository(UserEntity);

        // Verificar si ya existen usuarios
        const count = await userRepository.count();
        if (count > 0) {
            console.log('🌱 La base de datos ya tiene datos iniciales. Saltando seed.');
            return;
        }

        console.log('🌱 Iniciando Seed de Base de Datos...');

        const adminPassword = await bcrypt.hash('Admin123!', 10);

        const adminUser = userRepository.create({
            nombre: 'Administrador Sistema',
            email: 'admin@gruasperez.com',
            password: adminPassword,
            rol: UserRole.ADMIN,
            activo: true,
            telefono: '+56912345678'
        });

        await userRepository.save(adminUser);
        console.log('✅ Usuario Administrador creado');
    }
}
