// Password Strength Checker Script

document.addEventListener('DOMContentLoaded', function() {
    const passwordInput = document.getElementById('passwordInput');
    const togglePassword = document.getElementById('togglePassword');
    const strengthBar = document.getElementById('strengthBar');
    const strengthText = document.getElementById('strengthText');
    
    // Result elements
    const lengthResult = document.getElementById('lengthResult');
    const uppercaseResult = document.getElementById('uppercaseResult');
    const lowercaseResult = document.getElementById('lowercaseResult');
    const numbersResult = document.getElementById('numbersResult');
    const specialResult = document.getElementById('specialResult');
    const crackTimeResult = document.getElementById('crackTimeResult');
    const suggestionsSection = document.getElementById('suggestionsSection');
    const suggestionsList = document.getElementById('suggestionsList');

    // Toggle password visibility
    togglePassword.addEventListener('click', function() {
        const type = passwordInput.type === 'password' ? 'text' : 'password';
        passwordInput.type = type;
        
        const showIcon = this.querySelector('.show-icon');
        const hideIcon = this.querySelector('.hide-icon');
        
        if (type === 'text') {
            showIcon.style.display = 'none';
            hideIcon.style.display = 'block';
        } else {
            showIcon.style.display = 'block';
            hideIcon.style.display = 'none';
        }
    });

    // Check password strength on input
    passwordInput.addEventListener('input', function() {
        const password = this.value;
        
        if (password.length === 0) {
            resetDisplay();
            return;
        }
        
        analyzePassword(password);
    });

    function resetDisplay() {
        strengthBar.className = 'strength-bar';
        strengthText.textContent = 'Enter a password to see its strength';
        strengthText.className = 'strength-text';
        
        lengthResult.textContent = '-';
        uppercaseResult.textContent = '-';
        lowercaseResult.textContent = '-';
        numbersResult.textContent = '-';
        specialResult.textContent = '-';
        crackTimeResult.textContent = '-';
        
        suggestionsSection.style.display = 'none';
    }

    function analyzePassword(password) {
        const checks = {
            length: password.length >= 12,
            hasUppercase: /[A-Z]/.test(password),
            hasLowercase: /[a-z]/.test(password),
            hasNumbers: /[0-9]/.test(password),
            hasSpecial: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
        };

        // Update individual checks
        updateCheck(lengthResult, checks.length, `${password.length} characters`, checks.length ? '✅ Good (12+)' : '❌ Too short');
        updateCheck(uppercaseResult, checks.hasUppercase, '✅ Present', '❌ Missing');
        updateCheck(lowercaseResult, checks.hasLowercase, '✅ Present', '❌ Missing');
        updateCheck(numbersResult, checks.hasNumbers, '✅ Present', '❌ Missing');
        updateCheck(specialResult, checks.hasSpecial, '✅ Present', '❌ Missing');

        // Calculate strength score
        const score = calculateScore(password, checks);
        updateStrengthMeter(score);

        // Calculate crack time
        const crackTime = estimateCrackTime(password, checks);
        crackTimeResult.textContent = crackTime;
        crackTimeResult.className = 'result-content';

        // Generate suggestions
        generateSuggestions(checks, password);
    }

    function updateCheck(element, isPass, passText, failText) {
        element.textContent = isPass ? passText : failText;
        element.className = isPass ? 'check-pass' : 'check-fail';
    }

    function calculateScore(password, checks) {
        let score = 0;
        
        // Length scoring (0-30 points)
        if (password.length >= 16) score += 30;
        else if (password.length >= 12) score += 20;
        else if (password.length >= 8) score += 10;
        else score += 5;

        // Character variety (0-40 points)
        if (checks.hasUppercase) score += 10;
        if (checks.hasLowercase) score += 10;
        if (checks.hasNumbers) score += 10;
        if (checks.hasSpecial) score += 10;

        // Additional complexity (0-30 points)
        const uniqueChars = new Set(password).size;
        score += Math.min(uniqueChars / password.length * 30, 30);

        return score;
    }

    function updateStrengthMeter(score) {
        strengthBar.className = 'strength-bar';
        strengthText.className = 'strength-text';

        if (score < 30) {
            strengthBar.classList.add('very-weak');
            strengthText.classList.add('very-weak');
            strengthText.textContent = '🔴 Very Weak - Easily crackable';
        } else if (score < 50) {
            strengthBar.classList.add('weak');
            strengthText.classList.add('weak');
            strengthText.textContent = '🟠 Weak - Needs improvement';
        } else if (score < 70) {
            strengthBar.classList.add('fair');
            strengthText.classList.add('fair');
            strengthText.textContent = '🟡 Fair - Could be stronger';
        } else if (score < 85) {
            strengthBar.classList.add('good');
            strengthText.classList.add('good');
            strengthText.textContent = '🟢 Good - Reasonably secure';
        } else {
            strengthBar.classList.add('strong');
            strengthText.classList.add('strong');
            strengthText.textContent = '🟢 Strong - Excellent security';
        }
    }

    function estimateCrackTime(password, checks) {
        // Calculate character pool size
        let poolSize = 0;
        if (checks.hasLowercase) poolSize += 26;
        if (checks.hasUppercase) poolSize += 26;
        if (checks.hasNumbers) poolSize += 10;
        if (checks.hasSpecial) poolSize += 32;

        // Calculate possible combinations
        const combinations = Math.pow(poolSize, password.length);
        
        // Assume 10 billion attempts per second (modern GPU)
        const attemptsPerSecond = 10000000000;
        const seconds = combinations / attemptsPerSecond / 2; // Divide by 2 for average case

        return formatTime(seconds);
    }

    function formatTime(seconds) {
        if (seconds < 1) return 'Instant';
        if (seconds < 60) return `${Math.round(seconds)} seconds`;
        if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
        if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`;
        if (seconds < 2592000) return `${Math.round(seconds / 86400)} days`;
        if (seconds < 31536000) return `${Math.round(seconds / 2592000)} months`;
        if (seconds < 315360000) return `${Math.round(seconds / 31536000)} years`;
        if (seconds < 31536000000) return `${Math.round(seconds / 31536000 / 100)} centuries`;
        return 'Millennia+';
    }

    function generateSuggestions(checks, password) {
        const suggestions = [];

        if (!checks.length) {
            suggestions.push('Make your password at least 12 characters long (16+ is even better)');
        }

        if (!checks.hasUppercase) {
            suggestions.push('Add uppercase letters (A-Z) for increased complexity');
        }

        if (!checks.hasLowercase) {
            suggestions.push('Add lowercase letters (a-z) for better security');
        }

        if (!checks.hasNumbers) {
            suggestions.push('Include numbers (0-9) to strengthen your password');
        }

        if (!checks.hasSpecial) {
            suggestions.push('Add special characters (!@#$%^&*) for maximum security');
        }

        // Check for common patterns
        if (/(.)\1{2,}/.test(password)) {
            suggestions.push('Avoid repeating characters (e.g., "aaa" or "111")');
        }

        if (/^[0-9]+$/.test(password)) {
            suggestions.push('Avoid using only numbers - mix in letters and symbols');
        }

        if (/^[a-zA-Z]+$/.test(password)) {
            suggestions.push('Avoid using only letters - add numbers and symbols');
        }

        // Check for sequential patterns
        if (/012|123|234|345|456|567|678|789|abc|bcd|cde|def/i.test(password)) {
            suggestions.push('Avoid sequential patterns (e.g., "123", "abc")');
        }

        // Display suggestions
        if (suggestions.length > 0) {
            suggestionsSection.style.display = 'block';
            suggestionsList.innerHTML = suggestions.map(s => `<li>${s}</li>`).join('');
        } else {
            suggestionsSection.style.display = 'none';
        }
    }
});
