
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-inventory-dashboard',
    standalone: true,
    imports: [CommonModule],
    template: `
    <header class="mb-10">
      <h1 class="text-4xl font-extrabold text-slate-800 dark:text-white tracking-tight mb-2">Panel de Control de Inventario</h1>
      <p class="text-slate-500 dark:text-slate-400 text-lg">Visión global de activos, alertas de disponibilidad y métricas operativas SAP S/4HANA Ready.</p>
    </header>

    <!-- KPI Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <!-- KPI Card 1 -->
        <div class="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-lg transition-all duration-300 relative overflow-hidden group">
            <div class="absolute right-0 top-0 p-4 opacity-10 group-hover:scale-125 transition-transform duration-500">
                <span class="material-icons text-8xl text-indigo-500">inventory_2</span>
            </div>
            <div class="relative z-10">
                <p class="text-sm font-semibold text-indigo-500 uppercase tracking-wider mb-1">Total Activos</p>
                <h3 class="text-3xl font-bold text-slate-800 dark:text-white">142</h3>
                <div class="mt-2 flex items-center text-xs font-medium text-emerald-500">
                    <span class="material-icons text-sm mr-1">trending_up</span>
                    <span>+3 nuevos este mes</span>
                </div>
            </div>
        </div>

        <!-- KPI Card 2 -->
        <div class="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-lg transition-all duration-300 relative overflow-hidden group">
            <div class="absolute right-0 top-0 p-4 opacity-10 group-hover:scale-125 transition-transform duration-500">
                <span class="material-icons text-8xl text-emerald-500">check_circle</span>
            </div>
             <div class="relative z-10">
                <p class="text-sm font-semibold text-emerald-500 uppercase tracking-wider mb-1">Disponibles (ATP)</p>
                <h3 class="text-3xl font-bold text-slate-800 dark:text-white">85</h3>
                <div class="mt-2 flex items-center text-xs font-medium text-slate-400">
                    <span>60% de la flota</span>
                </div>
            </div>
        </div>

        <!-- KPI Card 3 -->
        <div class="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-lg transition-all duration-300 relative overflow-hidden group">
             <div class="absolute right-0 top-0 p-4 opacity-10 group-hover:scale-125 transition-transform duration-500">
                <span class="material-icons text-8xl text-amber-500">handshake</span>
            </div>
             <div class="relative z-10">
                <p class="text-sm font-semibold text-amber-500 uppercase tracking-wider mb-1">Reservas Blandas</p>
                <h3 class="text-3xl font-bold text-slate-800 dark:text-white">12</h3>
                <div class="mt-2 flex items-center text-xs font-medium text-amber-500">
                    <span class="material-icons text-sm mr-1">warning</span>
                    <span>4 expiran hoy</span>
                </div>
            </div>
        </div>

        <!-- KPI Card 4 -->
        <div class="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-lg transition-all duration-300 relative overflow-hidden group">
             <div class="absolute right-0 top-0 p-4 opacity-10 group-hover:scale-125 transition-transform duration-500">
                <span class="material-icons text-8xl text-rose-500">build</span>
            </div>
             <div class="relative z-10">
                <p class="text-sm font-semibold text-rose-500 uppercase tracking-wider mb-1">Mantenimiento</p>
                <h3 class="text-3xl font-bold text-slate-800 dark:text-white">8</h3>
                <div class="mt-2 flex items-center text-xs font-medium text-rose-500">
                    <span>2 fuera de servicio (DOWN)</span>
                </div>
            </div>
        </div>
    </div>

    <!-- Quick Actions & Status -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        <!-- Main Chart Area (Mockup) -->
        <div class="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-6">
            <h3 class="text-lg font-bold text-slate-800 dark:text-white mb-6">Disponibilidad Histórica (últimos 6 meses)</h3>
            <div class="h-64 flex items-end justify-between space-x-2 px-4 border-b border-l border-slate-200 dark:border-slate-600 pb-2">
                <!-- Mock Bars -->
                <div class="w-full bg-blue-100 hover:bg-blue-200 rounded-t-md transition-all relative group" style="height: 40%">
                    <div class="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity">40%</div>
                </div>
                 <div class="w-full bg-blue-100 hover:bg-blue-200 rounded-t-md transition-all relative group" style="height: 55%">
                    <div class="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity">55%</div>
                 </div>
                  <div class="w-full bg-blue-100 hover:bg-blue-200 rounded-t-md transition-all relative group" style="height: 45%">
                     <div class="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity">45%</div>
                  </div>
                   <div class="w-full bg-blue-200 hover:bg-blue-300 rounded-t-md transition-all relative group" style="height: 70%">
                      <div class="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity">70%</div>
                   </div>
                    <div class="w-full bg-indigo-500 hover:bg-indigo-600 rounded-t-md transition-all relative group shadow-lg shadow-indigo-500/30" style="height: 85%">
                       <div class="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity">85%</div>
                    </div>
                     <div class="w-full bg-blue-100 hover:bg-blue-200 rounded-t-md transition-all relative group" style="height: 60%">
                        <div class="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity">60%</div>
                     </div>
            </div>
            <div class="flex justify-between text-xs text-slate-400 mt-2 px-2">
                <span>Jul</span><span>Ago</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dic</span>
            </div>
        </div>

        <!-- Recent Activity / Alerts -->
        <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-6 flex flex-col">
            <h3 class="text-lg font-bold text-slate-800 dark:text-white mb-6">Alertas del Sistema (QS41)</h3>
            
            <div class="flex-1 space-y-4 overflow-y-auto max-h-[300px] pr-2 custom-scrollbar">
                
                <div class="flex items-start gap-4 p-3 rounded-lg bg-rose-50 border border-rose-100">
                    <div class="p-2 bg-rose-100 rounded-full text-rose-600">
                        <span class="material-icons text-sm">error</span>
                    </div>
                    <div>
                        <h4 class="text-sm font-bold text-slate-800">Falla Motor Elevación</h4>
                        <p class="text-xs text-slate-500 mt-1">Grúa GT-015 • Reportado por Operador</p>
                        <span class="inline-block mt-2 px-2 py-0.5 bg-rose-200 text-rose-800 text-[10px] font-bold rounded-full">DOWN</span>
                    </div>
                </div>

                <div class="flex items-start gap-4 p-3 rounded-lg bg-amber-50 border border-amber-100">
                     <div class="p-2 bg-amber-100 rounded-full text-amber-600">
                        <span class="material-icons text-sm">schedule</span>
                    </div>
                    <div>
                        <h4 class="text-sm font-bold text-slate-800">Reserva Blanda Expirada</h4>
                        <p class="text-xs text-slate-500 mt-1">Cotización #10024 • Cliente Alpha</p>
                         <span class="inline-block mt-2 px-2 py-0.5 bg-amber-200 text-amber-800 text-[10px] font-bold rounded-full">EXPIRADA</span>
                    </div>
                </div>

                  <div class="flex items-start gap-4 p-3 rounded-lg bg-blue-50 border border-blue-100">
                     <div class="p-2 bg-blue-100 rounded-full text-blue-600">
                        <span class="material-icons text-sm">local_shipping</span>
                    </div>
                    <div>
                        <h4 class="text-sm font-bold text-slate-800">Recepción (M-101)</h4>
                        <p class="text-xs text-slate-500 mt-1">Nuevo Tramo Mástil TR-500</p>
                         <span class="inline-block mt-2 px-2 py-0.5 bg-blue-200 text-blue-800 text-[10px] font-bold rounded-full">STOCK</span>
                    </div>
                </div>

            </div>
            
            <button class="mt-6 w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 text-sm font-medium rounded-lg transition-colors">
                Ver Log de Movimientos
            </button>
        </div>
    </div>
  `
})
export class InventoryDashboardComponent { }
