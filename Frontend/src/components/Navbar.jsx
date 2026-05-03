import { Link } from 'react-router-dom';
import { Scale } from 'lucide-react';
import styles from './Navbar.module.css';

const Navbar = () => {
    return (
        <nav className={styles.navbar}>
            <div className={`container ${styles.navContainer}`}>
                <Link to="/" className={styles.brand}>
                    <Scale className={styles.logoIcon} size={28} />
                    <span className={styles.brandName}>Asaan Law</span>
                    <span className={styles.brandTag}>| AI Legal Assistant</span>
                </Link>

                <div className={styles.navLinks}>
                    <Link to="/chat" className="btn-secondary" style={{ marginRight: '12px' }}>
                        Ask Legal Q's
                    </Link>
                    <Link to="/consumer-notice" className="btn-secondary" style={{ marginRight: '12px', borderColor: '#f59e0b', color: '#b45309' }}>
                        Sue Shopkeeper
                    </Link>
                    <Link to="/analyze" className="btn-primary">
                        Analyze Contract
                    </Link>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
