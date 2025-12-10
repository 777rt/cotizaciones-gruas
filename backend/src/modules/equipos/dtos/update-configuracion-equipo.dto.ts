import { PartialType } from '@nestjs/mapped-types';
import { CreateConfiguracionEquipoDto } from './create-configuracion-equipo.dto';

export class UpdateConfiguracionEquipoDto extends PartialType(CreateConfiguracionEquipoDto) { }
