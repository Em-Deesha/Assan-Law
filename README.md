# ⚖️ Asaan Law AI
**An Intelligent Full-Stack Legal Tech Assistant for Pakistani Jurisprudence**

Asaan Law AI is a professional generative-AI application built natively for the **GDG AI Seekho Challenge**. It breaks down the barrier to accessible local legal knowledge by leveraging advanced state-of-the-art *Retrieval-Augmented Generation (RAG)* over direct Pakistani penal and consumer documents.

## 🚀 Key Features

* **Intelligent Rights Q&A:** A RAG-driven chat interface loaded directly with the Pakistan Penal Code (PPC), PECA 2016, Punjab Consumer Protection Act 2005, and Muslim Family Laws limits. Gemini accurately cites specific laws and sections without hallucinating external frameworks.
* **PRO Contract Analyzer:** Upload any formal Contract PDF or paste the raw text. The application breaks it down instantly into: 
	* Plain English Meaning
	* Validity under Pakistani Law
	* Crucial Risk / Red-Flags
	* Immediate Recommended Actions
* **Legal Draftsman (Notice Generator):** Generates highly-accurate legal notices to businesses (e.g. for defection/refunds).
	* *Vision AI Integration*: Upload your physical receipt and the backend natively extracts the Shop Name and Purchase Date using Gemini Vision via `multer`.
	* *Location Intelligence*: Identifies exactly which District Consumer Court you must file in based on your supplied City.
	* *A4 Export Engine*: Allows you to modify the full Draft cleanly inside the UI, then dynamically compiles it into an official A4 native PDF printed exactly at the formal 12pt Times standard, or dynamically pushes it securely over WhatsApp.

## 🏗️ Technical Architecture
* **Frontend Setup**: React.js, Vite, Framer Motion (for dynamic UI components), jsPDF, html2canvas, CSS Modules.
* **Backend Pipeline**: Node.js, Express, `pdf-parse` for in-memory RAG document chunking, Multer (image parsing hook).
* **LLM Core**: Directly linked to Google's `@google/generative-ai` SDK (`gemini-2.5-flash-lite`).

## 🛠️ Installation & Setup

1. Clone the repository natively.
2. Initialize the Frontend dependencies:
   ```bash
   cd Frontend
   npm install
   npm run dev
   ```
3. Initialize the Backend and link your API key:
   ```bash
   cd Backend
   npm install
   ```
4. *Important*: Rename the newly provided file `Backend/.env.example` directly to `Backend/.env` and securely inject your personal Google AI Studio API key!
5. Start the backend Node server natively:
   ```bash
   node server.js
   ```

## 📜 Disclaimer
This platform is strictly an AI-simulation intended for the **AI Seekho Challenge**, not a certified attorney. Always seek definitive counsel from a high-court recognized Pakistani attorney for legally binding matters.
