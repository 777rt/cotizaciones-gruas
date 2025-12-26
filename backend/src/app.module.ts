import { Module } from '@nestjs/common';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { DatabaseModule } from './config/database.config';
import { ClientsModule } from './modules/clients/clients.module';
import { EquiposModule } from './modules/equipos/equipos.module';
import { IndicadoresModule } from './modules/indicadores/indicadores.module';
import { ActivityLogsModule } from './modules/activity-logs/activity-logs.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { CotizacionesModule } from './cotizaciones/cotizaciones.module';
import { GeocodingModule } from './modules/geocoding/geocoding.module';
import { ScheduleModule } from '@nestjs/schedule';
import { FacturacionModule } from './modules/facturacion/facturacion.module';
import { ContratosModule } from './modules/contratos/contratos.module';
import { OperacionesModule } from './modules/operaciones/operaciones.module';
import { SystemConfigModule } from './modules/system-config/system-config.module';
import { PerformanceModule } from './modules/performance/performance.module';
import { MaintenanceModule } from './modules/maintenance/maintenance.module';
import { CmsModule } from './modules/cms/cms.module';
import { DamModule } from './modules/dam/dam.module';
import { PricingModule } from './modules/pricing/pricing.module';
import { B2bModule } from './modules/b2b/b2b.module';
import { IntegrationsModule } from './modules/integrations/integrations.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { GovernanceModule } from './modules/governance/governance.module';
import { ChatbotModule } from './chatbot/chatbot.module';
import { ActividadesCrmModule } from './actividades-crm/actividades-crm.module';
import { InventarioModule } from './modules/inventario/inventario.module';
import { LogisticsModule } from './modules/logistics/logistics.module';
import { CuentasModule } from './modules/cuentas/cuentas.module';
import { ContactsModule } from './modules/contacts/contacts.module';
import { ComisionesModule } from './modules/comisiones/comisiones.module';
import { BibliotecaModule } from './modules/biblioteca/biblioteca.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';

// 🔒 SEGURIDAD AVANZADA: Módulo de seguridad global
import { SecurityModule } from './shared/common/security.module';
import { BotProtectionGuard } from './shared/common/guards/bot-protection.guard';
import { SideChannelProtectionInterceptor } from './shared/common/interceptors/side-channel-protection.interceptor';

@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true }),

        // 🔒 SEGURIDAD: Rate Limiting Global
        ThrottlerModule.forRoot([{
            ttl: 60000, // 60 segundos
            limit: 100, // 100 requests por ventana de 60s
        }]),

        // 🔒 SEGURIDAD AVANZADA: Módulo de seguridad (Fases 1-3 + Global)
        SecurityModule,

        DatabaseModule,
        AuthModule,
        UsersModule,
        ClientsModule,
        EquiposModule,
        IndicadoresModule,
        ActivityLogsModule,
        NotificationsModule,
        CotizacionesModule,
        FacturacionModule,
        ContratosModule,
        OperacionesModule,
        GeocodingModule,
        ScheduleModule.forRoot(),
        SystemConfigModule,
        PerformanceModule,
        MaintenanceModule,
        CmsModule,
        DamModule,
        PricingModule,
        B2bModule,
        IntegrationsModule,
        AnalyticsModule,
        GovernanceModule,
        ChatbotModule,
        ActividadesCrmModule,
        InventarioModule,
        LogisticsModule,
        CuentasModule,
        ContactsModule,
        ComisionesModule,
        BibliotecaModule,
        DashboardModule
    ],
    controllers: [],
    providers: [
        // 🔒 SEGURIDAD: Throttler Guard (Rate Limiting)
        {
            provide: APP_GUARD,
            useClass: ThrottlerGuard,
        },
        // 🔒 SEGURIDAD AVANZADA: Bot Protection Guard
        {
            provide: APP_GUARD,
            useClass: BotProtectionGuard,
        },
        // 🔒 SEGURIDAD AVANZADA: Side-Channel Protection Interceptor
        {
            provide: APP_INTERCEPTOR,
            useClass: SideChannelProtectionInterceptor,
        },
    ],
})
export class AppModule { }
