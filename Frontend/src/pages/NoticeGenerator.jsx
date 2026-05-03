import { useState } from 'react';
import { motion } from 'framer-motion';
import { Gavel, MapPin, Search, Copy, Download, CornerUpLeft, Upload, FileText, Send } from 'lucide-react';
import axios from 'axios';
import jsPDF from 'jspdf';
import styles from './NoticeGenerator.module.css';

const NoticeGenerator = () => {
    const [complaint, setComplaint] = useState('');
    const [city, setCity] = useState('');
    const [language, setLanguage] = useState('English');
    const [shopName, setShopName] = useState('');
    const [purchaseDate, setPurchaseDate] = useState('');
    const [loading, setLoading] = useState(false);
    const [extracting, setExtracting] = useState(false);
    const [result, setResult] = useState(null);
    const [editableNotice, setEditableNotice] = useState('');

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setExtracting(true);
        const formData = new FormData();
        formData.append('receipt', file);
        try {
            const res = await axios.post('https://asaan-law-ai-917507812626.europe-west1.run.app/api/extract-receipt', formData);
            if (res.data.shopName) setShopName(res.data.shopName);
            if (res.data.date) setPurchaseDate(res.data.date);
        } catch (err) {
            console.error(err);
            alert('Failed to extract data using Vision API. Please fill manually.');
        } finally {
            setExtracting(false);
            e.target.value = null; // reset input
        }
    };

    const handleGenerate = async () => {
        if (!complaint.trim() || !city.trim()) {
            alert("Both complaint and city are required.");
            return;
        }

        setLoading(true);
        setResult(null);

        try {
            const response = await axios.post('https://asaan-law-ai-917507812626.europe-west1.run.app/api/consumer-notice', {
                complaint: complaint.trim(),
                city: city.trim(),
                language: language,
                shopName: shopName.trim(),
                purchaseDate: purchaseDate
            });

            setResult(response.data);
            const letter = `[Your Name]\n[Your Address]\n[Your Contact Number]\n\nDate: ${new Date().toLocaleDateString()}\n\n${response.data.draftNotice}`;
            setEditableNotice(letter);
        } catch (err) {
            console.error(err);
            if (err.response && err.response.status === 429) {
                alert("Google AI Free Tier Rate Limit hit. Please wait a moment before trying again.");
            } else {
                alert('Failed to generate notice. Ensure your backend is running.');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleCopy = () => {
        if (editableNotice) {
            navigator.clipboard.writeText(editableNotice);
            alert('Notice copied to clipboard!');
        }
    };

    const handleDownload = () => {
        if (editableNotice) {
            const doc = new jsPDF();
            doc.setFont('times', 'normal');
            doc.setFontSize(12);

            let y = 20;
            const lines = editableNotice.split('\n');

            lines.forEach(line => {
                const textLines = doc.splitTextToSize(line, 170);
                textLines.forEach(subLine => {
                    if (y > 280) {
                        doc.addPage();
                        y = 20;
                    }
                    doc.text(subLine, 20, y);
                    y += 6;
                });
            });
            doc.save('Legal_Notice_Draft.pdf');
        }
    };

    const handleWhatsApp = () => {
        if (editableNotice) {
            window.open(`https://wa.me/?text=${encodeURIComponent(editableNotice)}`, '_blank');
        }
    };

    return (
        <div className={styles.noticeContainer}>
            <motion.div
                className={styles.header}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <div className={styles.badgeLabel}>PRO Draftsman</div>
                <h1>Legal Draftsman Tool</h1>
                <p>Upload a receipt or fill manually. We'll computationally cite operative sections of the Consumer Protection Act and draft a professional PDF-ready legal notice tailored exactly to your city's jurisdiction.</p>
            </motion.div>

            <div className={styles.splitLayout}>
                <motion.div className={`soft-shadow ${styles.formCard}`} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>

                    <div className={styles.uploadGroup}>
                        <label>Upload Receipt (Vision AI Extraction)</label>
                        <div className={styles.uploadBox}>
                            <input type="file" id="receiptFile" accept="image/*" onChange={handleFileUpload} />
                            <label htmlFor="receiptFile" className={extracting ? styles.extractingLabel : ''}>
                                {extracting ? <div className={styles.spinnerSmall}></div> : <Upload size={20} />}
                                {extracting ? ' Analyzing Receipt...' : ' Snap / Upload Receipt'}
                            </label>
                        </div>
                    </div>

                    <div className={styles.gridForm}>
                        <div className={styles.inputGroup}>
                            <label>Shop / Company Name</label>
                            <input type="text" placeholder="e.g. XYZ Electronics" value={shopName} onChange={e => setShopName(e.target.value)} />
                        </div>
                        <div className={styles.inputGroup}>
                            <label>Purchase Date</label>
                            <input type="date" value={purchaseDate} onChange={e => setPurchaseDate(e.target.value)} />
                        </div>
                    </div>

                    <div className={styles.inputGroup}>
                        <label>What happened?</label>
                        <textarea
                            placeholder="e.g. I bought a mobile phone for 50k but the screen died after 2 hours. They refused refund."
                            value={complaint}
                            onChange={e => setComplaint(e.target.value)}
                            rows={4}
                        ></textarea>
                    </div>

                    <div className={styles.gridForm}>
                        <div className={styles.inputGroup}>
                            <label>Which City?</label>
                            <div className={styles.iconInput}>
                                <MapPin size={20} className={styles.icon} />
                                <input
                                    type="text"
                                    placeholder="e.g. Lahore"
                                    value={city}
                                    onChange={e => setCity(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className={styles.inputGroup}>
                            <label>Draft Language</label>
                            <div className={styles.languageToggle}>
                                <button className={language === 'English' ? styles.langActive : styles.langInactive} onClick={() => setLanguage('English')}>English</button>
                                <button className={language === 'Urdu' ? styles.langActive : styles.langInactive} onClick={() => setLanguage('Urdu')}>Urdu</button>
                            </div>
                        </div>
                    </div>

                    <button className={`btn-primary ${styles.submitBtn}`} onClick={handleGenerate} disabled={loading || extracting}>
                        {loading ? <div className={styles.spinner}></div> : <><Gavel size={18} /> Draft Legal Notice</>}
                    </button>
                </motion.div>

                {result && (
                    <motion.div className={styles.resultArea} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                        <div className={`soft-shadow ${styles.courtMetaCard}`}>
                            <div className={styles.ciHeader}>
                                <MapPin size={24} color="#118c4f" />
                                <h3>Location Intelligence</h3>
                            </div>
                            <div className={styles.ciContent}>
                                <p className={styles.spLabel}>Expected Jurisdiction</p>
                                <p className={styles.spAddress}>{result.courtAddress ? result.courtAddress.replace(/,\s*/g, ', ') : ''}</p>
                                <div className={styles.ciDivider}></div>
                                <p className={styles.spLabel}>Mandatory Filing Procedures</p>
                                <ul className={styles.procedureList}>
                                    {result.nextSteps.split(/(?=\d+\.)/).map((step, idx) => (
                                        <li key={idx}>
                                            {step.trim().split(/(\*\*.*?\*\*)/).map((part, i) => {
                                                if (part.startsWith('**') && part.endsWith('**')) {
                                                    return <strong key={i}>{part.slice(2, -2)}</strong>;
                                                }
                                                return part;
                                            })}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>

                        <div className={`soft-shadow ${styles.a4Notice}`}>
                            <div className={styles.noticeHeader}>
                                <div className={styles.docLabel}><FileText size={18} /> Generated PDF Preview</div>
                                <div className={styles.exportActions}>
                                    <button className="btn-secondary" onClick={handleCopy} title="Copy"><Copy size={16} /></button>
                                    <button className="btn-primary" onClick={handleDownload} title="Download"><Download size={16} /> PDF</button>
                                    <button className={styles.waBtn} onClick={handleWhatsApp} title="WhatsApp"><Send size={16} /> Share</button>
                                </div>
                            </div>
                            <div className={styles.a4Page}>
                                <textarea
                                    className={styles.editableNoticeArea}
                                    value={editableNotice}
                                    onChange={e => setEditableNotice(e.target.value)}
                                ></textarea>
                            </div>
                        </div>

                    </motion.div>
                )}
            </div>
        </div>
    );
};

export default NoticeGenerator;
