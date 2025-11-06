// IP Lookup Tool Script

document.addEventListener('DOMContentLoaded', function() {
    const ipInput = document.getElementById('ipInput');
    const lookupBtn = document.getElementById('lookupBtn');
    const myIpBtn = document.getElementById('myIpBtn');
    const resultContainer = document.getElementById('resultContainer');
    const placeholder = document.getElementById('placeholder');
    const ipInfo = document.getElementById('ipInfo');

    // Lookup button click
    lookupBtn.addEventListener('click', function() {
        const ip = ipInput.value.trim();
        if (ip && !isValidIP(ip)) {
            alert('Please enter a valid IP address (IPv4 or IPv6)');
            return;
        }
        lookupIP(ip);
    });

    // My IP button click
    myIpBtn.addEventListener('click', function() {
        ipInput.value = '';
        lookupIP('');
    });

    // Enter key press
    ipInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            lookupBtn.click();
        }
    });

    // Validate IP address
    function isValidIP(ip) {
        // IPv4 validation
        const ipv4Regex = /^(\d{1,3}\.){3}\d{1,3}$/;
        if (ipv4Regex.test(ip)) {
            const parts = ip.split('.');
            return parts.every(part => parseInt(part) >= 0 && parseInt(part) <= 255);
        }
        
        // IPv6 validation (simplified)
        const ipv6Regex = /^([0-9a-fA-F]{0,4}:){7}[0-9a-fA-F]{0,4}$/;
        return ipv6Regex.test(ip) || ip.includes('::');
    }

    // Lookup IP address
    async function lookupIP(ip) {
        // Show loading
        placeholder.innerHTML = '<span class="placeholder-icon">⏳</span><p class="loading">Looking up IP address</p>';
        placeholder.style.display = 'block';
        resultContainer.style.display = 'none';

        try {
            // Using ip-api.com (free, no API key required)
            const url = ip ? `http://ip-api.com/json/${ip}?fields=66846719` : 'http://ip-api.com/json?fields=66846719';
            
            const response = await fetch(url);
            const data = await response.json();

            if (data.status === 'fail') {
                placeholder.innerHTML = `<span class="placeholder-icon">❌</span><p style="color: #ef4444;">${data.message || 'Failed to lookup IP address'}</p>`;
                return;
            }

            displayResults(data);

        } catch (error) {
            console.error('Lookup error:', error);
            placeholder.innerHTML = '<span class="placeholder-icon">❌</span><p style="color: #ef4444;">Failed to lookup IP address. Please check your connection and try again.</p>';
        }
    }

    // Display results
    function displayResults(data) {
        const results = [
            { label: 'IP Address', value: data.query || '-', icon: '🌐' },
            { label: 'Type', value: getIPType(data.query), icon: '📱' },
            { label: 'Country', value: data.country ? `${data.country} ${getFlagEmoji(data.countryCode)}` : '-', icon: '🌍' },
            { label: 'Region', value: data.regionName || '-', icon: '📍' },
            { label: 'City', value: data.city || '-', icon: '🏙️' },
            { label: 'Coordinates', value: (data.lat && data.lon) ? `${data.lat}, ${data.lon}` : '-', icon: '🗺️' },
            { label: 'Timezone', value: data.timezone || '-', icon: '⏰' },
            { label: 'ISP', value: data.isp || '-', icon: '🏢' },
            { label: 'Organization', value: data.org || data.as || '-', icon: '🏛️' },
            { label: 'ASN', value: data.as || '-', icon: '🔢' },
            { label: 'Zip Code', value: data.zip || '-', icon: '📮' },
            { label: 'Mobile Network', value: data.mobile ? 'Yes' : 'No', icon: '📶' }
        ];

        ipInfo.innerHTML = results.map(item => `
            <div class="ip-info-item">
                <div class="ip-info-label">${item.icon} ${item.label}</div>
                <div class="ip-info-value">${item.value}</div>
            </div>
        `).join('');

        placeholder.style.display = 'none';
        resultContainer.style.display = 'block';
    }

    // Get IP type (IPv4 or IPv6)
    function getIPType(ip) {
        if (!ip) return '-';
        return ip.includes(':') ? 'IPv6' : 'IPv4';
    }

    // Get flag emoji from country code
    function getFlagEmoji(countryCode) {
        if (!countryCode) return '';
        const codePoints = countryCode
            .toUpperCase()
            .split('')
            .map(char => 127397 + char.charCodeAt(0));
        return String.fromCodePoint(...codePoints);
    }
});
