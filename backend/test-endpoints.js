
const axios = require('axios');
const fs = require('fs');

const BASE_URL = 'http://localhost:3000/api/v1';
const RESULTS_FILE = 'test-results.txt';

async function log(message) {
    console.log(message);
    fs.appendFileSync(RESULTS_FILE, message + '\n');
}

async function testEndpoints() {
    fs.writeFileSync(RESULTS_FILE, '🚀 Iniciando Test de Endpoints...\n');

    let token = '';

    // 1. Login
    try {
        log('1️⃣  Probando Login (superadmin@gye.cl)...');
        const loginRes = await axios.post(`${BASE_URL}/auth/login`, {
            email: 'superadmin@gye.cl',
            password: 'SuperAdmin#123'
        });
        token = loginRes.data.accessToken;
        const userRole = loginRes.data.user ? loginRes.data.user.rol : 'Unknown';
        log(`✅ Login Exitoso. Token obtenido. Rol: ${userRole}\n`);
    } catch (error) {
        log(`❌ Login Falló: ${error.message}`);
        if (error.response) log(JSON.stringify(error.response.data));
        return;
    }

    const headers = { Authorization: `Bearer ${token}` };

    // 2. Executive KPIs
    try {
        log('2️⃣  Probando Executive KPIs (/dashboard/executive-kpis)...');
        const kpiRes = await axios.get(`${BASE_URL}/dashboard/executive-kpis`, { headers });
        log(`✅ KPIs obtenidos: ${JSON.stringify(kpiRes.data)}\n`);
    } catch (error) {
        log(`❌ Executive KPIs Falló: ${error.message}`);
        if (error.response) log(JSON.stringify(error.response.data));
    }

    // 3. Activity Logs
    try {
        log('3️⃣  Probando Activity Logs (/activity-logs/recent)...');
        const logsRes = await axios.get(`${BASE_URL}/activity-logs/recent?limit=5`, { headers });
        log(`✅ Logs obtenidos: ${Array.isArray(logsRes.data) ? logsRes.data.length : JSON.stringify(logsRes.data)}\n`);
    } catch (error) {
        log(`❌ Activity Logs Falló: ${error.message}`);
        if (error.response) log(JSON.stringify(error.response.data));
    }

    // 4. Users List
    try {
        log('4️⃣  Probando Listado Usuarios (/users)...');
        const usersRes = await axios.get(`${BASE_URL}/users`, { headers });
        const usersData = usersRes.data.data || usersRes.data;
        log(`✅ Usuarios obtenidos: ${Array.isArray(usersData) ? usersData.length : 'Not an array'}\n`);
    } catch (error) {
        log(`❌ Listado Usuarios Falló: ${error.message}`);
        if (error.response) log(JSON.stringify(error.response.data));
    }

    // 5. Clients List
    try {
        log('5️⃣  Probando Listado Clientes (/clients)...');
        const clientsRes = await axios.get(`${BASE_URL}/clients`, { headers });
        const items = clientsRes.data.data || clientsRes.data.items || (Array.isArray(clientsRes.data) ? clientsRes.data : null);
        const count = Array.isArray(items) ? items.length : 'Unknown (Structure: ' + Object.keys(clientsRes.data).join(',') + ')';
        log(`✅ Clientes obtenidos: ${count}\n`);
    } catch (error) {
        log(`❌ Listado Clientes Falló: ${error.message}`);
        if (error.response) log(JSON.stringify(error.response.data));
    }
}

testEndpoints();
