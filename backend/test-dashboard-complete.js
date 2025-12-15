/**
 * Test Completo de Dashboard Stats
 * 1. Login para obtener token
 * 2. Consultar stats del dashboard
 */

const http = require('http');

const BASE_URL = 'http://localhost:3000';

async function makeRequest(path, method = 'GET', data = null, token = null) {
    return new Promise((resolve, reject) => {
        const url = new URL(path, BASE_URL);
        const headers = {
            'Content-Type': 'application/json'
        };

        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const options = {
            hostname: url.hostname,
            port: url.port,
            path: url.pathname + url.search,
            method: method,
            headers: headers
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => {
                try {
                    const response = JSON.parse(body);
                    resolve({ status: res.statusCode, data: response });
                } catch (e) {
                    resolve({ status: res.statusCode, data: body });
                }
            });
        });

        req.on('error', reject);

        if (data) {
            req.write(JSON.stringify(data));
        }

        req.end();
    });
}

async function runTests() {
    console.log('🧪 TEST COMPLETO DE DASHBOARD FINANCIERO\n');
    console.log('='.repeat(60));

    try {
        // Paso 1: Login
        console.log('\n[PASO 1] Autenticación...');
        const loginResponse = await makeRequest('/auth/login', 'POST', {
            nombre_usuario: 'admin',
            password: 'admin123'
        });

        if (loginResponse.status !== 200 && loginResponse.status !== 201) {
            console.log('❌ Error en login:', loginResponse.data);
            console.log('\n⚠️ NOTA: Asegúrate de que existe un usuario admin/admin123');
            console.log('   O modifica las credenciales en el script');
            return;
        }

        const token = loginResponse.data.access_token;
        console.log('✅ Login exitoso');
        console.log(`   Token: ${token.substring(0, 20)}...`);

        // Paso 2: Obtener Stats
        console.log('\n[PASO 2] Consultando estadísticas del dashboard...');
        const statsResponse = await makeRequest('/cotizaciones/stats/dashboard', 'GET', null, token);

        if (statsResponse.status === 200) {
            console.log('✅ Endpoint responde correctamente\n');

            const stats = statsResponse.data;

            // Mostrar resultados
            console.log('📊 ESTADÍSTICAS DEL DASHBOARD');
            console.log('─'.repeat(60));

            if (stats.financials) {
                console.log('\n💰 MÉTRICAS FINANCIERAS:');
                console.log(`   Pipeline (Total en Juego): $${(stats.financials.pipelineValue || 0).toLocaleString('es-CL')}`);
                console.log(`   Ventas Cerradas:           $${(stats.financials.wonValue || 0).toLocaleString('es-CL')}`);
                console.log(`   Tasa de Cierre (Win Rate): ${stats.financials.winRate || 0}%`);
            }

            if (stats.statusDistribution) {
                console.log('\n📈 DISTRIBUCIÓN POR ESTADO:');
                const statusLabels = {
                    'borrador': 'Borrador',
                    'enviada': 'Enviada',
                    'aceptada': 'Aceptada ✓',
                    'rechazada': 'Rechazada',
                    'perdida': 'Perdida'
                };

                Object.entries(stats.statusDistribution).forEach(([estado, count]) => {
                    const label = statusLabels[estado] || estado;
                    console.log(`   ${label.padEnd(20)}: ${count}`);
                });
            }

            console.log(`\n📝 Total de Cotizaciones: ${stats.totalQuotations || 0}`);

            // Validaciones
            console.log('\n🔍 VALIDACIONES:');
            const validations = [
                {
                    name: 'Estructura de datos completa',
                    pass: stats.financials && stats.statusDistribution && typeof stats.totalQuotations === 'number',
                    critical: true
                },
                {
                    name: 'Pipeline >= Ventas Cerradas',
                    pass: stats.financials && stats.financials.pipelineValue >= stats.financials.wonValue,
                    critical: false
                },
                {
                    name: 'Win Rate en rango válido (0-100%)',
                    pass: stats.financials && stats.financials.winRate >= 0 && stats.financials.winRate <= 100,
                    critical: true
                },
                {
                    name: 'Valores numéricos válidos',
                    pass: stats.financials &&
                        !isNaN(stats.financials.pipelineValue) &&
                        !isNaN(stats.financials.wonValue) &&
                        !isNaN(stats.financials.winRate),
                    critical: true
                }
            ];

            let allCriticalPassed = true;
            validations.forEach(v => {
                const icon = v.pass ? '✅' : (v.critical ? '❌' : '⚠️');
                console.log(`   ${icon} ${v.name}`);
                if (!v.pass && v.critical) allCriticalPassed = false;
            });

            // Resultado final
            console.log('\n' + '='.repeat(60));
            if (allCriticalPassed) {
                console.log('✨ TODOS LOS TESTS CRÍTICOS PASARON');
                console.log('\n🎉 El dashboard financiero está funcionando correctamente');
                console.log('   Puedes verlo en: http://localhost:4200/admin/home');
            } else {
                console.log('⚠️ ALGUNOS TESTS CRÍTICOS FALLARON');
                console.log('   Revisa los errores arriba');
            }

        } else if (statsResponse.status === 404) {
            console.log('❌ Endpoint no encontrado (404)');
            console.log('   Ruta esperada: GET /cotizaciones/stats/dashboard');
            console.log('   Verifica que el controlador esté correctamente configurado');
        } else {
            console.log(`❌ Error ${statsResponse.status}`);
            console.log('Respuesta:', JSON.stringify(statsResponse.data, null, 2));
        }

    } catch (error) {
        console.log('\n❌ ERROR EN TEST:', error.message);
        if (error.code === 'ECONNREFUSED') {
            console.log('\n⚠️ No se pudo conectar al backend');
            console.log('   Verifica que esté corriendo en http://localhost:3000');
            console.log('   Ejecuta: npm start (en la carpeta backend)');
        }
    }

    console.log('\n' + '='.repeat(60));
    console.log('FIN DE TESTS');
    console.log('='.repeat(60) + '\n');
}

runTests();
