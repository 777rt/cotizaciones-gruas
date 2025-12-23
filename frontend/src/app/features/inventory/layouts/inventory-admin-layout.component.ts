
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
    selector: 'app-inventory-admin-layout',
    standalone: true,
    imports: [CommonModule, RouterOutlet, RouterModule],
    template: `
    <div class="flex h-screen bg-slate-50 dark:bg-slate-900 font-sans">
      <!-- Admin Sidebar -->
      <aside class="w-64 bg-slate-900 text-white flex flex-col shadow-2xl z-20">
         <div class="p-6 border-b border-slate-800 flex items-center justify-center">
            <h2 class="text-2xl font-bold tracking-tight bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
               SAP<span class="text-white">Admin</span>
            </h2>
         </div>

         <nav class="flex-1 px-4 py-6 space-y-1">
            <div class="px-2 mb-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
               Gestión de Inventarios
            </div>
            
            <a routerLink="/admin/inventory/dashboard" routerLinkActive="bg-blue-600 text-white shadow-lg shadow-blue-900/50" class="flex items-center gap-3 px-4 py-3 text-slate-300 rounded-xl hover:bg-slate-800 hover:text-white transition-all duration-200 group">
               <span class="material-icons-outlined text-xl group-hover:scale-110 transition-transform">dashboard</span>
               <span class="font-medium">Panel Principal</span>
            </a>

            <a routerLink="/admin/inventory/stock" routerLinkActive="bg-blue-600 text-white shadow-lg shadow-blue-900/50" class="flex items-center gap-3 px-4 py-3 text-slate-300 rounded-xl hover:bg-slate-800 hover:text-white transition-all duration-200 group">
               <span class="material-icons-outlined text-xl group-hover:scale-110 transition-transform">inventory_2</span>
               <span class="font-medium">Maestro de Stock</span>
            </a>

            <a routerLink="/admin/inventory/movements" routerLinkActive="bg-blue-600 text-white shadow-lg shadow-blue-900/50" class="flex items-center gap-3 px-4 py-3 text-slate-300 rounded-xl hover:bg-slate-800 hover:text-white transition-all duration-200 group">
               <span class="material-icons-outlined text-xl group-hover:scale-110 transition-transform">swap_vert</span>
               <span class="font-medium">Movimientos (MKPF)</span>
            </a>

            <div class="mt-8 px-2 mb-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
               Configuración Técnica
            </div>

            <a routerLink="/admin/inventory/locations" routerLinkActive="bg-blue-600 text-white shadow-lg shadow-blue-900/50" class="flex items-center gap-3 px-4 py-3 text-slate-300 rounded-xl hover:bg-slate-800 hover:text-white transition-all duration-200 group">
               <span class="material-icons-outlined text-xl group-hover:scale-110 transition-transform">domain</span>
               <span class="font-medium">Centros y Almacenes</span>
            </a>

             <a routerLink="/home" class="mt-auto flex items-center gap-3 px-4 py-3 text-red-400 rounded-xl hover:bg-slate-800 hover:text-red-300 transition-all duration-200 group border border-slate-800/50 hover:border-red-900/50">
               <span class="material-icons-outlined text-xl">exit_to_app</span>
               <span class="font-medium">Salir al Portal</span>
            </a>
         </nav>

         <div class="p-4 border-t border-slate-800">
            <div class="flex items-center gap-3">
               <div class="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold shadow-lg">AD</div>
               <div>
                  <p class="text-sm font-medium text-white">Administrador</p>
                  <p class="text-xs text-slate-400">Logística & Operaciones</p>
               </div>
            </div>
         </div>
      </aside>

      <!-- Main Content Area -->
      <main class="flex-1 overflow-y-auto bg-slate-50/50 dark:bg-slate-900/50 relative">
          <!-- Background Pattern -->
         <div class="absolute inset-0 z-0 opacity-[0.03] pointer-events-none" style="background-image: url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9IiMwMDAiLz48L3N2Zz4=');"></div>
         
         <div class="relative z-10 w-full min-h-full p-8 pb-32"> <!-- Added padding-bottom to prevent cutoff -->
            <router-outlet></router-outlet>
         </div>
      </main>
    </div>
  `,
    styles: [`
    :host {
      display: block;
    }
  `]
})
export class InventoryAdminLayoutComponent { }
