import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Copy, Download, AlertTriangle, CheckCircle, Info, ArrowRight, CornerUpLeft } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import styles from './Results.module.css';

const renderBoldText = (text) => {
    if (!text) return '';
    if (typeof text !== 'string') {
        // If Gemini hallucinated an object or array, cleanly stringify it to prevent React child Object crash!
        if (Array.isArray(text)) text = text.join('. ');
        else text = JSON.stringify(text);
    }
    return text.split(/(\*\*.*?\*\*)/).map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={i}>{part.slice(2, -2)}</strong>;
        }
        return part;
    });
};

const Results = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { results } = location.state || {};

    if (!results) {
        return (
            <div className={styles.noResults}>
                <h2>No results found.</h2>
                <p>Please upload or paste a contract to analyze.</p>
                <button className="btn-primary" onClick={() => navigate('/analyze')} style={{ marginTop: '20px' }}>
                    <CornerUpLeft size={20} /> Go Back to Analyzer
                </button>
            </div>
        );
    }

    const handleCopy = () => {
        const rfText = Array.isArray(results.redFlags) ? results.redFlags.join('\n- ') : results.redFlags;
        const textToCopy = `Asaan Law - Contract Analysis
    
1. Simple Meaning: 
${results.simpleMeaning}

2. Is it Legal in Pakistan?: 
${results.legalInPakistan}

3. Red Flags: 
- ${rfText}

4. What You Should Do: 
${results.whatYouShouldDo}
`;
        navigator.clipboard.writeText(textToCopy);
        alert('Results copied to clipboard!');
    };

    const handleDownload = async () => {
        const docElement = document.getElementById('results-dashboard');
        if (!docElement) return;

        try {
            const canvas = await html2canvas(docElement, { scale: 2, useCORS: true });
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');

            const pdfWidth = pdf.internal.pageSize.getWidth();
            const imgProps = pdf.getImageProperties(imgData);
            const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save('AsaanLaw-Analysis.pdf');
        } catch (err) {
            console.error(err);
            alert('Failed to generate PDF. Check console.');
        }
    };

    return (
        <div className={styles.resultsContainer}>
            <div className={styles.header}>
                <button className="btn-secondary" onClick={() => navigate('/analyze')}>
                    <CornerUpLeft size={18} /> Analyze Another
                </button>
                <div className={styles.actions}>
                    <button className="btn-secondary" onClick={handleCopy}>
                        <Copy size={18} /> Copy Text
                    </button>
                    <button className="btn-primary" onClick={handleDownload} style={{ padding: '10px 16px' }}>
                        <Download size={18} /> Download PDF
                    </button>
                </div>
            </div>

            <div id="results-dashboard" className={styles.dashboard}>
                <div className={styles.dashboardHeader}>
                    <h2>Contract Analysis Results</h2>
                    <span className={styles.langBadge}>Language: {results.language || 'English'}</span>
                </div>

                <div className={styles.grid}>
                    {/* Card 1: Simple Meaning */}
                    <motion.div
                        className={`soft-shadow ${styles.card}`}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <div className={styles.cardHeader}>
                            <Info className={styles.iconInfo} size={24} />
                            <h3>Simple Meaning</h3>
                        </div>
                        <div className={styles.cardContent}>
                            <p>{renderBoldText(results.simpleMeaning)}</p>
                        </div>
                    </motion.div>

                    {/* Card 2: Legal in Pakistan */}
                    <motion.div
                        className={`soft-shadow ${styles.card}`}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                    >
                        <div className={styles.cardHeader}>
                            <CheckCircle className={styles.iconSuccess} size={24} />
                            <h3>Is it Legal in Pakistan?</h3>
                        </div>
                        <div className={styles.cardContent}>
                            <p>{renderBoldText(results.legalInPakistan)}</p>
                        </div>
                    </motion.div>

                    {/* Card 3: Red Flags */}
                    <motion.div
                        className={`soft-shadow ${styles.card} ${styles.cardDanger}`}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                    >
                        <div className={styles.cardHeader}>
                            <AlertTriangle className={styles.iconDanger} size={24} />
                            <h3 className={styles.textDanger}>Red Flags</h3>
                        </div>
                        <div className={styles.cardContent}>
                            {Array.isArray(results.redFlags) && results.redFlags.length > 0 ? (
                                <ul className={styles.redFlagList}>
                                    {results.redFlags.map((flag, idx) => (
                                        <li key={idx}>{renderBoldText(flag)}</li>
                                    ))}
                                </ul>
                            ) : (
                                <p>No critical red flags found.</p>
                            )}
                        </div>
                    </motion.div>

                    {/* Card 4: What You Should Do */}
                    <motion.div
                        className={`soft-shadow ${styles.card}`}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.3 }}
                    >
                        <div className={styles.cardHeader}>
                            <ArrowRight className={styles.iconAction} size={24} />
                            <h3>What You Should Do</h3>
                        </div>
                        <div className={styles.cardContent}>
                            {results.whatYouShouldDo ? (
                                <ul className={styles.actionList}>
                                    {(Array.isArray(results.whatYouShouldDo)
                                        ? results.whatYouShouldDo
                                        : typeof results.whatYouShouldDo === 'string' ? results.whatYouShouldDo.split('. ').filter(p => p.trim().length > 0) : [JSON.stringify(results.whatYouShouldDo)]
                                    ).map((point, idx) => {
                                        const pStr = typeof point === 'string' ? point.trim() : JSON.stringify(point);
                                        const formattedLine = pStr.endsWith('.') ? pStr : pStr + '.';
                                        return <li key={idx}>{renderBoldText(formattedLine)}</li>;
                                    })}
                                </ul>
                            ) : (
                                <p>No specific actions recommended.</p>
                            )}
                        </div>
                    </motion.div>
                </div>

                <div className={styles.footerDisclaimer}>
                    <p><strong>Disclaimer:</strong> This analysis was generated by AI and is not a substitute for professional legal advice. Always consult a certified lawyer in Pakistan for binding legal opinions.</p>
                </div>
            </div>
        </div>
    );
};

export default Results;
