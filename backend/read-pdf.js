const fs = require('fs');
const pdf = require('pdf-parse');
const buffer = fs.readFileSync('d:/Project/EduWala/Message_Central_Verify_Now_API_Doc.pdf');
pdf(buffer).then(data => {
    fs.writeFileSync('d:/Project/EduWala/backend/pdf-content.txt', data.text);
});
