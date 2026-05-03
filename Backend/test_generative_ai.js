const { GoogleGenerativeAI } = require("@google/generative-ai");
const dotenv = require('dotenv');
dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function testModels() {
    const models = [
        'gemini-2.5-flash',
        'gemini-2.5-flash-lite',
        'gemini-2.0-flash',
        'gemini-flash-latest',
        'gemini-flash-lite-latest',
        'gemma-3-1b-it',
        'gemma-3-4b-it'
    ];

    for (const modelName of models) {
        try {
            console.log(`Testing model: ${modelName}`);
            const model = genAI.getGenerativeModel({ model: modelName });
            const result = await model.generateContent("Hello, what is 1+1?");
            console.log(`Success with ${modelName}:`, await result.response.text());
            // Re-write server.js to use this model automatically!
            const fs = require('fs');
            let serverCode = fs.readFileSync('server.js', 'utf8');
            serverCode = serverCode.replace(/model:\s*["']gemini-1\.5-flash["']/g, `model: "${modelName}"`);
            fs.writeFileSync('server.js', serverCode);
            console.log(`Updated server.js to use ${modelName}.`);
            return;
        } catch (e) {
            console.log(`Failed with ${modelName}: ${e.message}`);
        }
    }
}
testModels();
