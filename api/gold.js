const fetch = require('node-fetch');

const API_URL = 'https://canlipiyasalar.haremaltin.com/tmp/doviz.json?dil_kodu=tr';
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000; // 1 saniye

async function fetchWithRetry(url, options, retries = MAX_RETRIES) {
    for (let i = 0; i < retries; i++) {
        try {
            const response = await fetch(url, {
                ...options,
                timeout: 10000 // 10 saniye timeout
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const text = await response.text();

            // Boş yanıt kontrolü
            if (!text || text.trim().length === 0) {
                throw new Error('Empty response');
            }

            // JSON parse kontrolü
            const data = JSON.parse(text);
            return data;

        } catch (error) {
            console.log(`Attempt ${i + 1} failed: ${error.message}`);

            if (i < retries - 1) {
                await new Promise(r => setTimeout(r, RETRY_DELAY * (i + 1)));
            } else {
                throw error;
            }
        }
    }
}

module.exports = async (req, res) => {
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 's-maxage=10, stale-while-revalidate=30');

    // OPTIONS request için
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    try {
        const data = await fetchWithRetry(API_URL, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept': 'application/json, text/plain, */*',
                'Accept-Language': 'tr-TR,tr;q=0.9,en;q=0.8',
                'Accept-Encoding': 'gzip, deflate, br',
                'Referer': 'https://canlipiyasalar.haremaltin.com/',
                'Origin': 'https://canlipiyasalar.haremaltin.com'
            }
        });

        return res.status(200).json(data);

    } catch (error) {
        console.error('All retries failed:', error.message);

        return res.status(503).json({
            error: 'API temporarily unavailable',
            message: error.message,
            retry_after: 30
        });
    }
};
