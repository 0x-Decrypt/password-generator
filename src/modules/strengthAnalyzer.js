/**
 * Strength Analyzer Module - Analyzes password strength and provides user feedback
 * Calculates entropy, complexity scores, and security recommendations
 */

const StrengthAnalyzer = {
    /**
     * Analyzes password strength and returns comprehensive metrics
     * @param {string} password - Password to analyze
     * @param {Object} options - Generation options used
     * @returns {Object} Strength analysis results
     */
    analyzeStrength(password, options) {
        const entropy = this.calculateEntropy(password, options);
        const complexity = this.calculateComplexity(password);
        const patterns = this.analyzePatterns(password);
        
        const overallScore = this.calculateOverallScore(entropy, complexity, patterns);
        const strengthLevel = this.getStrengthLevel(overallScore);
        
        return {
            entropy: Math.round(entropy),
            complexity: complexity,
            patterns: patterns,
            score: overallScore,
            level: strengthLevel,
            recommendations: this.getRecommendations(password, options, strengthLevel)
        };
    },

    /**
     * Calculates password entropy in bits
     * @param {string} password - Password to analyze
     * @param {Object} options - Character set options
     * @returns {number} Entropy in bits
     */
    calculateEntropy(password, options) {
        const characterSetSize = CharacterSets.getCharacterSet(options).length;
        return Math.log2(Math.pow(characterSetSize, password.length));
    },

    /**
     * Calculates complexity score based on character diversity
     * @param {string} password - Password to analyze
     * @returns {Object} Complexity analysis
     */
    calculateComplexity(password) {
        const metrics = {
            hasUppercase: /[A-Z]/.test(password),
            hasLowercase: /[a-z]/.test(password),
            hasNumbers: /[0-9]/.test(password),
            hasSymbols: /[^A-Za-z0-9]/.test(password),
            uniqueChars: new Set(password).size,
            totalChars: password.length
        };

        const typeCount = [
            metrics.hasUppercase,
            metrics.hasLowercase, 
            metrics.hasNumbers,
            metrics.hasSymbols
        ].filter(Boolean).length;

        const uniquenessRatio = metrics.uniqueChars / metrics.totalChars;
        
        return {
            typeCount: typeCount,
            uniquenessRatio: Math.round(uniquenessRatio * 100),
            score: Math.round((typeCount * 25) + (uniquenessRatio * 100)) / 2
        };
    },

    /**
     * Analyzes password for predictable patterns
     * @param {string} password - Password to analyze
     * @returns {Object} Pattern analysis results
     */
    analyzePatterns(password) {
        return {
            hasSequential: this.hasSequentialChars(password),
            hasRepeated: this.hasRepeatedChars(password),
            hasKeyboard: this.hasKeyboardPatterns(password),
            hasDictionary: this.hasDictionaryWords(password),
            score: this.calculatePatternScore(password)
        };
    },

    /**
     * Checks for sequential character patterns
     * @param {string} password - Password to check
     * @returns {boolean} True if sequential patterns found
     */
    hasSequentialChars(password) {
        const sequences = [
            'abcdefghijklmnopqrstuvwxyz',
            'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 
            '0123456789'
        ];

        return sequences.some(seq => {
            for (let i = 0; i <= seq.length - 3; i++) {
                if (password.includes(seq.substr(i, 3))) return true;
            }
            return false;
        });
    },

    /**
     * Checks for repeated character patterns
     * @param {string} password - Password to check
     * @returns {boolean} True if repeated patterns found
     */
    hasRepeatedChars(password) {
        return /(.)\1{2,}/.test(password);
    },

    /**
     * Checks for common keyboard patterns
     * @param {string} password - Password to check
     * @returns {boolean} True if keyboard patterns found
     */
    hasKeyboardPatterns(password) {
        const patterns = [
            'qwerty', 'asdf', 'zxcv', 'qwertyuiop',
            'asdfghjkl', 'zxcvbnm', '1234567890'
        ];
        
        const lowerPassword = password.toLowerCase();
        return patterns.some(pattern => lowerPassword.includes(pattern));
    },

    /**
     * Checks for common dictionary words (basic implementation)
     * @param {string} password - Password to check
     * @returns {boolean} True if dictionary words found
     */
    hasDictionaryWords(password) {
        const commonWords = [
            'password', 'admin', 'user', 'login', 'welcome',
            'hello', 'world', 'test', 'demo', 'sample'
        ];
        
        const lowerPassword = password.toLowerCase();
        return commonWords.some(word => lowerPassword.includes(word));
    },

    /**
     * Calculates pattern score (higher is better)
     * @param {string} password - Password to score
     * @returns {number} Pattern score (0-100)
     */
    calculatePatternScore(password) {
        let score = 100;
        
        if (this.hasSequentialChars(password)) score -= 20;
        if (this.hasRepeatedChars(password)) score -= 25;
        if (this.hasKeyboardPatterns(password)) score -= 30;
        if (this.hasDictionaryWords(password)) score -= 35;
        
        return Math.max(0, score);
    },

    /**
     * Calculates overall strength score
     * @param {number} entropy - Entropy score
     * @param {Object} complexity - Complexity metrics
     * @param {Object} patterns - Pattern analysis
     * @returns {number} Overall score (0-100)
     */
    calculateOverallScore(entropy, complexity, patterns) {
        // Weight different factors
        const entropyScore = Math.min(100, (entropy / 80) * 100); // 80+ bits = 100%
        const complexityScore = complexity.score;
        const patternScore = patterns.score;
        
        // Weighted average
        return Math.round(
            (entropyScore * 0.4) + 
            (complexityScore * 0.3) + 
            (patternScore * 0.3)
        );
    },

    /**
     * Determines strength level from overall score
     * @param {number} score - Overall strength score
     * @returns {Object} Strength level information
     */
    getStrengthLevel(score) {
        if (score >= 80) {
            return { level: 'Very Strong', color: '#22c55e', percentage: score };
        } else if (score >= 60) {
            return { level: 'Strong', color: '#84cc16', percentage: score };
        } else if (score >= 40) {
            return { level: 'Medium', color: '#f59e0b', percentage: score };
        } else if (score >= 20) {
            return { level: 'Weak', color: '#f97316', percentage: score };
        } else {
            return { level: 'Very Weak', color: '#ef4444', percentage: score };
        }
    },

    /**
     * Generates recommendations for improving password strength
     * @param {string} password - Password to analyze
     * @param {Object} options - Generation options
     * @param {Object} strengthLevel - Current strength level
     * @returns {Array<string>} Array of recommendations
     */
    getRecommendations(password, options, strengthLevel) {
        const recommendations = [];

        if (password.length < 12) {
            recommendations.push('Consider using a longer password (12+ characters)');
        }

        if (!options.uppercase) {
            recommendations.push('Include uppercase letters for better security');
        }

        if (!options.lowercase) {
            recommendations.push('Include lowercase letters for better security');
        }

        if (!options.numbers) {
            recommendations.push('Include numbers for better security');
        }

        if (!options.symbols) {
            recommendations.push('Include special characters for maximum security');
        }

        if (this.hasRepeatedChars(password)) {
            recommendations.push('Avoid repeated characters');
        }

        if (this.hasSequentialChars(password)) {
            recommendations.push('Avoid sequential characters');
        }

        if (strengthLevel.percentage < 60) {
            recommendations.push('Consider regenerating for a stronger password');
        }

        return recommendations.slice(0, 3); // Limit to 3 recommendations
    }
};
