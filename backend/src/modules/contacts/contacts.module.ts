import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Contact } from './entities/contact.entity';
import { ContactInteraction } from './entities/contact-interaction.entity';
import { ContactDocument } from './entities/contact-document.entity';
import { ContactsService } from './contacts.service';
import { ContactsController } from './contacts.controller';

@Module({
    imports: [
        TypeOrmModule.forFeature([Contact, ContactInteraction, ContactDocument])
    ],
    controllers: [ContactsController],
    providers: [ContactsService],
    exports: [ContactsService]
})
export class ContactsModule { }
