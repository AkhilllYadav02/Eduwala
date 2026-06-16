require('dotenv').config();
const https = require('https');
const crypto = require('crypto');

const cdnHostname = process.env.BUNNY_CDN_HOSTNAME;
const tokenKey = process.env.BUNNY_TOKEN_KEY;
const filePath = '/courses/1781017546742-1.mp4';

function generateSignedUrl(filePath, expiresInSeconds = 900) {
    const expires = Math.floor(Date.now() / 1000) + expiresInSeconds;
    const hashString = `${tokenKey}${filePath}${expires}`;
    const token = crypto
        .createHash('sha256')
        .update(hashString)
        .digest('base64')
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=/g, '');
    return `https://${cdnHostname}${filePath}?token=${token}&expires=${expires}`;
}

const signedUrl = generateSignedUrl(filePath);
const url = new URL(signedUrl);

// Test with Range header (like browsers do for video seeking)
const req = https.request({
    hostname: url.hostname,
    path: url.pathname + url.search,
    method: 'GET',
    headers: {
        'Origin': 'https://eduwala.in',
        'Range': 'bytes=0-1'
    }
}, (res) => {
    console.log('HTTP Status:', res.statusCode);
    console.log('CORS Headers:');
    console.log('  Access-Control-Allow-Origin:', res.headers['access-control-allow-origin'] || 'NOT SET ❌');
    console.log('  Access-Control-Allow-Methods:', res.headers['access-control-allow-methods'] || 'NOT SET');
    console.log('Content-Range:', res.headers['content-range'] || 'NOT SET');
    
    if (!res.headers['access-control-allow-origin']) {
        console.log('\n⚠️ CORS headers missing - browser video element may be blocked');
        console.log('   However, <video> elements are exempt from CORS restrictions by default');
        console.log('   They only need CORS if crossOrigin attribute is set');
    } else {
        console.log('\n✅ CORS headers present');
    }
});
req.on('error', e => console.error('Error:', e.message));
req.end();
