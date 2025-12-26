import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTableModule } from '@angular/material/table';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { FormsModule } from '@angular/forms';
import { CmsService, CmsPage, Theme } from '@app/domains/configuration/data-access/cms.service';

@Component({
    selector: 'app-cms-manager',
    standalone: true,
    imports: [
        CommonModule,
        MatCardModule,
        MatButtonModule,
        MatIconModule,
        MatTabsModule,
        MatTableModule,
        MatInputModule,
        MatSelectModule,
        FormsModule
    ],
    templateUrl: './cms-manager.component.html',
    styleUrls: ['./cms-manager.component.css']
})
export class CmsManagerComponent implements OnInit {
    pages: CmsPage[] = [];
    displayedColumns: string[] = ['title', 'status', 'updatedAt', 'actions'];

    themes: Theme[] = [];
    activeThemeId = 'modern-corp'; // Mock default

    // Editor State
    editingPage: boolean = false;
    currentPage: Partial<CmsPage> = {};

    constructor(private cmsService: CmsService) { }

    ngOnInit() {
        this.loadPages();
        this.loadThemes();
    }

    loadPages() {
        this.cmsService.getPages().subscribe((data: CmsPage[]) => this.pages = data);
    }

    loadThemes() {
        this.cmsService.getThemes().subscribe((data: Theme[]) => this.themes = data);
    }

    // Editor Logic
    editPage(page: CmsPage | null) {
        this.editingPage = true;
        this.currentPage = page ? { ...page } : { status: 'draft', language: 'es' };

        // Timeout to let the editor render before setting content
        setTimeout(() => {
            const editor = document.querySelector('.visual-editor');
            if (editor && this.currentPage.content) {
                editor.innerHTML = this.currentPage.content;
            } else if (editor) {
                editor.innerHTML = '<p>Empiece a escribir aquí...</p>';
            }
        }, 100);
    }

    cancelEdit() {
        this.editingPage = false;
        this.currentPage = {};
    }

    savePage() {
        // Grab content from div
        const editor = document.querySelector('.visual-editor');
        if (editor) {
            this.currentPage.content = editor.innerHTML;
        }

        this.cmsService.savePage(this.currentPage).subscribe(() => {
            this.editingPage = false;
            this.loadPages();
        });
    }

    deletePage(id: string) {
        if (confirm('¿Seguro que desea eliminar esta página?')) {
            this.cmsService.deletePage(id).subscribe(() => this.loadPages());
        }
    }

    execCmd(command: string) {
        document.execCommand(command, false, '');
    }

    updateContent(event: any) {
        // Can auto-save draft here
    }

    selectTheme(id: string) {
        this.activeThemeId = id;
        // Ideally save to config here
    }
}
