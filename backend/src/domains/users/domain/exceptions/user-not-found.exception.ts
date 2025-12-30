import { NotFoundException } from '@nestjs/common';

export class UserNotFoundException extends NotFoundException {
    constructor(userId: number) {
        super(`Usuario con ID ${userId} no encontrado en el sistema`);
    }
}
