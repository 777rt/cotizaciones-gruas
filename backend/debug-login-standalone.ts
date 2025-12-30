
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from './src/domains/users/infrastructure/entities/user.entity'; // Ajusta la ruta si es necesario

// Configuración inline para no depender de otros archivos
const AppDataSource = new DataSource({
    type: 'mysql',
    host: 'localhost',
    port: 3306,
    username: 'root',
    password: '',
    database: 'cotizaciones_gruas',
    entities: [User],
    synchronize: false,
});

async function debugLogin() {
    try {
        await AppDataSource.initialize();
        console.log('Database connected.');

        const email = 'admin@gruasperez.com';
        const passwordInput = 'Admin123!';

        console.log(`Searching for user: ${email}`);
        const userRepository = AppDataSource.getRepository(User);
        const user = await userRepository.findOne({ where: { email } });

        if (!user) {
            console.error('ERROR: User not found in database.');
            process.exit(1);
        }

        console.log('User found:');
        console.log(` - ID: ${user.id}`);
        console.log(` - Email: ${user.email}`);
        console.log(` - Role: ${user.rol}`);
        // console.log(` - Activo: ${user.activo}`); // Activo might not be in the Entity definition being used if I didn't update the file correctly, but let's see.

        console.log('\n--- Password Verification ---');
        console.log(`Input Password: '${passwordInput}'`);
        console.log(`Stored Hash:    '${user.password}'`);

        const isMatch = await bcrypt.compare(passwordInput, user.password);
        console.log(`\nResult: bcrypt.compare() returned: ${isMatch}`);

        if (isMatch) {
            console.log('SUCCESS: Password matches! Login should work.');
        } else {
            console.log('FAILURE: Password does NOT match.');

            // Generate a valid hash for comparison
            const newHash = await bcrypt.hash(passwordInput, 10);
            console.log(`\nExpected Hash for '${passwordInput}' should look like: ${newHash}`);
            console.log('(Note: bcrypt salts are random so it won\'t match exactly, but the format should be similar)');
        }

    } catch (error) {
        console.error('Fatal error:', error);
    } finally {
        await AppDataSource.destroy();
    }
}

debugLogin();
