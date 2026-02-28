/**
 * Smart Contract Interaction Functions
 * Handles GreenToken contract calls
 */

const GreenTokenABI = [
    {
        "constant": true,
        "inputs": [{"name": "_owner", "type": "address"}],
        "name": "balanceOf",
        "outputs": [{"name": "balance", "type": "uint256"}],
        "type": "function"
    },
    {
        "constant": false,
        "inputs": [{"name": "_to", "type": "address"}, {"name": "_value", "type": "uint256"}],
        "name": "transfer",
        "outputs": [{"name": "", "type": "bool"}],
        "type": "function"
    }
];

// BNB Chain GreenToken contract address
const CONTRACT_ADDRESS = '0xf9d010065eef1f60d307ec5d26bf1a55f5c5a836';

let contractInstance = null;

/**
 * Initialize contract instance
 */
async function initContract() {
    if (!web3Instance) await initWeb3();
    if (!isValidAddress(CONTRACT_ADDRESS)) {
        console.warn('Contract address not set');
        return false;
    }
    try {
        contractInstance = new web3Instance.eth.Contract(GreenTokenABI, CONTRACT_ADDRESS);
        return true;
    } catch (error) {
        console.error('Contract initialization failed:', error);
        return false;
    }
}

/**
 * Get GRN token balance for an account
 */
async function getTokenBalance(account) {
    if (!contractInstance) await initContract();
    try {
        const balance = await contractInstance.methods.balanceOf(account).call();
        return web3Instance.utils.fromWei(balance, 'ether');
    } catch (error) {
        console.error('Failed to get token balance:', error);
        return '0';
    }
}

/**
 * Send tree planting reward (mock for now)
 */
async function sendTreeReward(toAddress, amountGRN) {
    if (!contractInstance) await initContract();
    if (!isValidAddress(toAddress)) throw new Error('Invalid address');
    
    try {
        const account = await getAccount();
        const amountWei = web3Instance.utils.toWei(amountGRN, 'ether');
        
        const tx = await contractInstance.methods.transfer(toAddress, amountWei).send({ from: account });
        return tx.transactionHash;
    } catch (error) {
        console.error('Failed to send reward:', error);
        throw error;
    }
}
