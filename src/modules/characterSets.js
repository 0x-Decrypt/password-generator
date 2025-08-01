/**
 * Character Sets Module - Manages different character categories for password generation
 * Provides secure, configurable character sets with ambiguous character filtering
 */

const CharacterSets = {
    // Base character sets
    uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lowercase: 'abcdefghijklmnopqrstuvwxyz',
    numbers: '0123456789',
    symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?',

    // Ambiguous characters that can be easily confused
    ambiguous: '0O1lI|`',

    /**
     * Gets available character sets based on user selections
     * @param {Object} options - Character set options
     * @param {boolean} options.uppercase - Include uppercase letters
     * @param {boolean} options.lowercase - Include lowercase letters  
     * @param {boolean} options.numbers - Include numbers
     * @param {boolean} options.symbols - Include special characters
     * @param {boolean} options.excludeAmbiguous - Exclude confusing characters
     * @returns {string} Combined character set string
     */
    getCharacterSet(options) {
        if (!this.validateOptions(options)) {
            throw new Error('At least one character type must be selected');
        }

        let characterSet = '';

        if (options.uppercase) characterSet += this.uppercase;
        if (options.lowercase) characterSet += this.lowercase;
        if (options.numbers) characterSet += this.numbers;
        if (options.symbols) characterSet += this.symbols;

        return options.excludeAmbiguous ? 
            this.removeAmbiguousCharacters(characterSet) : 
            characterSet;
    },

    /**
     * Validates that at least one character type is selected
     * @param {Object} options - Character set options to validate
     * @returns {boolean} True if valid, false otherwise
     */
    validateOptions(options) {
        return options.uppercase || options.lowercase || 
               options.numbers || options.symbols;
    },

    /**
     * Removes ambiguous characters from a character set
     * @param {string} characterSet - Original character set
     * @returns {string} Filtered character set
     */
    removeAmbiguousCharacters(characterSet) {
        return characterSet
            .split('')
            .filter(char => !this.ambiguous.includes(char))
            .join('');
    },

    /**
     * Gets character set information for UI display
     * @param {Object} options - Character set options
     * @returns {Object} Character set metadata
     */
    getCharacterSetInfo(options) {
        const characterSet = this.getCharacterSet(options);
        return {
            length: characterSet.length,
            types: this.getSelectedTypes(options),
            hasAmbiguous: !options.excludeAmbiguous && 
                         this.containsAmbiguousCharacters(characterSet)
        };
    },

    /**
     * Gets array of selected character types
     * @param {Object} options - Character set options
     * @returns {Array<string>} Selected character type names
     */
    getSelectedTypes(options) {
        const types = [];
        if (options.uppercase) types.push('uppercase');
        if (options.lowercase) types.push('lowercase');
        if (options.numbers) types.push('numbers');
        if (options.symbols) types.push('symbols');
        return types;
    },

    /**
     * Checks if character set contains ambiguous characters
     * @param {string} characterSet - Character set to check
     * @returns {boolean} True if contains ambiguous characters
     */
    containsAmbiguousCharacters(characterSet) {
        return this.ambiguous.split('').some(char => 
            characterSet.includes(char)
        );
    }
};
