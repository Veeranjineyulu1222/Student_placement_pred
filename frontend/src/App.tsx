import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import PlacementPredictor from './pages/PlacementPredictor';
import SalaryPredictor from './pages/SalaryPredictor';
import AboutModel from './pages/AboutModel';
import { useDarkMode } from './hooks/useDarkMode';
import type { HistoryItem } from './components/PredictionHistory';

export default function App() {
  const { isDark, toggleTheme } = useDarkMode();
  
  // Shared session history state
  const [history, setHistory] = useState<HistoryItem[]>([]);

  const addHistoryItem = (item: HistoryItem) => {
    setHistory(prev => [item, ...prev]);
  };

  const clearHistory = () => {
    setHistory([]);
  };

  return (
    <Router>
      <div className="flex flex-col min-h-screen">
        {/* Navbar */}
        <Navbar isDark={isDark} toggleTheme={toggleTheme} />

        {/* Main Workspace content */}
        <main className="flex-grow bg-slate-50/50 dark:bg-slate-950/45">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/dashboard" element={<Home />} />
            <Route
              path="/placement"
              element={
                <PlacementPredictor
                  history={history}
                  addHistoryItem={addHistoryItem}
                  clearHistory={clearHistory}
                />
              }
            />
            <Route
              path="/salary"
              element={
                <SalaryPredictor
                  history={history}
                  addHistoryItem={addHistoryItem}
                  clearHistory={clearHistory}
                />
              }
            />
            <Route path="/about" element={<AboutModel />} />
          </Routes>
        </main>

        {/* Footer */}
        <Footer />
      </div>
    </Router>
  );
}
