const axios = require('axios');
const fs = require('fs');
const path = require('path');

// Cargar .env manualmente para estar seguros
const envPath = path.join(__dirname, '.env');
console.log('Leyendo .env desde:', envPath);

let apiKey = '';
try {
    const envContent = fs.readFileSync(envPath, 'utf8');
    const lines = envContent.split('\n');
    for (const line of lines) {
        if (line.trim().startsWith('GROQ_API_KEY=')) {
            apiKey = line.split('=')[1].trim();
            break;
        }
    }
} catch (e) {
    console.error('❌ Error leyendo archivo .env:', e.message);
    process.exit(1);
}

if (!apiKey) {
    console.error('❌ No encontré GROQ_API_KEY en el archivo .env');
    process.exit(1);
}

console.log('✅ API Key encontrada:', apiKey.substring(0, 10) + '...');

async function testGroq() {
    console.log('📡 Conectando a Groq...');
    try {
        const response = await axios.post(
            'https://api.groq.com/openai/v1/chat/completions',
            {
                model: 'llama3-70b-8192',
                messages: [{ role: 'user', content: 'Di "Hola Mundo"' }],
                max_tokens: 10
            },
            {
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'Content-Type': 'application/json'
                }
            }
        );
        console.log('🎉 ¡ÉXITO! Respuesta de Groq:', response.data.choices[0].message.content);
    } catch (error) {
        console.error('❌ Error de conexión:', error.message);
        if (error.response) {
            console.error('Detalles del error:', JSON.stringify(error.response.data, null, 2));
        }
    }
}

testGroq();
