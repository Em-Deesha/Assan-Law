import { NavLink } from 'react-router-dom';
import { Home, MessageSquare, FileSearch, Scale, Gavel } from 'lucide-react';
import styles from './Sidebar.module.css';

const Sidebar = () => {
    return (
        <>
            <aside className={styles.sidebar}>
                <div className={styles.brand}>
                    <Scale className={styles.logoIcon} size={32} />
                    <div>
                        <span className={styles.brandName}>Asaan Law</span>
                        <span className={styles.brandTag}>AI Assistant</span>
                    </div>
                </div>

                <div className={styles.navLinks}>
                    <NavLink to="/" className={({ isActive }) => isActive ? `${styles.link} ${styles.active}` : styles.link} end>
                        <Home size={20} />
                        <span>Dashboard</span>
                    </NavLink>
                    <NavLink to="/chat" className={({ isActive }) => isActive ? `${styles.link} ${styles.active}` : styles.link}>
                        <MessageSquare size={20} />
                        <span>Rights Q&A</span>
                    </NavLink>
                    <NavLink to="/analyze" className={({ isActive }) => isActive ? `${styles.link} ${styles.active}` : styles.link}>
                        <FileSearch size={20} />
                        <span>Contract Analyzer</span>
                    </NavLink>
                    <NavLink to="/consumer-notice" className={({ isActive }) => isActive ? `${styles.link} ${styles.active}` : styles.link}>
                        <Gavel size={20} />
                        <span>Notice Generator</span>
                    </NavLink>
                </div>
            </aside>

            {/* Mobile Bottom Navigation */}
            <nav className={styles.mobileNav}>
                <NavLink to="/" className={({ isActive }) => isActive ? `${styles.mobileLink} ${styles.active}` : styles.mobileLink} end>
                    <Home size={22} />
                </NavLink>
                <NavLink to="/chat" className={({ isActive }) => isActive ? `${styles.mobileLink} ${styles.active}` : styles.mobileLink}>
                    <MessageSquare size={22} />
                </NavLink>
                <NavLink to="/analyze" className={({ isActive }) => isActive ? `${styles.mobileLink} ${styles.active}` : styles.mobileLink}>
                    <FileSearch size={22} />
                </NavLink>
                <NavLink to="/consumer-notice" className={({ isActive }) => isActive ? `${styles.mobileLink} ${styles.active}` : styles.mobileLink}>
                    <Gavel size={22} />
                </NavLink>
            </nav>
        </>
    );
};

export default Sidebar;
