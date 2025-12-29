import React, { useState } from 'react';
import axios from 'axios';
import './CertificateForm.css';

function CertificateForm() {
  const [formData, setFormData] = useState({
    recipientName: '',
    courseName: '',
    issuerName: '',
    issueDate: new Date().toISOString().split('T')[0]
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await axios.post('/api/certificates/generate', formData);
      setResult(response.data.certificate);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to generate certificate');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="certificate-form">
      <h2>Generate New Certificate</h2>
      <p className="form-description">
        Fill in the details below to generate a blockchain-verified certificate
      </p>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="recipientName">Recipient Name *</label>
          <input
            type="text"
            id="recipientName"
            name="recipientName"
            value={formData.recipientName}
            onChange={handleChange}
            required
            placeholder="Enter recipient's full name"
          />
        </div>

        <div className="form-group">
          <label htmlFor="courseName">Course Name *</label>
          <input
            type="text"
            id="courseName"
            name="courseName"
            value={formData.courseName}
            onChange={handleChange}
            required
            placeholder="Enter course or achievement name"
          />
        </div>

        <div className="form-group">
          <label htmlFor="issuerName">Issuer Name *</label>
          <input
            type="text"
            id="issuerName"
            name="issuerName"
            value={formData.issuerName}
            onChange={handleChange}
            required
            placeholder="Enter issuer organization name"
          />
        </div>

        <div className="form-group">
          <label htmlFor="issueDate">Issue Date</label>
          <input
            type="date"
            id="issueDate"
            name="issueDate"
            value={formData.issueDate}
            onChange={handleChange}
          />
        </div>

        <button type="submit" className="submit-btn" disabled={loading}>
          {loading ? 'Generating...' : 'Generate Certificate'}
        </button>
      </form>

      {error && (
        <div className="error-message">
          <strong>Error:</strong> {error}
        </div>
      )}

      {result && (
        <div className="success-message">
          <h3>✅ Certificate Generated Successfully!</h3>
          <div className="certificate-info">
            <p><strong>Certificate ID:</strong> {result.certificateId}</p>
            <p><strong>Recipient:</strong> {result.recipientName}</p>
            <p><strong>Course:</strong> {result.courseName}</p>
            <p><strong>Hash:</strong> <code>{result.certificateHash}</code></p>
          </div>
          <div className="certificate-actions">
            <a
              href={`http://localhost:5000${result.pdfUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="download-btn"
            >
              📄 Download PDF Certificate
            </a>
            <button
              onClick={() => navigator.clipboard.writeText(result.certificateId)}
              className="copy-btn"
            >
              📋 Copy Certificate ID
            </button>
          </div>
          <p className="blockchain-note">
            🔗 This certificate has been registered on the blockchain
          </p>
        </div>
      )}
    </div>
  );
}

export default CertificateForm;

