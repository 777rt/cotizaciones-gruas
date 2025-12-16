import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Asset } from './entities/asset.entity';

@Injectable()
export class DamService {
    constructor(
        @InjectRepository(Asset)
        private assetRepo: Repository<Asset>,
    ) { }

    findAll(folder?: string) {
        const query = this.assetRepo.createQueryBuilder('asset');
        if (folder && folder !== 'all') {
            query.where('asset.folder = :folder', { folder });
        }
        return query.orderBy('asset.createdAt', 'DESC').getMany();
    }

    upload(assetData: Partial<Asset>) {
        // In a real app, this would handle the file stream to S3/Local
        // Here we just persist metadata for the demo
        if (!assetData.url) {
            assetData.url = `https://via.placeholder.com/300?text=${assetData.filename}`;
        }
        assetData.size = Math.floor(Math.random() * 5000000) + 100000; // Random size

        const asset = this.assetRepo.create(assetData);
        return this.assetRepo.save(asset);
    }

    delete(id: string) {
        return this.assetRepo.delete(id);
    }

    async optimize(id: string) {
        const asset = await this.assetRepo.findOneBy({ id });
        if (!asset) throw new Error("Asset not found");

        // Simulate optimization
        const originalSize = asset.size;
        asset.size = Math.floor(asset.size * 0.7); // 30% reduction
        await this.assetRepo.save(asset);

        return {
            success: true,
            originalSize,
            newSize: asset.size,
            savings: `${((originalSize - asset.size) / originalSize * 100).toFixed(1)}%`
        };
    }
}
