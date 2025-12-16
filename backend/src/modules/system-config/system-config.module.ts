import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SystemConfigService } from './system-config.service';
import { SystemConfigController } from './system-config.controller';
import { SystemConfig } from './entities/system-config.entity';
import { NetworkConfig } from './entities/network-config.entity';
import { Backup } from './entities/backup.entity';
import { SecurityConfig } from './entities/security-config.entity';

@Module({
  imports: [TypeOrmModule.forFeature([SystemConfig, NetworkConfig, Backup, SecurityConfig])],
  controllers: [SystemConfigController],
  providers: [SystemConfigService],
  exports: [SystemConfigService]
})
export class SystemConfigModule { }
