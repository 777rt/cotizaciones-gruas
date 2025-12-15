/**
 * Test de Dashboard Stats - HTTP Request
 * Este test verifica que el endpoint de estadísticas del dashboard funcione correctamente
 */

const http = require('http');

const BASE_URL = 'http://localhost:3000';
const AUTH_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwibm9tYnJlX3VzdWFyaW8iOiJhZG1pbiIsInJvbCI6ImFkbWluaXN0cmFkb3IiLCJpYXQiOjE3MzQyNjQwMDAsImV4cCI6MTczNDM1MDQwMH0.dummytoken'; // Reemplazar con token válido

async function makeRequest(path, method = 'GET', data = null) {
    return new Promise((resolve, reject) => {
        const url = new URL(path, BASE_URL);
        const options = {
            hostname: url.hostname,
            port: url.port,
            path: url.pathname + url.search,
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${AUTH_TOKEN}`
            }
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
    console.log('🧪 INICIANDO TESTS DE DASHBOARD FINANCIERO\n');

    try {
        // Test 1: Verificar endpoint de stats
        console.log('[TEST 1] GET /cotizaciones/stats/dashboard');
        const statsResponse = await makeRequest('/cotizaciones/stats/dashboard');

        if (statsResponse.status === 200) {
            console.log('✅ Endpoint responde correctamente');
            console.log('\n📊 ESTADÍSTICAS OBTENIDAS:');
            console.log('─'.repeat(50));

            const stats = statsResponse.data;

            // Verificar estructura
            if (stats.financials && stats.statusDistribution && typeof stats.totalQuotations === 'number') {
                console.log('✅ Estructura de datos correcta\n');

                console.log('💰 FINANCIALS:');
                console.log(`   Pipeline Value: $${stats.financials.pipelineValue?.toLocaleString() || 0}`);
                console.log(`   Won Value: $${stats.financials.wonValue?.toLocaleString() || 0}`);
                console.log(`   Win Rate: ${stats.financials.winRate || 0}%\n`);

                console.log('📈 DISTRIBUCIÓN POR ESTADO:');
                Object.entries(stats.statusDistribution).forEach(([estado, count]) => {
                    console.log(`   ${estado}: ${count}`);
                });

                console.log(`\n📝 Total Cotizaciones: ${stats.totalQuotations}`);

                // Validaciones
                const tests = [
                    {
                        name: 'Pipeline >= Won Value',
                        pass: stats.financials.pipelineValue >= stats.financials.wonValue
                    },
                    {
                        name: 'Win Rate entre 0-100%',
                        pass: stats.financials.winRate >= 0 && stats.financials.winRate <= 100
                    },
                    {
                        name: 'Total cotizaciones > 0',
                        pass: stats.totalQuotations > 0
                    }
                ];

                console.log('\n🔍 VALIDACIONES:');
                tests.forEach(test => {
                    console.log(`   ${test.pass ? '✅' : '❌'} ${test.name}`);
                });

                const allPassed = tests.every(t => t.pass);
                if (allPassed) {
                    console.log('\n✨ TODOS LOS TESTS PASARON EXITOSAMENTE');
                } else {
                    console.log('\n⚠️ ALGUNOS TESTS FALLARON');
                }

            } else {
                console.log('❌ Estructura de datos incorrecta');
                console.log('Recibido:', JSON.stringify(stats, null, 2));
            }

        } else if (statsResponse.status === 401) {
            console.log('❌ Error de autenticación');
            console.log('⚠️ Por favor, actualiza el AUTH_TOKEN en el script con un token válido');
            console.log('   Puedes obtenerlo haciendo login en el frontend y copiando el token del localStorage');
        } else {
            console.log(`❌ Error ${statsResponse.status}`);
            console.log('Respuesta:', statsResponse.data);
        }

    } catch (error) {
        console.log('❌ ERROR EN TEST:', error.message);
        if (error.code === 'ECONNREFUSED') {
            console.log('⚠️ No se pudo conectar al backend. Asegúrate de que esté corriendo en http://localhost:3000');
        }
    }

    console.log('\n' + '='.repeat(50));
    console.log('FIN DE TESTS');
}

runTests();
