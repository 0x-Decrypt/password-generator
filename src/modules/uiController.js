/**
 * UI Controller - Manages user interface interactions and updates
 * Handles all DOM manipulation and user input processing
 */

const UIController = {
    // DOM element references
    elements: {},
    
    // Current application state
    state: {
        length: 16,
        quantity: 1,
        options: {
            uppercase: true,
            lowercase: true,
            numbers: true,
            symbols: true,
            excludeAmbiguous: false
        },
        lastGenerated: []
    },

    /**
     * Initializes UI controller and sets up event listeners
     */
    init() {
        this.cacheElements();
        this.setupEventListeners();
        this.loadSettings();
        this.generatePasswords(); // Generate initial passwords
    },

    /**
     * Caches frequently used DOM elements
     */
    cacheElements() {
        this.elements = {
            lengthSlider: Helpers.getElementById('password-length'),
            lengthDisplay: Helpers.getElementById('length-display'),
            quantitySlider: Helpers.getElementById('password-quantity'),
            quantityDisplay: Helpers.getElementById('quantity-display'),
            uppercaseCheck: Helpers.getElementById('uppercase'),
            lowercaseCheck: Helpers.getElementById('lowercase'),
            numbersCheck: Helpers.getElementById('numbers'),
            symbolsCheck: Helpers.getElementById('symbols'),
            excludeAmbiguousCheck: Helpers.getElementById('exclude-ambiguous'),
            generateBtn: Helpers.getElementById('generate-btn'),
            resultsContainer: Helpers.getElementById('password-results'),
            strengthIndicator: Helpers.getElementById('strength-indicator'),
            strengthText: Helpers.getElementById('strength-text'),
            strengthFill: Helpers.getElementById('strength-fill'),
            entropyValue: Helpers.getElementById('entropy-value')
        };
    },

    /**
     * Sets up all event listeners for user interactions
     */
    setupEventListeners() {
        const debouncedGenerate = Helpers.debounce(() => this.generatePasswords(), 300);

        // Length slider
        Helpers.addEventListener(this.elements.lengthSlider, 'input', (e) => {
            this.state.length = Helpers.safeParseInt(e.target.value, 16);
            this.updateLengthDisplay();
            debouncedGenerate();
        });

        // Quantity slider
        Helpers.addEventListener(this.elements.quantitySlider, 'input', (e) => {
            this.state.quantity = Helpers.safeParseInt(e.target.value, 1);
            this.updateQuantityDisplay();
            debouncedGenerate();
        });

        // Character type checkboxes
        const checkboxes = [
            'uppercaseCheck', 'lowercaseCheck', 'numbersCheck', 
            'symbolsCheck', 'excludeAmbiguousCheck'
        ];
        
        checkboxes.forEach(checkboxKey => {
            const element = this.elements[checkboxKey];
            if (element) {
                Helpers.addEventListener(element, 'change', () => {
                    this.updateOptionsFromUI();
                    debouncedGenerate();
                });
            }
        });

        // Generate button
        Helpers.addEventListener(this.elements.generateBtn, 'click', () => {
            this.generatePasswords();
        });

        // Keyboard shortcuts
        Helpers.addEventListener(document, 'keydown', (e) => {
            if (e.code === 'Space' && !e.target.matches('input, button')) {
                e.preventDefault();
                this.generatePasswords();
            }
        });
    },

    /**
     * Updates character options from UI checkbox states
     */
    updateOptionsFromUI() {
        this.state.options = {
            uppercase: this.elements.uppercaseCheck?.checked || false,
            lowercase: this.elements.lowercaseCheck?.checked || false,
            numbers: this.elements.numbersCheck?.checked || false,
            symbols: this.elements.symbolsCheck?.checked || false,
            excludeAmbiguous: this.elements.excludeAmbiguousCheck?.checked || false
        };
        
        this.saveSettings();
    },

    /**
     * Updates length display value
     */
    updateLengthDisplay() {
        if (this.elements.lengthDisplay) {
            this.elements.lengthDisplay.textContent = this.state.length;
        }
    },

    /**
     * Updates quantity display value
     */
    updateQuantityDisplay() {
        if (this.elements.quantityDisplay) {
            this.elements.quantityDisplay.textContent = this.state.quantity;
        }
    },

    /**
     * Generates passwords and updates UI
     */
    async generatePasswords() {
        try {
            this.showGenerating();

            // Validate inputs
            const validation = Validator.validateGenerationParams(
                this.state.length, 
                this.state.options, 
                this.state.quantity
            );

            if (!validation.isValid) {
                this.showError(validation.errors.join(', '));
                return;
            }

            // Generate passwords
            const passwords = PasswordGenerator.generateMultiplePasswords(
                this.state.quantity,
                this.state.length,
                this.state.options
            );

            this.state.lastGenerated = passwords;
            this.displayPasswords(passwords);
            this.updateStrengthIndicator(passwords[0]); // Show strength for first password
            this.hideError();

        } catch (error) {
            console.error('Password generation failed:', error);
            this.showError('Failed to generate password: ' + error.message);
        }
    },

    /**
     * Displays generated passwords in the UI
     * @param {Array<string>} passwords - Array of generated passwords
     */
    displayPasswords(passwords) {
        if (!this.elements.resultsContainer) return;

        this.elements.resultsContainer.innerHTML = '';

        passwords.forEach((password, index) => {
            const passwordItem = this.createPasswordItem(password, index);
            this.elements.resultsContainer.appendChild(passwordItem);
        });
    },

    /**
     * Creates a password display item with copy functionality
     * @param {string} password - Password to display
     * @param {number} index - Password index
     * @returns {HTMLElement} Password item element
     */
    createPasswordItem(password, index) {
        const container = Helpers.createElement('div', {
            className: 'password-item',
            'data-index': index
        });

        const passwordText = Helpers.createElement('code', {
            className: 'password-text'
        }, password);

        const copyButton = Helpers.createElement('button', {
            className: 'copy-button',
            'aria-label': `Copy password ${index + 1}`,
            title: 'Copy to clipboard'
        }, 'Copy');

        Helpers.addEventListener(copyButton, 'click', async () => {
            await this.copyPassword(password, copyButton);
        });

        container.appendChild(passwordText);
        container.appendChild(copyButton);

        return container;
    },

    /**
     * Copies password to clipboard and shows feedback
     * @param {string} password - Password to copy
     * @param {HTMLElement} button - Copy button element
     */
    async copyPassword(password, button) {
        try {
            const result = await ClipboardManager.copyToClipboard(password);
            const message = ClipboardManager.getFeedbackMessage(result);
            
            if (result.success) {
                ClipboardManager.showCopyFeedback(button, '✓ Copied!', 2000);
            } else {
                this.showError(message);
            }
        } catch (error) {
            this.showError('Failed to copy password');
        }
    },

    /**
     * Updates password strength indicator
     * @param {string} password - Password to analyze
     */
    updateStrengthIndicator(password) {
        if (!password || !this.elements.strengthIndicator) return;

        const analysis = StrengthAnalyzer.analyzeStrength(password, this.state.options);
        
        // Show strength indicator
        Helpers.toggleElement(this.elements.strengthIndicator, true, 'block');

        // Update strength text and color
        if (this.elements.strengthText) {
            this.elements.strengthText.textContent = analysis.level.level;
            this.elements.strengthText.style.color = analysis.level.color;
        }

        // Update strength bar
        if (this.elements.strengthFill) {
            this.elements.strengthFill.style.width = `${analysis.level.percentage}%`;
            this.elements.strengthFill.style.backgroundColor = analysis.level.color;
        }

        // Update entropy display
        if (this.elements.entropyValue) {
            this.elements.entropyValue.textContent = `Entropy: ${analysis.entropy} bits`;
        }
    },

    /**
     * Shows generating state
     */
    showGenerating() {
        if (this.elements.generateBtn) {
            this.elements.generateBtn.textContent = 'Generating...';
            this.elements.generateBtn.disabled = true;
        }
    },

    /**
     * Hides generating state
     */
    hideGenerating() {
        if (this.elements.generateBtn) {
            this.elements.generateBtn.textContent = 'Generate Password';
            this.elements.generateBtn.disabled = false;
        }
    },

    /**
     * Shows error message to user
     * @param {string} message - Error message to display
     */
    showError(message) {
        this.hideGenerating();
        
        // Remove existing error
        const existingError = document.querySelector('.error-message');
        if (existingError) {
            existingError.remove();
        }

        // Create and show new error
        const errorDiv = Helpers.createElement('div', {
            className: 'error-message'
        }, message);

        const container = document.querySelector('.generator-section');
        if (container) {
            container.appendChild(errorDiv);
            
            // Auto-hide error after 5 seconds
            setTimeout(() => {
                if (errorDiv.parentNode) {
                    errorDiv.remove();
                }
            }, 5000);
        }
    },

    /**
     * Hides error message
     */
    hideError() {
        this.hideGenerating();
        const errorMessage = document.querySelector('.error-message');
        if (errorMessage) {
            errorMessage.remove();
        }
    },

    /**
     * Saves current settings to localStorage
     */
    saveSettings() {
        try {
            const settings = {
                length: this.state.length,
                quantity: this.state.quantity,
                options: this.state.options
            };
            localStorage.setItem('passwordGeneratorSettings', JSON.stringify(settings));
        } catch (error) {
            console.warn('Failed to save settings:', error);
        }
    },

    /**
     * Loads settings from localStorage
     */
    loadSettings() {
        try {
            const saved = localStorage.getItem('passwordGeneratorSettings');
            if (saved) {
                const settings = JSON.parse(saved);
                
                // Update state
                this.state.length = settings.length || 16;
                this.state.quantity = settings.quantity || 1;
                this.state.options = { ...this.state.options, ...settings.options };

                // Update UI elements
                this.updateUIFromState();
            }
        } catch (error) {
            console.warn('Failed to load settings:', error);
        }
    },

    /**
     * Updates UI elements from current state
     */
    updateUIFromState() {
        // Update sliders
        if (this.elements.lengthSlider) {
            this.elements.lengthSlider.value = this.state.length;
        }
        if (this.elements.quantitySlider) {
            this.elements.quantitySlider.value = this.state.quantity;
        }

        // Update checkboxes
        if (this.elements.uppercaseCheck) {
            this.elements.uppercaseCheck.checked = this.state.options.uppercase;
        }
        if (this.elements.lowercaseCheck) {
            this.elements.lowercaseCheck.checked = this.state.options.lowercase;
        }
        if (this.elements.numbersCheck) {
            this.elements.numbersCheck.checked = this.state.options.numbers;
        }
        if (this.elements.symbolsCheck) {
            this.elements.symbolsCheck.checked = this.state.options.symbols;
        }
        if (this.elements.excludeAmbiguousCheck) {
            this.elements.excludeAmbiguousCheck.checked = this.state.options.excludeAmbiguous;
        }

        // Update displays
        this.updateLengthDisplay();
        this.updateQuantityDisplay();
    }
};
