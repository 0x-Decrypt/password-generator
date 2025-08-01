/**
 * Validator Module - Input validation and security checks
 * Ensures all user inputs are safe and within acceptable parameters
 */

const Validator = {
    /**
     * Validates password generation parameters
     * @param {number} length - Password length to validate
     * @param {Object} options - Character set options to validate
     * @param {number} quantity - Number of passwords to validate
     * @returns {Object} Validation result with errors if any
     */
    validateGenerationParams(length, options, quantity = 1) {
        const errors = [];

        // Validate length
        const lengthValidation = this.validatePasswordLength(length);
        if (!lengthValidation.isValid) {
            errors.push(lengthValidation.error);
        }

        // Validate character options
        const optionsValidation = this.validateCharacterOptions(options);
        if (!optionsValidation.isValid) {
            errors.push(optionsValidation.error);
        }

        // Validate quantity
        const quantityValidation = this.validateQuantity(quantity);
        if (!quantityValidation.isValid) {
            errors.push(quantityValidation.error);
        }

        return {
            isValid: errors.length === 0,
            errors: errors
        };
    },

    /**
     * Validates password length is within acceptable range
     * @param {any} length - Length value to validate
     * @returns {Object} Validation result
     */
    validatePasswordLength(length) {
        if (typeof length !== 'number') {
            return {
                isValid: false,
                error: 'Password length must be a number'
            };
        }

        if (!Number.isInteger(length)) {
            return {
                isValid: false,
                error: 'Password length must be a whole number'
            };
        }

        if (length < 4) {
            return {
                isValid: false,
                error: 'Password length must be at least 4 characters'
            };
        }

        if (length > 128) {
            return {
                isValid: false,
                error: 'Password length cannot exceed 128 characters'
            };
        }

        return { isValid: true };
    },

    /**
     * Validates character set options
     * @param {Object} options - Character options to validate
     * @returns {Object} Validation result
     */
    validateCharacterOptions(options) {
        if (!options || typeof options !== 'object') {
            return {
                isValid: false,
                error: 'Character options must be provided as an object'
            };
        }

        const hasAnyCharacterType = options.uppercase || 
                                   options.lowercase || 
                                   options.numbers || 
                                   options.symbols;

        if (!hasAnyCharacterType) {
            return {
                isValid: false,
                error: 'At least one character type must be selected'
            };
        }

        // Validate boolean values
        const booleanFields = ['uppercase', 'lowercase', 'numbers', 'symbols', 'excludeAmbiguous'];
        for (const field of booleanFields) {
            if (options.hasOwnProperty(field) && typeof options[field] !== 'boolean') {
                return {
                    isValid: false,
                    error: `${field} option must be a boolean value`
                };
            }
        }

        return { isValid: true };
    },

    /**
     * Validates password quantity
     * @param {any} quantity - Quantity to validate
     * @returns {Object} Validation result
     */
    validateQuantity(quantity) {
        if (typeof quantity !== 'number') {
            return {
                isValid: false,
                error: 'Password quantity must be a number'
            };
        }

        if (!Number.isInteger(quantity)) {
            return {
                isValid: false,
                error: 'Password quantity must be a whole number'
            };
        }

        if (quantity < 1) {
            return {
                isValid: false,
                error: 'Password quantity must be at least 1'
            };
        }

        if (quantity > 20) {
            return {
                isValid: false,
                error: 'Password quantity cannot exceed 20'
            };
        }

        return { isValid: true };
    },

    /**
     * Validates that crypto API is available for secure generation
     * @returns {Object} Validation result
     */
    validateCryptoAvailability() {
        const isAvailable = typeof crypto !== 'undefined' && 
                           typeof crypto.getRandomValues === 'function';

        return {
            isValid: isAvailable,
            error: isAvailable ? null : 'Crypto API not available - secure generation impossible'
        };
    },

    /**
     * Sanitizes user input for safe processing
     * @param {any} input - Input to sanitize
     * @param {string} type - Expected input type
     * @returns {any} Sanitized input
     */
    sanitizeInput(input, type) {
        switch (type) {
            case 'number':
                const num = Number(input);
                return isNaN(num) ? 0 : Math.floor(num);
            
            case 'boolean':
                return Boolean(input);
            
            case 'string':
                return String(input).trim();
            
            default:
                return input;
        }
    },

    /**
     * Checks if generated password meets security requirements
     * @param {string} password - Password to validate
     * @param {Object} options - Generation options used
     * @returns {Object} Security validation result
     */
    validatePasswordSecurity(password, options) {
        const issues = [];

        // Check minimum entropy
        const entropy = PasswordGenerator.calculateEntropy(password.length, options);
        if (entropy < 50) {
            issues.push('Password entropy is below recommended minimum (50 bits)');
        }

        // Check for obvious patterns
        if (this.hasObviousPatterns(password)) {
            issues.push('Password contains predictable patterns');
        }

        // Check complexity requirements are met
        if (!PasswordGenerator.meetsComplexityRequirements(password, options)) {
            issues.push('Password does not meet complexity requirements');
        }

        return {
            isSecure: issues.length === 0,
            issues: issues,
            entropy: Math.round(entropy)
        };
    },

    /**
     * Detects obvious patterns in password
     * @param {string} password - Password to analyze
     * @returns {boolean} True if obvious patterns found
     */
    hasObviousPatterns(password) {
        // Check for sequential characters
        const hasSequential = /(?:abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz|012|123|234|345|456|567|678|789)/i.test(password);
        
        // Check for repeated characters
        const hasRepeated = /(.)\1{2,}/.test(password);
        
        // Check for keyboard patterns
        const hasKeyboard = /(qwerty|asdf|zxcv|1234|qwertyuiop)/i.test(password);
        
        return hasSequential || hasRepeated || hasKeyboard;
    }
};
