import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Landing from './pages/Landing';
import Analyzer from './pages/Analyzer';
import Results from './pages/Results';
import Chat from './pages/Chat';
import NoticeGenerator from './pages/NoticeGenerator';

function App() {
  return (
    <Router>
      <div className="layout-wrapper">
        <Sidebar />
        <main className="layout-main container">
          <div className="app-content">
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/analyze" element={<Analyzer />} />
              <Route path="/results" element={<Results />} />
              <Route path="/chat" element={<Chat />} />
              <Route path="/consumer-notice" element={<NoticeGenerator />} />
            </Routes>
          </div>
        </main>
      </div>
    </Router>
  );
}

export default App;
