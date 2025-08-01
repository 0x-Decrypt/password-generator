/**
 * Password Generator Module - Cryptographically secure password generation
 * Uses Web Crypto API for true randomness and entropy
 */

const PasswordGenerator = {
    /**
     * Generates a single cryptographically secure password
     * @param {number} length - Password length (4-128)
     * @param {Object} options - Character set options
     * @returns {string} Generated password
     */
    generatePassword(length, options) {
        this.validateLength(length);
        
        const characterSet = CharacterSets.getCharacterSet(options);
        if (characterSet.length === 0) {
            throw new Error('No characters available for password generation');
        }

        return this.generateFromCharacterSet(length, characterSet);
    },

    /**
     * Generates multiple passwords
     * @param {number} count - Number of passwords to generate
     * @param {number} length - Password length
     * @param {Object} options - Character set options
     * @returns {Array<string>} Array of generated passwords
     */
    generateMultiplePasswords(count, length, options) {
        if (count < 1 || count > 20) {
            throw new Error('Password count must be between 1 and 20');
        }

        const passwords = [];
        for (let i = 0; i < count; i++) {
            passwords.push(this.generatePassword(length, options));
        }
        return passwords;
    },

    /**
     * Generates password from specific character set using crypto.getRandomValues
     * @param {number} length - Password length
     * @param {string} characterSet - Available characters 
     * @returns {string} Generated password
     */
    generateFromCharacterSet(length, characterSet) {
        const array = new Uint32Array(length);
        crypto.getRandomValues(array);
        
        let password = '';
        for (let i = 0; i < length; i++) {
            const randomIndex = array[i] % characterSet.length;
            password += characterSet[randomIndex];
        }
        
        return password;
    },

    /**
     * Validates password length is within acceptable range
     * @param {number} length - Length to validate
     * @throws {Error} If length is invalid
     */
    validateLength(length) {
        if (typeof length !== 'number' || length < 4 || length > 128) {
            throw new Error('Password length must be between 4 and 128 characters');
        }
    },

    /**
     * Checks if crypto.getRandomValues is available
     * @returns {boolean} True if crypto is available
     */
    isCryptoAvailable() {
        return typeof crypto !== 'undefined' && 
               typeof crypto.getRandomValues === 'function';
    },

    /**
     * Gets entropy estimate for given parameters
     * @param {number} length - Password length
     * @param {Object} options - Character set options
     * @returns {number} Entropy in bits
     */
    calculateEntropy(length, options) {
        const characterSet = CharacterSets.getCharacterSet(options);
        return Math.log2(Math.pow(characterSet.length, length));
    },

    /**
     * Ensures password contains at least one character from each selected type
     * @param {string} password - Generated password
     * @param {Object} options - Character set options
     * @returns {boolean} True if requirements are met
     */
    meetsComplexityRequirements(password, options) {
        if (options.uppercase && !/[A-Z]/.test(password)) return false;
        if (options.lowercase && !/[a-z]/.test(password)) return false;
        if (options.numbers && !/[0-9]/.test(password)) return false;
        if (options.symbols && !/[^A-Za-z0-9]/.test(password)) return false;
        return true;
    },

    /**
     * Generates password that guarantees complexity requirements
     * @param {number} length - Password length
     * @param {Object} options - Character set options
     * @param {number} maxAttempts - Maximum generation attempts
     * @returns {string} Generated password meeting all requirements
     */
    generateComplexPassword(length, options, maxAttempts = 10) {
        for (let attempt = 0; attempt < maxAttempts; attempt++) {
            const password = this.generatePassword(length, options);
            if (this.meetsComplexityRequirements(password, options)) {
                return password;
            }
        }
        
        // Fallback: force complexity by replacing characters
        return this.enforceComplexity(
            this.generatePassword(length, options), 
            options
        );
    },

    /**
     * Enforces complexity by replacing random characters
     * @param {string} password - Base password
     * @param {Object} options - Character set options
     * @returns {string} Password with enforced complexity
     */
    enforceComplexity(password, options) {
        let result = password.split('');
        const types = CharacterSets.getSelectedTypes(options);
        
        types.forEach((type, index) => {
            if (!this.hasCharacterType(password, type)) {
                const chars = CharacterSets[type];
                const randomChar = chars[Math.floor(Math.random() * chars.length)];
                result[index % result.length] = randomChar;
            }
        });
        
        return result.join('');
    },

    /**
     * Checks if password contains character of specific type
     * @param {string} password - Password to check
     * @param {string} type - Character type to check for
     * @returns {boolean} True if contains character type
     */
    hasCharacterType(password, type) {
        const patterns = {
            uppercase: /[A-Z]/,
            lowercase: /[a-z]/,
            numbers: /[0-9]/,
            symbols: /[^A-Za-z0-9]/
        };
        return patterns[type]?.test(password) || false;
    }
};
