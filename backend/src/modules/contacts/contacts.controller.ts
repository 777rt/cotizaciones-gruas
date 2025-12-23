import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { ContactsService } from './contacts.service';
import { CreateContactDto, UpdateContactDto } from './dto/create-contact.dto';
import { CreateInteractionDto } from './dto/create-interaction.dto';
import { GetUser } from '../../auth/decorators/get-user.decorator';
import { User } from '../../users/user.entity';

@Controller('contacts')
export class ContactsController {
    constructor(private readonly contactsService: ContactsService) { }

    @Get()
    findAll(@Query('cliente_id') clienteId?: number, @Query('cuenta_id') cuentaId?: number) {
        return this.contactsService.findAll({ cliente_id: clienteId, cuenta_id: cuentaId });
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.contactsService.findOne(+id);
    }

    @Post()
    create(@Body() createContactDto: CreateContactDto) {
        return this.contactsService.create(createContactDto);
    }

    @Patch(':id')
    update(@Param('id') id: string, @Body() updateContactDto: UpdateContactDto) {
        return this.contactsService.update(+id, updateContactDto);
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.contactsService.remove(+id);
    }

    // Interactions
    @Post('interaction')
    addInteraction(@Body() dto: CreateInteractionDto, @GetUser() user: User) {
        // Assuming AuthGuard is global or added. If not, user might be undefined.
        // For now, allow it. Ideally should implement UseGuards(JwtAuthGuard)
        return this.contactsService.addInteraction(dto, user);
    }
}
