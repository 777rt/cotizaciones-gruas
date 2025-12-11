import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user.entity';
import { UsersService } from './users.service';
import { UserController } from './user.controller';
import { PasswordValidationService } from './password-validation.service';
import { PasswordResetService } from './password-reset.service';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  controllers: [UserController],
  providers: [UsersService, PasswordValidationService, PasswordResetService],
  exports: [UsersService, PasswordValidationService, PasswordResetService],
})
export class UsersModule { }
