/**
 * ===============================================================================
 * 📄 Archivo: clients.controller.ts
 * 📍 Ubicación: backend/src/modules/clients/clients.controller.ts
 * 🧩 Módulo: ClientsModule
 *
 * 📝 Descripción:
 * Este archivo define el Controlador (Controller) para la entidad 'Clients' (Clientes).
 * En la arquitectura de NestJS, el controlador es la puerta de entrada para las peticiones HTTP.
 * Su responsabilidad es recibir la petición, validar los datos básicos (a través de DTOs y Pipes),
 * llamar al servicio correspondiente para ejecutar la lógica de negocio, y devolver una respuesta.
 *
 * 🔗 Arquitectura:
 * [Cliente HTTP] --> [ClientsController] --> [ClientsService] --> [Base de Datos]
 *
 * 🛡️ Seguridad:
 * - Utiliza `JwtAuthGuard` a nivel de clase, asegurando que TODOS los endpoints requieran
 *   que el usuario esté autenticado mediante un token JWT válido.
 * ===============================================================================
 */

import { Controller, Get, Post, Body, Put, Param, Delete, UseGuards, Query, ParseIntPipe, Req, Patch } from '@nestjs/common';
import { ClientsService } from './clients.service';
import { CreateClientDto } from './dtos/create-client.dto';
import { UpdateClientDto } from './dtos/update-client.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { User } from '../users/user.entity';

/**
 * Clase controladora para la gestión de clientes.
 * Mapea las rutas que comienzan con '/clients'.
 */
@Controller('clients')
@UseGuards(JwtAuthGuard) // 🔒 Bloqueo de seguridad: Solo usuarios logueados pueden acceder.
export class ClientsController {

    // Inyección de dependencias: NestJS inyecta automáticamente la instancia de ClientsService.
    constructor(private readonly clientsService: ClientsService) { }

    /**
     * 📝 Crear un nuevo cliente.
     * Método: POST /clients
     * 
     * @param {CreateClientDto} createClientDto - Objeto con los datos del nuevo cliente.
     *                                            Se valida automáticamente contra las reglas del DTO.
     * @param {User} user - Usuario autenticado que realiza la acción (extraído del token JWT).
     * @returns {Promise<Client>} El cliente creado.
     */
    @Post()
    create(@Body() createClientDto: CreateClientDto, @GetUser() user: User) {
        // Delega la lógica de negocio al servicio, pasando los datos y el usuario auditor.
        return this.clientsService.create(createClientDto, user);
    }

    /**
     * 📋 Obtener lista paginada de clientes.
     * Método: GET /clients
     * 
     * @param {number} page - Número de página actual (por defecto 1).
     * @param {number} limit - Cantidad de resultados por página (por defecto 10).
     * @param {string} [search] - Término de búsqueda opcional para filtrar por nombre/RUT.
     * @returns {Promise<PaginatedResult<Client>>} Lista de clientes y metadata de paginación.
     */
    @Get()
    findAll(
        @Query('page') page: number = 1,     // Recibe 'page' de la query string (?page=1)
        @Query('limit') limit: number = 10,  // Recibe 'limit' de la query string (?limit=10)
        @Query('search') search?: string     // Recibe 'search' opcional (?search=...)
    ) {
        // Llama al servicio para ejecutar la búsqueda paginada.
        return this.clientsService.findAll(page, limit, search);
    }

    /**
     * 🔍 Verificar si un RUT ya existe.
     * Método: GET /clients/check-rut/:rut
     * Útil para validaciones en tiempo real en el frontend.
     * 
     * @param {string} rut - El RUT a verificar (pasado como parámetro de ruta).
     * @returns {Promise<{exists: boolean}>} Objeto indicando si existe o no.
     */
    @Get('check-rut/:rut')
    async checkRut(@Param('rut') rut: string) {
        // Busca un cliente por su RUT exacto
        const client = await this.clientsService.findByRut(rut);
        // Devuelve true si "client" no es null/undefined, false en caso contrario.
        return { exists: !!client };
    }

    /**
     * 🆔 Obtener un cliente específico por ID.
     * Método: GET /clients/:id
     * 
     * @param {number} id - ID numérico del cliente. 'ParseIntPipe' convierte el string de la URL a número automáticamente.
     * @returns {Promise<Client>} El cliente encontrado.
     */
    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.clientsService.findOne(id);
    }

    /**
     * ✏️ Actualizar un cliente existente.
     * Método: PUT /clients/:id
     * 
     * @param {number} id - ID del cliente a actualizar.
     * @param {UpdateClientDto} updateClientDto - Datos nuevos para actualizar.
     * @param {User} user - Usuario que realiza la modificación (para auditoría).
     * @returns {Promise<Client>} El cliente actualizado.
     */
    @Put(':id')
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() updateClientDto: UpdateClientDto,
        @GetUser() user: User
    ) {
        // Se envía el ID, los datos a cambiar, y el usuario responsable al servicio.
        return this.clientsService.update(id, updateClientDto, user);
    }

    /**
     * 🔄 Cambiar solo el estado de un cliente (Activo/Inactivo).
     * Método: PATCH /clients/:id/status
     * Se usa PATCH porque es una actualización parcial de un solo campo.
     * 
     * @param {number} id - ID del cliente.
     * @param {string} estado - Nuevo estado ('Activo', 'Inactivo', etc.).
     * @param {User} user - Usuario auditor.
     * @returns {Promise<Client>} El cliente con el estado actualizado.
     */
    @Patch(':id/status')
    changeStatus(
        @Param('id', ParseIntPipe) id: number,
        @Body('estado') estado: string, // Extrae solo la propiedad 'estado' del cuerpo del request
        @GetUser() user: User
    ) {
        return this.clientsService.changeStatus(id, estado, user);
    }

    /**
     * 🗑️ Eliminar un cliente.
     * Método: DELETE /clients/:id
     * Generalmente realiza un borrado lógico (soft delete) o verifica dependencias antes de borrar.
     * 
     * @param {number} id - ID del cliente a eliminar.
     * @param {User} user - Usuario que solicita la eliminación.
     * @returns {Promise<void>}
     */
    @Delete(':id')
    remove(
        @Param('id', ParseIntPipe) id: number,
        @GetUser() user: User
    ) {
        return this.clientsService.remove(id, user);
    }
}
