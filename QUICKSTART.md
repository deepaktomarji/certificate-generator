# Quick Start Guide

## Prerequisites
- Node.js v16+ installed
- npm or yarn installed

## Step-by-Step Setup

### 1. Install All Dependencies

```bash
# Install root dependencies
npm install

# Install contract dependencies
cd contracts && npm install && cd ..

# Install server dependencies  
cd server && npm install && cd ..

# Install client dependencies
cd client && npm install && cd ..
```

### 2. Start Local Blockchain

Open Terminal 1:
```bash
cd contracts
npx hardhat node
```
Keep this terminal running! This starts your local Ethereum blockchain.

### 3. Deploy Smart Contract

Open Terminal 2:
```bash
cd contracts
npx hardhat run scripts/deploy.js --network localhost
```

You should see output like:
```
CertificateRegistry deployed to: 0x5FbDB2315678afecb367f032d93F642f64180aa3
Deployment info saved to server/config/contract-address.json
```

### 4. Start Backend Server

Open Terminal 3:
```bash
cd server
npm run dev
```

Server will start on `http://localhost:5000`

### 5. Start Frontend

Open Terminal 4:
```bash
cd client
npm start
```

Frontend will open automatically at `http://localhost:3000`

## Using the Application

1. **Generate Certificate**:
   - Fill in recipient name, course name, and issuer name
   - Click "Generate Certificate"
   - Download the PDF and save the Certificate ID and Hash

2. **Verify Certificate**:
   - Switch to "Verify Certificate" tab
   - Enter Certificate ID and Hash
   - Click "Verify Certificate" to check blockchain

## Troubleshooting

- **"Contract not initialized"**: Make sure Hardhat node is running and contract is deployed
- **Port already in use**: Change PORT in server/.env or kill the process using the port
- **Module not found**: Run `npm install` in the respective directory

## Next Steps

- Read the full README.md for detailed documentation
- Customize certificate design in `server/services/certificateGenerator.js`
- Deploy to testnet (Sepolia) for production testing

