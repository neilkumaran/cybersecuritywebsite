// Encryption Tool Script - AES-256 Encryption/Decryption

document.addEventListener('DOMContentLoaded', function() {
    // Mode switching
    const modeBtns = document.querySelectorAll('.mode-btn');
    const inputText = document.getElementById('inputText');
    const password = document.getElementById('password');
    const processBtn = document.getElementById('processBtn');
    const resultContainer = document.getElementById('resultContainer');
    const placeholder = document.getElementById('placeholder');
    const result = document.getElementById('result');
    const copyBtn = document.getElementById('copyBtn');
    const successMessage = document.getElementById('successMessage');
    const togglePassword = document.querySelector('.toggle-password');
    
    let currentMode = 'encrypt';

    // Mode switching
    modeBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            modeBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            currentMode = this.getAttribute('data-mode');
            
            // Update button text
            if (currentMode === 'encrypt') {
                processBtn.querySelector('.btn-text').textContent = '🔒 Encrypt Text';
                inputText.placeholder = 'Enter your text here...';
            } else {
                processBtn.querySelector('.btn-text').textContent = '🔓 Decrypt Text';
                inputText.placeholder = 'Enter encrypted text here...';
            }
            
            // Clear previous results
            resultContainer.style.display = 'none';
            placeholder.style.display = 'block';
        });
    });

    // Toggle password visibility
    togglePassword.addEventListener('click', function() {
        const eyeOpen = this.querySelector('.eye-open');
        const eyeClosed = this.querySelector('.eye-closed');
        
        if (password.type === 'password') {
            password.type = 'text';
            eyeOpen.style.display = 'none';
            eyeClosed.style.display = 'inline';
        } else {
            password.type = 'password';
            eyeOpen.style.display = 'inline';
            eyeClosed.style.display = 'none';
        }
    });

    // Process button (encrypt or decrypt)
    processBtn.addEventListener('click', async function() {
        const text = inputText.value.trim();
        const pass = password.value;

        if (!text) {
            alert(currentMode === 'encrypt' ? 'Please enter text to encrypt!' : 'Please enter text to decrypt!');
            return;
        }

        if (!pass) {
            alert('Please enter a password!');
            return;
        }

        if (pass.length < 8) {
            alert('Password should be at least 8 characters long for better security!');
            return;
        }

        try {
            let output;
            if (currentMode === 'encrypt') {
                output = await encryptText(text, pass);
            } else {
                output = await decryptText(text, pass);
            }
            
            result.textContent = output;
            placeholder.style.display = 'none';
            resultContainer.style.display = 'block';
        } catch (error) {
            console.error('Processing error:', error);
            alert(currentMode === 'encrypt' 
                ? 'Encryption failed. Please make sure you are using HTTPS or localhost.' 
                : 'Decryption failed. Please check your password and encrypted text.');
        }
    });

    // Copy button
    copyBtn.addEventListener('click', function() {
        const text = result.textContent;
        
        if (!text) {
            alert('Nothing to copy!');
            return;
        }

        navigator.clipboard.writeText(text).then(() => {
            showSuccessMessage();
        }).catch(err => {
            // Fallback method
            const textArea = document.createElement('textarea');
            textArea.value = text;
            textArea.style.position = 'fixed';
            textArea.style.opacity = '0';
            document.body.appendChild(textArea);
            textArea.select();
            try {
                document.execCommand('copy');
                showSuccessMessage();
            } catch (err) {
                alert('Text copied: ' + text);
            }
            document.body.removeChild(textArea);
        });
    });

    // Show success message
    function showSuccessMessage() {
        successMessage.style.display = 'block';
        setTimeout(() => {
            successMessage.style.display = 'none';
        }, 2000);
    }

    // AES-256 Encryption using Web Crypto API
    async function encryptText(text, password) {
        // Check if Web Crypto API is available
        if (!window.crypto || !window.crypto.subtle) {
            throw new Error('Web Crypto API not available. Please use HTTPS or localhost.');
        }

        // Generate salt
        const salt = crypto.getRandomValues(new Uint8Array(16));
        
        // Generate IV (Initialization Vector)
        const iv = crypto.getRandomValues(new Uint8Array(12));

        // Derive key from password using PBKDF2
        const keyMaterial = await getKeyMaterial(password);
        const key = await deriveKey(keyMaterial, salt);

        // Encode text to bytes
        const encoder = new TextEncoder();
        const data = encoder.encode(text);

        // Encrypt the data
        const encryptedData = await crypto.subtle.encrypt(
            {
                name: 'AES-GCM',
                iv: iv
            },
            key,
            data
        );

        // Combine salt + iv + encrypted data
        const combined = new Uint8Array(salt.length + iv.length + encryptedData.byteLength);
        combined.set(salt, 0);
        combined.set(iv, salt.length);
        combined.set(new Uint8Array(encryptedData), salt.length + iv.length);

        // Convert to base64
        return arrayBufferToBase64(combined);
    }

    // AES-256 Decryption using Web Crypto API
    async function decryptText(encryptedBase64, password) {
        // Check if Web Crypto API is available
        if (!window.crypto || !window.crypto.subtle) {
            throw new Error('Web Crypto API not available. Please use HTTPS or localhost.');
        }

        // Convert from base64
        const combined = base64ToArrayBuffer(encryptedBase64);

        // Extract salt, iv, and encrypted data
        const salt = combined.slice(0, 16);
        const iv = combined.slice(16, 28);
        const encryptedData = combined.slice(28);

        // Derive key from password using PBKDF2
        const keyMaterial = await getKeyMaterial(password);
        const key = await deriveKey(keyMaterial, salt);

        // Decrypt the data
        const decryptedData = await crypto.subtle.decrypt(
            {
                name: 'AES-GCM',
                iv: iv
            },
            key,
            encryptedData
        );

        // Decode bytes to text
        const decoder = new TextDecoder();
        return decoder.decode(decryptedData);
    }

    // Get key material from password
    async function getKeyMaterial(password) {
        const encoder = new TextEncoder();
        return await crypto.subtle.importKey(
            'raw',
            encoder.encode(password),
            'PBKDF2',
            false,
            ['deriveBits', 'deriveKey']
        );
    }

    // Derive AES key from key material using PBKDF2
    async function deriveKey(keyMaterial, salt) {
        return await crypto.subtle.deriveKey(
            {
                name: 'PBKDF2',
                salt: salt,
                iterations: 100000,
                hash: 'SHA-256'
            },
            keyMaterial,
            {
                name: 'AES-GCM',
                length: 256
            },
            false,
            ['encrypt', 'decrypt']
        );
    }

    // Convert ArrayBuffer to Base64
    function arrayBufferToBase64(buffer) {
        const bytes = new Uint8Array(buffer);
        let binary = '';
        for (let i = 0; i < bytes.byteLength; i++) {
            binary += String.fromCharCode(bytes[i]);
        }
        return btoa(binary);
    }

    // Convert Base64 to ArrayBuffer
    function base64ToArrayBuffer(base64) {
        const binary = atob(base64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
        }
        return bytes;
    }
});
