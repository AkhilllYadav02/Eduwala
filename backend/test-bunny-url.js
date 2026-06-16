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

console.log('CDN Hostname:', cdnHostname);
const signedUrl = generateSignedUrl(filePath);
console.log('Signed URL:', signedUrl);

// Test if the URL is accessible (HEAD request)
const url = new URL(signedUrl);
const req = https.request({
    hostname: url.hostname,
    path: url.pathname + url.search,
    method: 'HEAD'
}, (res) => {
    console.log('\nHTTP Status:', res.statusCode);
    console.log('Content-Type:', res.headers['content-type']);
    console.log('Content-Length:', res.headers['content-length']);
    if (res.statusCode === 200) {
        console.log('\n✅ Video is accessible and playable!');
    } else if (res.statusCode === 403) {
        console.log('\n❌ 403 Forbidden - Token auth may be misconfigured or file does not exist');
    } else if (res.statusCode === 404) {
        console.log('\n❌ 404 Not Found - File does not exist in Bunny CDN');
    } else {
        console.log('\n⚠️ Unexpected status:', res.statusCode);
    }
});
req.on('error', e => console.error('Error:', e.message));
req.end();
