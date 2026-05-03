import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FileSearch, ShieldCheck, Zap, Scale, FileText, CheckCircle, MessageSquare, Gavel } from 'lucide-react';
import styles from './Landing.module.css';

const Landing = () => {
    return (
        <div className={styles.landingWrapper}>
            <div className={styles.landingContainer}>
                {/* Left Side: Hero Text */}
                <motion.div
                    className={styles.heroSection}
                    initial={{ opacity: 0, x: -50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                >
                    <div className={styles.badge}>
                        <Zap size={16} className={styles.badgeIcon} />
                        <span>No. 1 Platform for Law</span>
                    </div>
                    <h1 className={styles.title}>
                        Understand Any Contract in <br />
                        <span className={styles.highlight}>Simple Language</span>
                    </h1>
                    <p className={styles.subtitle}>
                        Asaan Law is your ultimate AI legal suite. Whether you need to analyze complex contracts, generate a Consumer Protection Notice, or ask direct questions about the Pakistan Penal Code, we've got you covered.
                    </p>
                    <div className={styles.ctaWrapper}>
                        <Link to="/analyze" className={styles.btnPrimary}>
                            <FileSearch size={20} />
                            Upload Contract
                        </Link>
                        <Link to="/chat" className={styles.btnSecondary}>
                            <MessageSquare size={20} />
                            Ask Legal Q's
                        </Link>
                    </div>
                </motion.div>

                {/* Right Side: Orbital Graphic */}
                <motion.div
                    className={styles.graphicSection}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
                >
                    <div className={styles.orbitalCircleBase}>
                        <div className={styles.orbitalDashedRing}>
                            <motion.div className={styles.orbitNode} style={{ top: '5%', left: '15%' }} animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 4 }}><Scale size={24} /></motion.div>
                            <motion.div className={styles.orbitNode} style={{ top: '45%', left: '-8%' }} animate={{ y: [0, 10, 0] }} transition={{ repeat: Infinity, duration: 5 }}><ShieldCheck size={24} /></motion.div>
                            <motion.div className={styles.orbitNode} style={{ bottom: '10%', left: '10%' }} animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 3.5 }}><FileText size={24} /></motion.div>
                        </div>
                        <div className={styles.innerGradientCircle}>
                            <div className={styles.heroGlowIcon}>
                                <Gavel size={180} color="#059669" strokeWidth={1} />
                            </div>
                            <div className={styles.floatingCard}>
                                <div className={styles.iconBox}><CheckCircle size={20} /></div>
                                <div>
                                    <strong>+500k</strong>
                                    <span>Terms simplified</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Optional modern features section */}
            <div className={styles.featuresSection}>
                <motion.div className={styles.featureCard} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.4 }}>
                    <div className={styles.iconWrapper}><Zap size={28} /></div>
                    <div>
                        <h3>Instant Meaning</h3>
                        <p>We convert confusing jargon into simple, everyday terms.</p>
                    </div>
                </motion.div>
                <motion.div className={styles.featureCard} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.5 }}>
                    <div className={styles.iconWrapperDanger}><ShieldCheck size={28} /></div>
                    <div>
                        <h3>Highlight Red Flags</h3>
                        <p>We find risky clauses standard to Pakistan law automatically.</p>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Landing;
