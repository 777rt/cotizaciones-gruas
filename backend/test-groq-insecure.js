const axios = require('axios');
const fs = require('fs');
const path = require('path');
const https = require('https'); // Importar https

const envPath = path.join(__dirname, '.env');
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
    process.exit(1);
}

const httpsAgent = new https.Agent({ rejectUnauthorized: false }); // El truco mágico

async function testGroq() {
    console.log('📡 Test Inseguro a Groq...');
    try {
        const response = await axios.post(
            'https://api.groq.com/openai/v1/chat/completions',
            {
                model: 'llama3-70b-8192',
                messages: [{ role: 'user', content: 'Di "Funciono"' }],
                max_tokens: 10
            },
            {
                headers: { 'Authorization': `Bearer ${apiKey}` },
                httpsAgent: httpsAgent
            }
        );
        console.log('🎉 RESULTADO:', response.data.choices[0].message.content);
    } catch (error) {
        console.error('❌ FALLO:', error.message);
    }
}

testGroq();
