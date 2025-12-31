const fetch = require('node-fetch');

module.exports = async (req, res) => {
    const API_URL = 'https://canlipiyasalar.haremaltin.com/tmp/doviz.json?dil_kodu=tr';

    try {
        const response = await fetch(API_URL, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept': 'application/json',
                'Accept-Language': 'tr-TR,tr;q=0.9',
                'Referer': 'https://canlipiyasalar.haremaltin.com/'
            }
        });

        if (!response.ok) {
            return res.status(response.status).json({
                error: 'API error',
                status: response.status
            });
        }

        const data = await response.json();

        // CORS headers
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Methods', 'GET');
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Cache-Control', 's-maxage=5, stale-while-revalidate');

        return res.status(200).json(data);
    } catch (error) {
        console.error('Proxy error:', error);
        return res.status(500).json({
            error: 'Proxy error',
            message: error.message
        });
    }
};
