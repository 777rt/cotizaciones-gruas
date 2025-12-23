import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Contact } from './entities/contact.entity';
import { ContactInteraction } from './entities/contact-interaction.entity';
import { ContactDocument } from './entities/contact-document.entity';
import { CreateContactDto, UpdateContactDto } from './dto/create-contact.dto';
import { CreateInteractionDto } from './dto/create-interaction.dto';
import { Client } from '../../clients/entities/client.entity';
import { Cuenta } from '../../cuentas/entities/cuenta.entity';
import { User } from '../../users/user.entity';

@Injectable()
export class ContactsService {
    constructor(
        @InjectRepository(Contact)
        private contactsRepository: Repository<Contact>,
        @InjectRepository(ContactInteraction)
        private interactionsRepository: Repository<ContactInteraction>,
        @InjectRepository(ContactDocument)
        private documentsRepository: Repository<ContactDocument>,
    ) { }

    async findAll(params?: { cliente_id?: number; cuenta_id?: number }): Promise<Contact[]> {
        const query = this.contactsRepository.createQueryBuilder('contact')
            .leftJoinAndSelect('contact.cliente', 'cliente')
            .leftJoinAndSelect('contact.cuentas', 'cuentas')
            .orderBy('contact.nombre', 'ASC');

        if (params?.cliente_id) {
            query.andWhere('cliente.id = :clientId', { clientId: params.cliente_id });
        }

        if (params?.cuenta_id) {
            query.innerJoin('contact.cuentas', 'c', 'c.id = :cuentaId', { cuentaId: params.cuenta_id });
        }

        return query.getMany();
    }

    async findOne(id: number): Promise<Contact> {
        const contact = await this.contactsRepository.findOne({
            where: { id },
            relations: ['cliente', 'cuentas', 'interacciones', 'documentos', 'interacciones.usuario']
        });
        if (!contact) {
            throw new NotFoundException(`Contact #${id} not found`);
        }
        return contact;
    }

    async create(createContactDto: CreateContactDto): Promise<Contact> {
        const contact = this.contactsRepository.create({
            ...createContactDto,
            cliente: { id: createContactDto.cliente_id } as Client,
            cuentas: createContactDto.cuenta_ids?.map(id => ({ id } as Cuenta)) || []
        });
        return this.contactsRepository.save(contact);
    }

    async update(id: number, updateContactDto: UpdateContactDto): Promise<Contact> {
        const contact = await this.findOne(id);

        Object.assign(contact, updateContactDto);

        if (updateContactDto.cuenta_ids) {
            contact.cuentas = updateContactDto.cuenta_ids.map(id => ({ id } as Cuenta));
        }

        return this.contactsRepository.save(contact);
    }

    async remove(id: number): Promise<void> {
        const contact = await this.findOne(id);
        await this.contactsRepository.remove(contact);
    }

    // Interactions
    async addInteraction(dto: CreateInteractionDto, user: User): Promise<ContactInteraction> {
        const interaction = this.interactionsRepository.create({
            ...dto,
            contacto: { id: dto.contact_id } as Contact,
            usuario: user
        });
        return this.interactionsRepository.save(interaction);
    }

    async getInteractions(contactId: number): Promise<ContactInteraction[]> {
        return this.interactionsRepository.find({
            where: { contacto: { id: contactId } },
            order: { fecha: 'DESC' },
            relations: ['usuario']
        });
    }

    // Documents
    async addDocument(contactId: number, fileUrl: string, name: string, expiration?: Date): Promise<ContactDocument> {
        const doc = this.documentsRepository.create({
            nombre: name,
            url: fileUrl,
            fecha_vencimiento: expiration,
            contacto: { id: contactId } as Contact
        });
        return this.documentsRepository.save(doc);
    }
}
