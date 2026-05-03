const express = require('express');
const cors = require('cors');
const multer = require('multer');
const { GoogleGenerativeAI } = require("@google/generative-ai");
const pdfParse = require('pdf-parse');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');

dotenv.config();

const app = express();
const port = process.env.PORT || 8080;

let legalKnowledgeBase = "";
let legalChunks = [];

const getRelevantContext = (query) => {
  const queryWords = query.replace(/[^\p{L}0-9\s]/gu, ' ').split(/\s+/).filter(w => w.length > 2);
  if (queryWords.length === 0) return legalKnowledgeBase.substring(0, 5000);

  let scored = legalChunks.map(chunk => {
    let score = 0;
    const chunkLower = chunk.toLowerCase();
    for (const w of queryWords) {
      score += chunkLower.split(w.toLowerCase()).length - 1;
    }
    return { chunk, score };
  }).filter(c => c.score > 0);

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 15).map(c => c.chunk).join('\n\n...\n\n');
};

const loadKnowledgeBase = async () => {
  try {
    const kbPath = path.join(__dirname, 'legal_data');
    if (fs.existsSync(kbPath)) {
      const files = fs.readdirSync(kbPath);
      for (const file of files) {
        if (file.toLowerCase().endsWith('.pdf')) {
          console.log(`Loading Knowledge Base: ${file}... (This might take a moment)`);
          const dataBuffer = fs.readFileSync(path.join(kbPath, file));
          const data = await pdfParse(dataBuffer);
          legalKnowledgeBase += `\n--- SOURCE: ${file} ---\n${data.text}\n`;
        }
      }
      console.log("Knowledge Base successfully loaded into memory.");
      for (let i = 0; i < legalKnowledgeBase.length; i += 1000) {
        legalChunks.push(legalKnowledgeBase.substring(i, i + 1200));
      }
      console.log(`Generated ${legalChunks.length} chunks to optimize API token usage.`);
    }
  } catch (err) {
    console.error("Error loading knowledge base PDFs:", err);
  }
};

app.use(cors());
app.use(express.json());

const upload = multer({ dest: 'uploads/' });

app.post('/api/analyze', upload.single('contract'), async (req, res) => {
  try {
    let text = req.body.text;
    const apiKey = req.body.apiKey || process.env.GEMINI_API_KEY;

    if (req.file) {
      const dataBuffer = fs.readFileSync(req.file.path);
      const data = await pdfParse(dataBuffer);
      text = data.text;
      fs.unlinkSync(req.file.path);
    }

    if (!text) {
      return res.status(400).json({ error: 'No text or contract provided.' });
    }
    if (!apiKey) {
      return res.status(400).json({ error: 'No Gemini API key provided. Please pass one or set GEMINI_API_KEY in .env' });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash-lite",
      generationConfig: { responseMimeType: "application/json" }
    });

    const promptContext = `
You act as an expert Pakistani legal assistant. Given the text of a contract, you must analyze it and return a strict JSON response containing 4 exact keys:
1. "simpleMeaning": A summary in plain English that a layperson can understand.
2. "legalInPakistan": Whether the clauses are standard and valid under Pakistani law.
3. "redFlags": A JSON array of strings containing critical risky clauses.
4. "whatYouShouldDo": Actionable next steps before signing.

You MUST only return a raw, valid JSON object without markdown formatting.

Contract Text:
"""
${text}
"""
    `;

    const result = await model.generateContent(promptContext);
    const response = await result.response;
    let responseText = response.text();
    responseText = responseText.replace(/\`\`\`json/g, '').replace(/\`\`\`/g, '').trim();

    res.json(JSON.parse(responseText));
  } catch (err) {
    console.error(err);
    if (err.status === 429 || (err.message && err.message.includes('429'))) {
      return res.status(429).json({ error: 'API limit hit. Please wait a moment.' });
    }
    res.status(500).json({ error: 'Failed to analyze contract. Please check your API key.' });
  }
});

app.post('/api/chat', async (req, res) => {
  try {
    const { message, language } = req.body;
    const apiKey = process.env.GEMINI_API_KEY;

    if (!message) return res.status(400).json({ error: 'Message required.' });
    if (!apiKey) return res.status(400).json({ error: 'No API Key. Please set it in .env' });

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash-lite",
      generationConfig: { responseMimeType: "application/json" }
    });

    const promptContext = `
You are an expert Pakistani Legal Advisor. You have been provided with official texts of Pakistani laws in your system memory. 
Answer the user's question accurately, citing exact sections and penalties where applicable.

CRITICAL RULES:
1. NEVER mention the phrase "provided documents" or "the documents do not say".
2. Do not confess limitations or apologize. If your system memory doesn't have the exact clause, seamlessly use your own broad internal knowledge of Pakistani Law.
3. Please answer purely in ${language || 'English'} format. Be extremely brief, concise, and straight to the point.
4. Output MUST be a strictly perfectly valid JSON object with NO markdown wrap matching this exact structure:
{
  "reply": "Your markdown answer string",
  "source": { "law": "Primary Law Referenced (or N/A)", "section": "Section number (or N/A)" }
}

--- BEGIN LEGAL DOCUMENTS ---
${getRelevantContext(message)}
--- END LEGAL DOCUMENTS ---

User Query: ${message}
    `;

    const result = await model.generateContent(promptContext);
    const response = await result.response;
    let responseText = response.text();
    responseText = responseText.replace(/\`\`\`json/g, '').replace(/\`\`\`/g, '').trim();
    const parsed = JSON.parse(responseText);

    res.json({ reply: parsed.reply, source: parsed.source });
  } catch (err) {
    if (err.status === 429 || (err.message && err.message.includes('429'))) {
      return res.status(429).json({ error: 'Rate Limit (15 requests/min) exceeded on Free Tier. Please wait 45 seconds and try again!' });
    }
    console.error(err);
    res.status(500).json({ error: 'Chat processing failed.' });
  }
});

const fileToGenerativePart = (filePath, mimeType) => {
  return {
    inlineData: {
      data: Buffer.from(fs.readFileSync(filePath)).toString("base64"),
      mimeType
    },
  };
};

app.post('/api/extract-receipt', upload.single('receipt'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No receipt uploaded' });
    const apiKey = process.env.GEMINI_API_KEY;
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash-lite",
      generationConfig: { responseMimeType: "application/json" }
    });

    const imagePart = fileToGenerativePart(req.file.path, req.file.mimetype);
    const prompt = 'Extract the exact Shop/Company Name and Date of Purchase from this receipt Image. Return a VALID strict JSON object matching this schema { "shopName": "...", "date": "YYYY-MM-DD" }. If a detail is illegible, return an empty string for that key.';
    const result = await model.generateContent([prompt, imagePart]);
    fs.unlinkSync(req.file.path);

    let responseText = result.response.text();
    responseText = responseText.replace(/\`\`\`json/g, '').replace(/\`\`\`/g, '').trim();
    res.json(JSON.parse(responseText));
  } catch (err) {
    console.error(err);
    if (req.file) fs.unlinkSync(req.file.path);
    res.status(500).json({ error: 'Failed to extract info from receipt.' });
  }
});

app.post('/api/consumer-notice', async (req, res) => {
  try {
    const { complaint, city, language, shopName, purchaseDate } = req.body;
    const apiKey = process.env.GEMINI_API_KEY;

    if (!complaint || !city) return res.status(400).json({ error: 'Complaint and City required.' });
    if (!apiKey) return res.status(400).json({ error: 'No API Key. Please set it in .env' });

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash-lite",
      generationConfig: { responseMimeType: "application/json" }
    });

    const promptContext = `
You are an expert Pakistani Legal Drafter. Using the "Punjab Consumer Protection Act 2005" (or related laws) from the legal documents below, draft a formal Legal Notice to be sent to a defaulter/shopkeeper.

Return a STRICT JSON response containing 3 exact keys (raw JSON, no markdown block wrapper):
1. "draftNotice": A well-formatted formal legal notice under the relevant Consumer Protection Act. **Mandatory: Automatically cite the EXACT operative Section numbers of the law directly inline**. Use placeholders like [Your Name] and [Your Address]. Explicitly address it to the provided Shop Name and state the exact Purchase Date. Draft it as a highly professional Letter in ${language || 'English'}. Include line breaks \\n.
2. "courtAddress": The real-world, specific physical address of the District Consumer Court in "${city}", Pakistan.
3. "nextSteps": Practical instructions on sending the notice and court procedure (e.g., 15 days deadline, registered post acknowledgment due, etc).

--- BEGIN LEGAL DOCUMENTS ---
${getRelevantContext(complaint + " " + city + " consumer protection act")}
--- END LEGAL DOCUMENTS ---

User Details:
Complaint: ${complaint}
City: ${city}
Shop/Company Name: ${shopName || '[Shop/Company Name]'}
Date of Purchase: ${purchaseDate || '[Date]'}
    `;

    const result = await model.generateContent(promptContext);
    const response = await result.response;
    const responseText = response.text();

    res.json(JSON.parse(responseText));
  } catch (err) {
    console.error(err);
    if (err.status === 429 || (err.message && err.message.includes('429'))) {
      return res.status(429).json({ error: 'Rate Limit Exhausted! Please wait 45 seconds and try again.' });
    }
    res.status(500).json({ error: 'Notice generation failed.' });
  }
});

app.use(express.static(path.join(__dirname, 'public')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(port, "0.0.0.0", async () => {
  await loadKnowledgeBase();
  console.log(`Backend listening on port ${port}`);
});
