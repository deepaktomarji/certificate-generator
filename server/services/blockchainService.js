const { ethers } = require('ethers');
const fs = require('fs');
const path = require('path');

let contract = null;
let provider = null;
let signer = null;

// Initialize blockchain connection
function initializeBlockchain() {
  try {
    // Try to load contract address from deployment
    const contractAddressPath = path.join(__dirname, '..', 'config', 'contract-address.json');
    let contractAddress = null;

    if (fs.existsSync(contractAddressPath)) {
      const deploymentInfo = JSON.parse(fs.readFileSync(contractAddressPath, 'utf8'));
      contractAddress = deploymentInfo.address;
    }

    // Use environment variables or defaults
    const rpcUrl = process.env.RPC_URL || 'http://127.0.0.1:8545';
    const privateKey = process.env.PRIVATE_KEY || '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80'; // Hardhat default

    // Connect to local Hardhat node or specified network
    provider = new ethers.JsonRpcProvider(rpcUrl);
    signer = new ethers.Wallet(privateKey, provider);

    // Contract ABI (simplified - in production, load from artifacts)
    const contractABI = [
      "function issueCertificate(string memory _certificateId, string memory _recipientName, string memory _courseName, string memory _issuerName, uint256 _issueDate, string memory _certificateHash) public",
      "function verifyCertificate(string memory _certificateId, string memory _certificateHash) public view returns (bool)",
      "function getCertificate(string memory _certificateId) public view returns (string memory recipientName, string memory courseName, string memory issuerName, uint256 issueDate, string memory certificateHash, bool exists)",
      "event CertificateIssued(string indexed certificateId, string recipientName, string courseName, string issuerName, uint256 issueDate, string certificateHash)"
    ];

    if (contractAddress) {
      contract = new ethers.Contract(contractAddress, contractABI, signer);
      console.log(`Connected to CertificateRegistry at ${contractAddress}`);
    } else {
      console.warn('Contract address not found. Please deploy the contract first.');
      console.warn('Run: cd contracts && npx hardhat run scripts/deploy.js');
    }
  } catch (error) {
    console.error('Error initializing blockchain connection:', error);
    console.warn('Blockchain features will be disabled. Make sure Hardhat node is running.');
  }
}

// Issue certificate on blockchain
async function issueCertificateOnBlockchain(certificateData) {
  if (!contract) {
    console.warn('Contract not initialized. Skipping blockchain transaction.');
    return;
  }

  try {
    const {
      certificateId,
      recipientName,
      courseName,
      issuerName,
      issueDate,
      certificateHash
    } = certificateData;

    const tx = await contract.issueCertificate(
      certificateId,
      recipientName,
      courseName,
      issuerName,
      issueDate,
      certificateHash
    );

    console.log(`Transaction sent: ${tx.hash}`);
    await tx.wait();
    console.log(`Certificate ${certificateId} issued on blockchain`);
    
    return tx.hash;
  } catch (error) {
    console.error('Error issuing certificate on blockchain:', error);
    throw error;
  }
}

// Verify certificate on blockchain
async function verifyCertificateOnBlockchain(certificateId, certificateHash) {
  if (!contract) {
    console.warn('Contract not initialized. Cannot verify certificate.');
    return false;
  }

  try {
    const isValid = await contract.verifyCertificate(certificateId, certificateHash);
    return isValid;
  } catch (error) {
    console.error('Error verifying certificate on blockchain:', error);
    return false;
  }
}

// Get certificate from blockchain
async function getCertificateFromBlockchain(certificateId) {
  if (!contract) {
    console.warn('Contract not initialized. Cannot fetch certificate.');
    return null;
  }

  try {
    const certificate = await contract.getCertificate(certificateId);
    return {
      recipientName: certificate[0],
      courseName: certificate[1],
      issuerName: certificate[2],
      issueDate: new Date(Number(certificate[3]) * 1000).toISOString(),
      certificateHash: certificate[4],
      exists: certificate[5]
    };
  } catch (error) {
    console.error('Error fetching certificate from blockchain:', error);
    return null;
  }
}

// Initialize on module load
initializeBlockchain();

module.exports = {
  issueCertificateOnBlockchain,
  verifyCertificateOnBlockchain,
  getCertificateFromBlockchain,
  initializeBlockchain
};

