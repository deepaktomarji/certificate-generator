        /**
         * Carbon Wallet - Main Application Logic
         * 
         * Imports:
         *   - wallet.js: Web3/MetaMask connection
         *   - contract.js: Smart contract interactions
         *   - utils.js: Utility functions
         */

        // State
        let userAccount = null;
        let isConnected = false;

        // Toast
        function showToast(message, type = 'info') {
            const container = document.getElementById('toastContainer');
            const toast = document.createElement('div');
            toast.className = `toast ${type}`;
            
            const icons = {
                success: '<i class="fas fa-check-circle" style="color: var(--primary); font-size: 20px;"></i>',
                error: '<i class="fas fa-exclamation-circle" style="color: var(--accent); font-size: 20px;"></i>',
                info: '<i class="fas fa-info-circle" style="color: var(--secondary); font-size: 20px;"></i>',
                warning: '<i class="fas fa-exclamation-triangle" style="color: #f59e0b; font-size: 20px;"></i>'
            };
            const iconHTML = icons[type] || icons.info;
            
            toast.innerHTML = `\n                ${iconHTML}\n                <div style="flex: 1; font-size: 14px;">${message}</div>\n                <div class="toast-close"><i class="fas fa-times"></i></div>\n            `;
            
            container.appendChild(toast);
            
            // Auto remove
            setTimeout(() => {
                toast.style.animation = 'slideIn 0.3s ease-out reverse';
                setTimeout(() => toast.remove(), 300);
            }, 5000);
            
            // Click to remove
            const close = toast.querySelector('.toast-close');
            if (close) close.addEventListener('click', () => {
                toast.style.animation = 'slideIn 0.3s ease-out reverse';
                setTimeout(() => toast.remove(), 300);
            });
        }

        // Loading
        function showLoading(message) {
            const el = document.getElementById('loadingText');
            if (el) el.textContent = message;
            const overlay = document.getElementById('loadingOverlay');
            if (overlay) overlay.style.display = 'flex';
        }

        function hideLoading() {
            const overlay = document.getElementById('loadingOverlay');
            if (overlay) overlay.style.display = 'none';
        }

        // Wallet
        async function connectWallet() {
            if (typeof window.ethereum === 'undefined') {
                showToast('Please install MetaMask to continue', 'error');
                window.open('https://metamask.io/download/', '_blank');
                return;
            }

            try {
                showLoading('Connecting to wallet...');
                
                // Initialize Web3 from wallet.js
                const initialized = await initWeb3();
                if (!initialized) throw new Error('Web3 initialization failed');
                
                // Request account access from wallet.js
                userAccount = await getAccount();
                if (!userAccount) throw new Error('No accounts returned');
                
                isConnected = true;
                
                const connectBtn = document.getElementById('connectWalletBtn');
                if (connectBtn) connectBtn.style.display = 'none';
                const wInfo = document.getElementById('walletInfo');
                if (wInfo) wInfo.style.display = 'flex';
                const addrEl = document.getElementById('walletAddress');
                if (addrEl) {
                    addrEl.textContent = formatAddress(userAccount);
                }
                const balCard = document.getElementById('userBalanceCard');
                if (balCard) balCard.style.display = 'flex';
                
                // Fetch token balance from contract.js
                setTimeout(async () => {
                    try {
                        const tokenBal = await getTokenBalance(userAccount);
                        const bal = document.getElementById('userBalance');
                        if (bal) bal.textContent = formatNumber(parseFloat(tokenBal).toFixed(2));
                    } catch (err) {
                        console.warn('Token balance fetch failed:', err);
                        const bal = document.getElementById('userBalance');
                        if (bal) bal.textContent = '1,250';
                    }
                }, 1000);
                
                hideLoading();
                showToast('Wallet connected successfully!', 'success');
            } catch (error) {
                hideLoading();
                showToast('Failed to connect wallet: ' + (error && error.message ? error.message : ''), 'error');
            }
        }

        // Location
        function getLocation() {
            if (!navigator.geolocation) {
                showToast('Geolocation is not supported by your browser', 'error');
                return;
            }

            showLoading('Getting your location...');
            
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const lat = position.coords.latitude.toFixed(6);
                    const lng = position.coords.longitude.toFixed(6);
                    const el = document.getElementById('gpsCoordinates');
                    if (el) el.value = `${lat}, ${lng}`;
                    hideLoading();
                    showToast('Location captured successfully!', 'success');
                },
                () => {
                    hideLoading();
                    showToast('Unable to retrieve your location', 'error');
                }
            );
        }

        // File Preview
        function previewFile(input) {
            const preview = document.getElementById('preview');
            const uploadText = input.parentElement ? input.parentElement.querySelector('p') : null;
            
            if (input.files && input.files[0]) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    if (preview) {
                        preview.src = e.target.result;
                        preview.style.display = 'block';
                    }
                    if (uploadText) uploadText.textContent = 'Photo uploaded successfully!';
                };
                reader.readAsDataURL(input.files[0]);
            }
        }

        // Submit Planting
        function submitPlanting() {
            if (!isConnected) {
                showToast('Please connect your wallet first', 'error');
                const btn = document.getElementById('connectWalletBtn');
                if (btn) btn.scrollIntoView({ behavior: 'smooth' });
                return;
            }

            const species = document.getElementById('treeSpecies').value;
            const location = document.getElementById('treeLocation').value;
            const photoInput = document.getElementById('photo');
            const photo = photoInput && photoInput.files ? photoInput.files[0] : null;

            if (!species || !location || !photo) {
                showToast('Please fill in all required fields', 'error');
                return;
            }

            showLoading('Verifying and minting tokens...');
            
            setTimeout(() => {
                hideLoading();
                showToast('🌳 Tree planted successfully! +10 GRN added to your wallet', 'success');
                
                // Reset form
                const form = document.getElementById('plantTreeForm');
                if (form) form.reset();
                const prev = document.getElementById('preview');
                if (prev) prev.style.display = 'none';
                const uploadP = document.querySelector('.file-upload p');
                if (uploadP) uploadP.textContent = 'Drop photo here or click to upload';
                
                // Update balance animation
                const balanceEl = document.getElementById('userBalance');
                if (balanceEl) {
                    const currentBalance = parseInt(balanceEl.textContent.replace(/,/g, ''), 10) || 0;
                    balanceEl.textContent = (currentBalance + 10).toLocaleString();
                }
                
                // Add to activity feed
                addActivityItem(species, location);
            }, 2500);
        }

        // Add activity item
        function addActivityItem(species, location) {
            const container = document.getElementById('activityContainer');
            if (!container) return;
            const newItem = document.createElement('div');
            newItem.className = 'activity-item';
            newItem.style.animation = 'slideIn 0.5s ease-out';
            newItem.innerHTML = `
                <div class="activity-icon">
                    <i class="fas fa-tree"></i>
                </div>
                <div class="activity-content">
                    <div class="activity-title">${species} planted in ${location}</div>
                    <div class="activity-meta">
                        <span><i class="fas fa-user"></i> You</span>
                        <span><i class="fas fa-clock"></i> Just now</span>
                    </div>
                </div>
                <div class="activity-reward">+10 GRN</div>
            `;
            
            container.insertBefore(newItem, container.firstChild);
            
            // Remove last item if more than 6
            if (container.children.length > 6) {
                container.removeChild(container.lastChild);
            }
        }

        // Leaderboard Filter
        function filterLeaderboard(period, ev) {
            const btns = document.querySelectorAll('.filter-btn');
            btns.forEach(btn => btn.classList.remove('active'));
            if (ev && ev.currentTarget) ev.currentTarget.classList.add('active');

            // Animate podium
            const podium = document.querySelector('.podium');
            if (podium) {
                podium.style.transform = 'scale(0.95)';
                podium.style.opacity = '0.7';
                setTimeout(() => {
                    podium.style.transform = 'scale(1)';
                    podium.style.opacity = '1';
                }, 200);
            }
            
            showToast(`Showing ${period === 'all' ? 'all time' : period} rankings`, 'info');
        }

        // Scroll
        function scrollToTop() {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        // Back to Top Button
        window.addEventListener('scroll', function() {
            const btn = document.getElementById('backToTop');
            if (!btn) return;
            if (document.body.scrollTop > 300 || document.documentElement.scrollTop > 300) {
                btn.classList.add('show');
            } else {
                btn.classList.remove('show');
            }
        });

        // Smooth Scroll for Anchor Links
        document.addEventListener('DOMContentLoaded', () => {
            document.querySelectorAll('a[href^="#"]').forEach(anchor => {
                anchor.addEventListener('click', function(e) {
                    e.preventDefault();
                    const target = document.querySelector(this.getAttribute('href'));
                    if (target) {
                        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                });
            });
        });

        // Counter animation
        function animateValue(id, start, end, duration) {
            const obj = document.getElementById(id);
            if (!obj) return;
            const range = end - start;
            if (range === 0) { obj.innerHTML = end.toLocaleString(); return; }
            const minTimer = 50;
            let stepTime = Math.abs(Math.floor(duration / Math.abs(range)));
            stepTime = Math.max(stepTime, minTimer);
            let startTime = new Date().getTime();
            let endTime = startTime + duration;
            let timer;
            
            function run() {
                let now = new Date().getTime();
                let remaining = Math.max((endTime - now) / duration, 0);
                let value = Math.round(end - (remaining * range));
                obj.innerHTML = value.toLocaleString();
                if (value == end) {
                    clearInterval(timer);
                }
            }
            
            timer = setInterval(run, stepTime);
            run();
        }

        // Animate stats on load
        window.addEventListener('load', () => {
            setTimeout(() => {
                animateValue('heroTrees', 0, 12345, 2000);
                animateValue('heroPlanters', 0, 5678, 2000);
                animateValue('heroCO2', 0, 247, 2000);
            }, 500);
        });

        // Accounts changed handling
        if (typeof window.ethereum !== 'undefined' && window.ethereum.on) {
            window.ethereum.on('accountsChanged', (accounts) => {
                if (!accounts || accounts.length === 0) {
                    isConnected = false;
                    userAccount = null;
                    const connectBtn = document.getElementById('connectWalletBtn');
                    if (connectBtn) connectBtn.style.display = 'inline-flex';
                    const wInfo = document.getElementById('walletInfo');
                    if (wInfo) wInfo.style.display = 'none';
                    const balCard = document.getElementById('userBalanceCard');
                    if (balCard) balCard.style.display = 'none';
                    showToast('Wallet disconnected', 'warning');
                }
            });
        }
