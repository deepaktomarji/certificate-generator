# Certificate Generator with Blockchain Verification

A full-stack application for generating and verifying certificates using blockchain technology. Certificates are stored on the Ethereum blockchain (or Hardhat local network) for tamper-proof verification.

## Features

- 🎓 **Generate Certificates**: Create beautiful PDF certificates with custom details
- 🔗 **Blockchain Verification**: Store certificate hashes on the blockchain for verification
- ✅ **Verify Certificates**: Check certificate authenticity using blockchain
- 📄 **PDF Generation**: Automatically generate professional PDF certificates
- 🌐 **Web Interface**: Modern React-based user interface

## Tech Stack

- **Frontend**: React.js
- **Backend**: Node.js + Express
- **Blockchain**: Solidity + Hardhat + Ethers.js
- **PDF Generation**: PDFKit

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- MetaMask (optional, for production blockchain networks)

## Installation

1. **Clone the repository** (or navigate to the project directory)

2. **Install root dependencies**:
```bash
npm install
```

3. **Install contract dependencies**:
```bash
cd contracts
npm install
```

4. **Install server dependencies**:
```bash
cd ../server
npm install
```

5. **Install client dependencies**:
```bash
cd ../client
npm install
```

## Setup and Running

### 1. Start Hardhat Local Blockchain

In a terminal, navigate to the contracts directory and start a local Hardhat node:

```bash
cd contracts
npx hardhat node
```

Keep this terminal running. This starts a local Ethereum blockchain on `http://127.0.0.1:8545`.

### 2. Deploy Smart Contract

In a new terminal, deploy the CertificateRegistry contract:

```bash
cd contracts
npx hardhat run scripts/deploy.js --network localhost
```

This will deploy the contract and save the address to `server/config/contract-address.json`.

### 3. Start Backend Server

In a new terminal:

```bash
cd server
npm run dev
```

The server will run on `http://localhost:5000`.

### 4. Start Frontend

In a new terminal:

```bash
cd client
npm start
```

The frontend will open at `http://localhost:3000`.

## Usage

### Generating a Certificate

1. Open the web application at `http://localhost:3000`
2. Fill in the certificate details:
   - Recipient Name
   - Course Name
   - Issuer Name
   - Issue Date (optional, defaults to today)
3. Click "Generate Certificate"
4. Download the PDF certificate
5. Save the Certificate ID and Hash for verification

### Verifying a Certificate

1. Switch to the "Verify Certificate" tab
2. Enter the Certificate ID and Hash
3. Click "Verify Certificate"
4. The system will check the blockchain to confirm authenticity

## Project Structure

```
certificate-generator/
├── contracts/          # Solidity smart contracts
│   ├── contracts/
│   │   └── CertificateRegistry.sol
│   ├── scripts/
│   │   └── deploy.js
│   └── hardhat.config.js
├── server/            # Backend API
│   ├── services/
│   │   ├── certificateGenerator.js
│   │   └── blockchainService.js
│   ├── config/
│   └── index.js
├── client/           # React frontend
│   ├── src/
│   │   ├── components/
│   │   ├── App.js
│   │   └── index.js
│   └── public/
└── README.md
```

## Smart Contract

The `CertificateRegistry` contract provides:

- `issueCertificate()`: Store certificate data on blockchain
- `verifyCertificate()`: Verify certificate hash matches blockchain record
- `getCertificate()`: Retrieve certificate details from blockchain

## Environment Variables

Create a `.env` file in the `server` directory (optional for local development):

```
RPC_URL=http://127.0.0.1:8545
PRIVATE_KEY=your_private_key_here
```

For production, use environment variables for:
- RPC URL (Infura, Alchemy, etc.)
- Private key (keep secure!)

## Production Deployment

### Deploying to Testnet (Sepolia)

1. Update `contracts/hardhat.config.js` with your Sepolia RPC URL
2. Add your private key to `.env`
3. Deploy:
```bash
cd contracts
npx hardhat run scripts/deploy.js --network sepolia
```

### Deploying Frontend

Build the React app:
```bash
cd client
npm run build
```

Deploy the `build` folder to your hosting service (Vercel, Netlify, etc.).

## Security Notes

- Never commit private keys or `.env` files
- Use environment variables for sensitive data
- In production, use a secure wallet management solution
- Consider using a multisig wallet for contract ownership

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

# certificate-generator
# certificate-generator
