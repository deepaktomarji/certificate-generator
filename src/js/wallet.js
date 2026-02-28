/**
 * Wallet Helper Functions
 * Encapsulates Web3 and MetaMask interactions
 */

let web3Instance = null;
let walletProvider = null;

/**
 * Initialize Web3 connection
 */
async function initWeb3() {
    if (typeof window.ethereum === 'undefined') {
        console.error('MetaMask not installed');
        return false;
    }
    try {
        walletProvider = window.ethereum;
        web3Instance = new Web3(window.ethereum);
        return true;
    } catch (error) {
        console.error('Web3 initialization failed:', error);
        return false;
    }
}

/**
 * Get connected account
 */
async function getAccount() {
    if (!web3Instance) await initWeb3();
    try {
        const accounts = await web3Instance.eth.getAccounts();
        return accounts[0] || null;
    } catch (error) {
        console.error('Failed to get account:', error);
        return null;
    }
}

/**
 * Get account balance in wei, return in ETH
 */
async function getBalance(account) {
    if (!web3Instance) await initWeb3();
    try {
        const balanceWei = await web3Instance.eth.getBalance(account);
        return web3Instance.utils.fromWei(balanceWei, 'ether');
    } catch (error) {
        console.error('Failed to get balance:', error);
        return '0';
    }
}

/**
 * Get current network ID
 */
async function getNetworkId() {
    if (!web3Instance) await initWeb3();
    try {
        return await web3Instance.eth.net.getId();
    } catch (error) {
        console.error('Failed to get network ID:', error);
        return null;
    }
}

/**
 * Format address for display (first 6 + last 4 chars)
 */
function formatAddress(address) {
    if (!address || address.length < 10) return address;
    return address.substring(0, 6) + '...' + address.substring(address.length - 4);
}

/**
 * Verify address is valid Ethereum address
 */
function isValidAddress(address) {
    return /^0x[a-fA-F0-9]{40}$/.test(address);
}
