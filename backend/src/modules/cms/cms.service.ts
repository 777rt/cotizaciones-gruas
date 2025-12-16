import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CmsPage } from './entities/cms-page.entity';

@Injectable()
export class CmsService {
    constructor(
        @InjectRepository(CmsPage)
        private pageRepo: Repository<CmsPage>,
    ) { }

    findAll() {
        return this.pageRepo.find({ order: { updatedAt: 'DESC' } });
    }

    findOne(id: string) {
        return this.pageRepo.findOneBy({ id });
    }

    create(pageData: Partial<CmsPage>) {
        const page = this.pageRepo.create(pageData);
        return this.pageRepo.save(page);
    }

    async update(id: string, pageData: Partial<CmsPage>) {
        await this.pageRepo.update(id, pageData);
        return this.findOne(id);
    }

    delete(id: string) {
        return this.pageRepo.delete(id);
    }

    getThemes() {
        // Mocked themes
        return [
            { id: 'modern-corp', name: 'Modern Corporate', type: 'business', responsive: true, preview: '#1e40af' },
            { id: 'ecommerce-pro', name: 'E-Commerce Pro', type: 'store', responsive: true, preview: '#059669' },
            { id: 'news-portal', name: 'News Portal', type: 'news', responsive: true, preview: '#dc2626' },
            { id: 'minimal-portfolio', name: 'Minimal Portfolio', type: 'business', responsive: true, preview: '#4b5563' },
        ];
    }
}
