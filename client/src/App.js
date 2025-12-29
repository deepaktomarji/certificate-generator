import React, { useState } from 'react';
import './App.css';
import CertificateForm from './components/CertificateForm';
import VerificationForm from './components/VerificationForm';

function App() {
  const [activeTab, setActiveTab] = useState('generate');

  return (
    <div className="App">
      <header className="App-header">
        <h1>🎓 Certificate Generator</h1>
        <p>Blockchain-Verified Certificates</p>
      </header>

      <div className="container">
        <div className="tabs">
          <button
            className={`tab ${activeTab === 'generate' ? 'active' : ''}`}
            onClick={() => setActiveTab('generate')}
          >
            Generate Certificate
          </button>
          <button
            className={`tab ${activeTab === 'verify' ? 'active' : ''}`}
            onClick={() => setActiveTab('verify')}
          >
            Verify Certificate
          </button>
        </div>

        <div className="tab-content">
          {activeTab === 'generate' ? (
            <CertificateForm />
          ) : (
            <VerificationForm />
          )}
        </div>
      </div>

      <footer className="App-footer">
        <p>Powered by Ethereum Blockchain</p>
      </footer>
    </div>
  );
}

export default App;

