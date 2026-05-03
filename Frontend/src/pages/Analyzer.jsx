import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { UploadCloud, Mic, Send } from 'lucide-react';
import axios from 'axios';
import styles from './Analyzer.module.css';

const Analyzer = () => {
    const [file, setFile] = useState(null);
    const [text, setText] = useState('');
    const [language, setLanguage] = useState('English');
    const [loading, setLoading] = useState(false);
    const [recording, setRecording] = useState(false);

    const navigate = useNavigate();
    const fileInputRef = useRef(null);

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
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
            setText(prev => prev + ' ' + transcript);
        };
        recognition.onerror = (event) => {
            console.error(event.error);
            setRecording(false);
        };
        recognition.onend = () => setRecording(false);

        recognition.start();
    };

    const handleAnalyze = async () => {
        if (!file && !text) {
            alert("Please upload a file or enter text to analyze.");
            return;
        }

        setLoading(true);
        const formData = new FormData();
        if (file) formData.append('contract', file);
        if (text) formData.append('text', `[PLEASE RESPOND IN ${language.toUpperCase()}]\n${text}`);

        try {
            // Backend should be running on port 5000
            const response = await axios.post('https://asaan-law-ai-917507812626.europe-west1.run.app/api/analyze', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            const resultsData = { ...response.data, language };
            // Pass data to results page via state
            navigate('/results', { state: { results: resultsData } });

        } catch (error) {
            console.error(error);
            if (error.response && error.response.status === 429) {
                alert("Google AI Free Tier Rate Limit hit (15 requests per minute). Please wait 45-60 seconds before trying again!");
            } else {
                alert("Analysis failed. Check your API key or backend connection.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <motion.div
            className={styles.analyzerContainer}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
        >
            <div className={`soft-shadow ${styles.analyzerCard}`}>
                <h2 className={styles.title}>Submit Contract Details</h2>

                <div className={styles.languageToggle}>
                    <span>Output Language:</span>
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

                <div className={styles.splitLayout}>
                    <div className={styles.uploadColumn}>
                        <div className={styles.uploadArea} onClick={() => fileInputRef.current.click()}>
                            <UploadCloud size={48} className={styles.uploadIcon} />
                            <h3>Upload PDF or Image</h3>
                            <p>{file ? file.name : "Click to select or drag and drop"}</p>
                            <input
                                type="file"
                                hidden
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                accept=".pdf,.png,.jpg,.jpeg"
                            />
                        </div>
                    </div>

                    <div className={styles.verticalDivider}>
                        <span>OR</span>
                    </div>

                    <div className={styles.textColumn}>
                        <div className={styles.textInputArea}>
                            <textarea
                                placeholder="Paste contract text here..."
                                value={text}
                                onChange={(e) => setText(e.target.value)}
                            ></textarea>
                            <button
                                className={`${styles.micButton} ${recording ? styles.recording : ''}`}
                                onClick={handleMicClick}
                                title="Use Voice Input"
                            >
                                <Mic size={24} />
                            </button>
                        </div>
                    </div>
                </div>

                <button
                    className={`btn-primary ${styles.analyzeBtn}`}
                    onClick={handleAnalyze}
                    disabled={loading}
                >
                    {loading ? (
                        <div className={styles.spinner}></div>
                    ) : (
                        <>
                            <Send size={20} /> Analyze Contract
                        </>
                    )}
                </button>
            </div>
        </motion.div>
    );
};

export default Analyzer;
