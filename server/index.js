const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');
const { generateCertificatePDF } = require('./services/certificateGenerator');
const { issueCertificateOnBlockchain, verifyCertificateOnBlockchain } = require('./services/blockchainService');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Ensure directories exist
const certDir = path.join(__dirname, 'public', 'certificates');
if (!fs.existsSync(certDir)) {
  fs.mkdirSync(certDir, { recursive: true });
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Certificate Generator API is running' });
});

// Generate certificate endpoint
app.post('/api/certificates/generate', async (req, res) => {
  try {
    const { recipientName, courseName, issuerName, issueDate } = req.body;

    if (!recipientName || !courseName || !issuerName) {
      return res.status(400).json({ 
        error: 'Missing required fields: recipientName, courseName, issuerName' 
      });
    }

    // Generate unique certificate ID
    const certificateId = `CERT-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
    
    // Generate certificate hash
    const certificateData = {
      certificateId,
      recipientName,
      courseName,
      issuerName,
      issueDate: issueDate || new Date().toISOString()
    };
    
    const certificateHash = crypto
      .createHash('sha256')
      .update(JSON.stringify(certificateData))
      .digest('hex');

    // Generate PDF certificate
    const pdfPath = await generateCertificatePDF(certificateData);

    // Issue certificate on blockchain
    try {
      await issueCertificateOnBlockchain({
        certificateId,
        recipientName,
        courseName,
        issuerName,
        issueDate: new Date(certificateData.issueDate).getTime() / 1000,
        certificateHash
      });
    } catch (blockchainError) {
      console.error('Blockchain error:', blockchainError);
      // Continue even if blockchain fails - certificate PDF is still generated
    }

    res.json({
      success: true,
      certificate: {
        ...certificateData,
        certificateHash,
        pdfUrl: `/certificates/${path.basename(pdfPath)}`,
        certificateId
      }
    });
  } catch (error) {
    console.error('Error generating certificate:', error);
    res.status(500).json({ error: 'Failed to generate certificate', details: error.message });
  }
});

// Verify certificate endpoint
app.post('/api/certificates/verify', async (req, res) => {
  try {
    const { certificateId, certificateHash } = req.body;

    if (!certificateId || !certificateHash) {
      return res.status(400).json({ 
        error: 'Missing required fields: certificateId, certificateHash' 
      });
    }

    // Verify on blockchain
    const isValid = await verifyCertificateOnBlockchain(certificateId, certificateHash);

    res.json({
      success: true,
      isValid,
      certificateId,
      message: isValid 
        ? 'Certificate is valid and verified on blockchain' 
        : 'Certificate verification failed'
    });
  } catch (error) {
    console.error('Error verifying certificate:', error);
    res.status(500).json({ error: 'Failed to verify certificate', details: error.message });
  }
});

// Get certificate info endpoint
app.get('/api/certificates/:certificateId', async (req, res) => {
  try {
    const { certificateId } = req.params;
    
    // This would typically fetch from blockchain
    // For now, return a placeholder
    res.json({
      message: 'Use verify endpoint to check certificate validity',
      certificateId
    });
  } catch (error) {
    console.error('Error fetching certificate:', error);
    res.status(500).json({ error: 'Failed to fetch certificate', details: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log('Make sure Hardhat node is running for blockchain functionality');
});

