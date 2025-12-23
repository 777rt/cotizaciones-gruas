import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DocumentoTecnico, CategoriaDocumento } from './entities/documento-tecnico.entity';

@Injectable()
export class BibliotecaService {
    constructor(
        @InjectRepository(DocumentoTecnico)
        private docRepository: Repository<DocumentoTecnico>
    ) { }

    async findAll(categoria?: CategoriaDocumento, modelo?: string): Promise<DocumentoTecnico[]> {
        const query = this.docRepository.createQueryBuilder('doc')
            .orderBy('doc.titulo', 'ASC');

        if (categoria) {
            query.andWhere('doc.categoria = :categoria', { categoria });
        }

        if (modelo) {
            // Buscamos coincidencia exacta o documentos generales (modelo null)
            query.andWhere('(doc.modelo_equipo = :modelo OR doc.modelo_equipo IS NULL)', { modelo });
        }

        return query.getMany();
    }

    async create(dto: Partial<DocumentoTecnico>): Promise<DocumentoTecnico> {
        const doc = this.docRepository.create(dto);
        return this.docRepository.save(doc);
    }

    async delete(id: number): Promise<void> {
        await this.docRepository.delete(id);
    }

    // Método para "Pack de Documentos" sugerido
    async getSuggestedPack(modelo: string): Promise<DocumentoTecnico[]> {
        return this.docRepository.createQueryBuilder('doc')
            .where('doc.modelo_equipo = :modelo', { modelo })
            .orWhere('doc.categoria = :normativa', { normativa: CategoriaDocumento.NORMATIVA })
            .getMany();
    }
}
