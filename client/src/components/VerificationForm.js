import React, { useState } from 'react';
import axios from 'axios';
import './VerificationForm.css';

function VerificationForm() {
  const [formData, setFormData] = useState({
    certificateId: '',
    certificateHash: ''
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
      const response = await axios.post('/api/certificates/verify', formData);
      setResult(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to verify certificate');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="verification-form">
      <h2>Verify Certificate</h2>
      <p className="form-description">
        Enter the certificate ID and hash to verify its authenticity on the blockchain
      </p>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="certificateId">Certificate ID *</label>
          <input
            type="text"
            id="certificateId"
            name="certificateId"
            value={formData.certificateId}
            onChange={handleChange}
            required
            placeholder="e.g., CERT-1234567890-abc123"
          />
        </div>

        <div className="form-group">
          <label htmlFor="certificateHash">Certificate Hash *</label>
          <input
            type="text"
            id="certificateHash"
            name="certificateHash"
            value={formData.certificateHash}
            onChange={handleChange}
            required
            placeholder="SHA-256 hash of the certificate"
          />
        </div>

        <button type="submit" className="submit-btn" disabled={loading}>
          {loading ? 'Verifying...' : 'Verify Certificate'}
        </button>
      </form>

      {error && (
        <div className="error-message">
          <strong>Error:</strong> {error}
        </div>
      )}

      {result && (
        <div className={`verification-result ${result.isValid ? 'valid' : 'invalid'}`}>
          {result.isValid ? (
            <>
              <div className="result-icon">✅</div>
              <h3>Certificate Verified</h3>
              <p className="result-message">{result.message}</p>
              <div className="certificate-details">
                <p><strong>Certificate ID:</strong> {result.certificateId}</p>
                <p className="blockchain-confirmed">
                  🔗 Confirmed on blockchain
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="result-icon">❌</div>
              <h3>Verification Failed</h3>
              <p className="result-message">{result.message}</p>
              <div className="certificate-details">
                <p><strong>Certificate ID:</strong> {result.certificateId}</p>
                <p className="warning">
                  ⚠️ This certificate could not be verified on the blockchain
                </p>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default VerificationForm;

