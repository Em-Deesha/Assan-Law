import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Mic, BookOpen, AlertCircle, Volume2, VolumeX } from 'lucide-react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import styles from './Chat.module.css';

const Chat = () => {
    const [messages, setMessages] = useState([
        { role: 'ai', text: 'Hello! I am Asaan Law. Ask me anything about your rights or crimes under PPC and PECA!' }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [language, setLanguage] = useState('English');
    const [recording, setRecording] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);

    // Filter Chips & Citations State
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [suggestedQuestions, setSuggestedQuestions] = useState([]);
    const [sidePanelOpen, setSidePanelOpen] = useState(false);
    const [currentSource, setCurrentSource] = useState(null);

    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, suggestedQuestions]);

    useEffect(() => {
        const getSuggestions = (cat) => {
            if (cat === 'Criminal') return ["What is the penalty for theft?", "Define murder under PPC.", "Is trespassing a crime?"];
            if (cat === 'Cyber') return ["What is PECA?", "Penalty for hacking?", "Online harassment laws."];
            if (cat === 'Family') return ["Divorce procedure in Pakistan?", "Child custody laws?", "Maintenance rights?"];
            if (cat === 'Consumer') return ["How to file a consumer complaint?", "Shopkeeper refused refund.", "Defective product rights."];
            return ["What are my fundamental rights?", "How to register an FIR?", "Difference between civil and criminal cases?"];
        };
        setSuggestedQuestions(getSuggestions(selectedCategory));
    }, [selectedCategory]);

    const handlePlayAudio = (text, targetLang) => {
        if (!window.speechSynthesis) {
            alert("Your browser does not support AI Voice Generation.");
            return;
        }

        if (isPlaying) {
            window.speechSynthesis.cancel();
            setIsPlaying(false);
            return;
        }

        const cleanText = text.replace(/[*#_`]/g, '');
        const utterance = new SpeechSynthesisUtterance(cleanText);

        const isUrdu = targetLang === 'Urdu';
        utterance.lang = isUrdu ? 'ur-PK' : 'en-US';
        utterance.rate = 0.9;

        const voices = window.speechSynthesis.getVoices();
        const matchingVoice = voices.find(v => v.lang.toLowerCase().startsWith(isUrdu ? 'ur' : 'en'));
        if (matchingVoice) {
            utterance.voice = matchingVoice;
        }

        utterance.onstart = () => setIsPlaying(true);
        utterance.onend = () => setIsPlaying(false);
        utterance.onerror = () => setIsPlaying(false);

        window.speechSynthesis.speak(utterance);
    };

    const handleMicClick = () => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            alert("Your browser does not support Speech Recognition.");
            return;
        }

        if (recording) return;

        const recognition = new SpeechRecognition();
        recognition.lang = language === 'Urdu' ? 'ur-PK' : 'en-US';
        recognition.interimResults = false;

        recognition.onstart = () => setRecording(true);
        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            setInput(prev => prev + ' ' + transcript);
        };
        recognition.onerror = (event) => {
            console.error(event.error);
            setRecording(false);
        };
        recognition.onend = () => setRecording(false);

        recognition.start();
    };

    const handleSend = async (overrideMessage = null) => {
        const userMessage = typeof overrideMessage === 'string' ? overrideMessage.trim() : input.trim();
        if (!userMessage) return;

        setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
        if (typeof overrideMessage !== 'string') setInput('');
        setLoading(true);

        try {
            const response = await axios.post('https://asaan-law-ai-917507812626.europe-west1.run.app/api/chat', {
                message: userMessage,
                language: language
            });

            setMessages(prev => [...prev, { role: 'ai', text: response.data.reply, source: response.data.source }]);
        } catch (error) {
            console.error(error);
            if (error.response && error.response.status === 429) {
                setMessages(prev => [...prev, { role: 'ai', text: 'Google AI Free Tier Rate Limit hit! Please wait 45-60 seconds before asking your next question.' }]);
            } else {
                setMessages(prev => [...prev, { role: 'ai', text: 'Error connecting to the AI. Please ensure your backend is running and .env has the API key.' }]);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <div className={styles.chatContainer}>
            <div className={styles.headerBox}>
                <div className={styles.titleInfo}>
                    <BookOpen className={styles.iconBook} size={28} />
                    <div>
                        <h2>Legal Rights Q&A</h2>
                        <p>Powered by official PPC & PECA documents</p>
                    </div>
                </div>

                <div className={styles.languageToggle}>
                    <button
                        className={language === 'English' ? styles.langActive : styles.langInactive}
                        onClick={() => setLanguage('English')}
                    >
                        English
                    </button>
                    <button
                        className={language === 'Urdu' ? styles.langActive : styles.langInactive}
                        onClick={() => setLanguage('Urdu')}
                    >
                        Urdu
                    </button>
                </div>
            </div>

            <div className={`soft-shadow ${styles.chatWindow}`}>
                <div className={styles.messagesArea}>
                    {messages.map((msg, index) => (
                        <motion.div
                            key={index}
                            className={`${styles.messageBubble} ${msg.role === 'user' ? styles.userMsg : styles.aiMsg}`}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3 }}
                        >
                            <ReactMarkdown>{msg.text}</ReactMarkdown>
                            {msg.role === 'ai' && (
                                <div className={styles.audioControls}>
                                    <button
                                        onClick={() => handlePlayAudio(msg.text, language)}
                                        className={`${styles.ttsBtn} ${isPlaying ? styles.activeAudio : ''}`}
                                        title="Hear Solution (Voice)"
                                    >
                                        {isPlaying ? <VolumeX size={18} /> : <Volume2 size={18} />}
                                        <span className={styles.ttsLabel}>{isPlaying ? "Stop Audio" : "Play Audio"}</span>
                                    </button>

                                    {msg.source && msg.source.law && msg.source.law.toLowerCase() !== 'n/a' && (
                                        <button
                                            className={styles.sourceBadge}
                                            onClick={() => {
                                                setCurrentSource(msg.source);
                                                setSidePanelOpen(true);
                                            }}
                                        >
                                            <BookOpen size={12} /> Source citation
                                        </button>
                                    )}
                                </div>
                            )}
                        </motion.div>
                    ))}
                    {loading && (
                        <div className={`${styles.messageBubble} ${styles.aiMsg}`}>
                            <div className={styles.thinkingContainer}>
                                <div className={styles.spinner}></div>
                                <span>{
                                    selectedCategory === 'Criminal' ? 'Analyzing Pakistan Penal Code...' :
                                        selectedCategory === 'Cyber' ? 'Analyzing PECA 2016...' :
                                            selectedCategory === 'Family' ? 'Analyzing Muslim Family Laws...' :
                                                selectedCategory === 'Consumer' ? 'Analyzing Consumer Protection Act...' :
                                                    'Scanning Legal Documents...'
                                }</span>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                <div style={{ padding: '0 24px' }}>
                    <div className={styles.categoryChips}>
                        {['All', 'Criminal', 'Cyber', 'Family', 'Consumer'].map(cat => (
                            <button
                                key={cat}
                                className={`${styles.chip} ${selectedCategory === cat ? styles.chipActive : ''}`}
                                onClick={() => setSelectedCategory(cat)}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                    {suggestedQuestions.length > 0 && (
                        <div className={styles.suggestionChips}>
                            {suggestedQuestions.map((sg, idx) => (
                                <button key={idx} onClick={() => handleSend(sg)} className={styles.sgChip}>{sg}</button>
                            ))}
                        </div>
                    )}
                </div>

                <div className={styles.inputArea}>
                    <div className={styles.inputWrapper}>
                        <textarea
                            className={styles.chatInput}
                            placeholder="Ask about penalties, rights, clauses..."
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            rows={2}
                        ></textarea>
                        <button
                            className={`${styles.micButton} ${recording ? styles.recording : ''}`}
                            onClick={handleMicClick}
                            title="Use Voice Input"
                        >
                            <Mic size={20} />
                        </button>
                    </div>
                    <button
                        className={`btn-primary ${styles.sendBtn}`}
                        onClick={() => handleSend(input)}
                        disabled={loading || !input.trim()}
                    >
                        <Send size={20} />
                    </button>
                </div>
            </div>

            <div className={styles.disclaimer}>
                <AlertCircle size={16} />
                <span>This chatbot pulls answers directly from the provided legal PDFs. Always consult a real lawyer for court representation.</span>
            </div>

            <AnimatePresence>
                {sidePanelOpen && currentSource && (
                    <div className={styles.sidePanelOverlay} onClick={() => setSidePanelOpen(false)}>
                        <motion.div
                            className={styles.sidePanel}
                            initial={{ x: 300, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: 300, opacity: 0 }}
                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                            onClick={e => e.stopPropagation()}
                        >
                            <div className={styles.spHeader}>
                                <h3>Citation Source</h3>
                                <button onClick={() => setSidePanelOpen(false)}>✕</button>
                            </div>
                            <div className={styles.spContent}>
                                <p className={styles.spLaw}><strong>Law:</strong> {currentSource.law}</p>
                                <p className={styles.spSection}><strong>Section:</strong> {currentSource.section}</p>
                                <p className={styles.spNotice}>This citation reflects the specific legal document and section referenced by the AI to answer your query securely using RAG context injection.</p>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Chat;
