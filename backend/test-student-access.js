const http = require('http');

const loginData = JSON.stringify({ email: 'student@eduwala.com', password: 'Student@1234' });

const loginReq = http.request({
    hostname: 'localhost', port: 3001,
    path: '/auth/login', method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Content-Length': loginData.length }
}, (res) => {
    let d = '';
    res.on('data', c => d += c);
    res.on('end', () => {
        const parsed = JSON.parse(d);
        const token = parsed.access_token;
        console.log('Login result:', parsed.message || 'OK');
        console.log('Got token:', token ? 'YES' : 'NO');
        if (!token) { console.log('Full response:', d); return; }

        const courseReq = http.request({
            hostname: 'localhost', port: 3001,
            path: '/course/2e3d4086-8b49-4ac6-8c55-2e9802e6eda9',
            method: 'GET',
            headers: { Authorization: 'Bearer ' + token }
        }, (res2) => {
            let d2 = '';
            res2.on('data', c => d2 += c);
            res2.on('end', () => {
                const course = JSON.parse(d2);
                if (!course || !course.modules) { console.log('No course or modules:', d2); return; }
                console.log('Course:', course.title);
                course.modules.forEach(m => {
                    console.log('  Module:', m.title);
                    m.videos.forEach(v => console.log('  Video url:', JSON.stringify(v.url)));
                });
            });
        });
        courseReq.end();
    });
});
loginReq.write(loginData);
loginReq.end();
