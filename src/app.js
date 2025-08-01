/**
 * Application Entry Point - Initializes the Secure Password Generator
 * Handles app startup, crypto validation, and error handling
 */

class PasswordGeneratorApp {
    constructor() {
        this.isInitialized = false;
        this.cryptoSupported = false;
    }

    /**
     * Initializes the application
     */
    async init() {
        try {
            console.log('Initializing Secure Password Generator...');
            
            // Check prerequisites
            this.validateEnvironment();
            
            // Wait for DOM to be ready
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', () => this.startApp());
            } else {
                this.startApp();
            }
            
        } catch (error) {
            console.error('Failed to initialize application:', error);
            this.showFatalError('Application failed to initialize: ' + error.message);
        }
    }

    /**
     * Validates that the environment supports secure password generation
     */
    validateEnvironment() {
        // Check for crypto API
        const cryptoValidation = Validator.validateCryptoAvailability();
        if (!cryptoValidation.isValid) {
            throw new Error(cryptoValidation.error);
        }
        this.cryptoSupported = true;

        // Check for required DOM APIs
        if (typeof document === 'undefined') {
            throw new Error('DOM not available');
        }

        // Warn about insecure context
        if (!window.isSecureContext) {
            console.warn('Running in insecure context - some features may be limited');
        }
    }

    /**
     * Starts the main application
     */
    startApp() {
        try {
            // Initialize UI controller
            UIController.init();
            
            // Set up global error handling
            this.setupErrorHandling();
            
            // Add app-specific event listeners
            this.setupAppEventListeners();
            
            this.isInitialized = true;
            console.log('Password Generator initialized successfully');
            
            // Show success indicator
            this.showInitializationSuccess();
            
        } catch (error) {
            console.error('Failed to start application:', error);
            this.showFatalError('Failed to start application: ' + error.message);
        }
    }

    /**
     * Sets up global error handling
     */
    setupErrorHandling() {
        // Handle unhandled errors
        window.addEventListener('error', (event) => {
            console.error('Unhandled error:', event.error);
            this.showError('An unexpected error occurred. Please refresh the page.');
        });

        // Handle unhandled promise rejections
        window.addEventListener('unhandledrejection', (event) => {
            console.error('Unhandled promise rejection:', event.reason);
            this.showError('An unexpected error occurred. Please refresh the page.');
            event.preventDefault();
        });
    }

    /**
     * Sets up application-specific event listeners
     */
    setupAppEventListeners() {
        // Handle visibility change (tab switching)
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                // Clear sensitive data when tab is hidden
                this.clearSensitiveData();
            }
        });

        // Handle page unload
        window.addEventListener('beforeunload', () => {
            this.clearSensitiveData();
        });

        // Handle offline/online status
        window.addEventListener('online', () => {
            this.showNotification('Connection restored', 'success');
        });

        window.addEventListener('offline', () => {
            this.showNotification('Working offline - all features remain available', 'info');
        });
    }

    /**
     * Clears sensitive data from memory
     */
    clearSensitiveData() {
        try {
            // Clear any stored passwords
            if (UIController.state && UIController.state.lastGenerated) {
                UIController.state.lastGenerated.length = 0;
            }
            
            // Clear password displays
            const passwordResults = document.getElementById('password-results');
            if (passwordResults) {
                const passwordTexts = passwordResults.querySelectorAll('.password-text');
                passwordTexts.forEach(element => {
                    element.textContent = '••••••••••••••••';
                });
            }
        } catch (error) {
            console.warn('Failed to clear sensitive data:', error);
        }
    }

    /**
     * Shows fatal error message that prevents app from functioning
     * @param {string} message - Error message to display
     */
    showFatalError(message) {
        const body = document.body;
        if (!body) return;

        body.innerHTML = `
            <div class="fatal-error">
                <h1>⚠️ Application Error</h1>
                <p>${Helpers.escapeHtml(message)}</p>
                <p>This application requires a modern browser with crypto API support.</p>
                <button onclick="location.reload()" class="retry-button">Retry</button>
            </div>
        `;

        // Add basic styling for error display
        const style = document.createElement('style');
        style.textContent = `
            .fatal-error {
                max-width: 600px;
                margin: 50px auto;
                padding: 40px;
                text-align: center;
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
                background: #fee;
                border: 2px solid #f00;
                border-radius: 8px;
            }
            .retry-button {
                margin-top: 20px;
                padding: 10px 20px;
                background: #007cba;
                color: white;
                border: none;
                border-radius: 4px;
                cursor: pointer;
            }
        `;
        document.head.appendChild(style);
    }

    /**
     * Shows non-fatal error message
     * @param {string} message - Error message to display
     */
    showError(message) {
        if (this.isInitialized && UIController.showError) {
            UIController.showError(message);
        } else {
            alert(message); // Fallback for early errors
        }
    }

    /**
     * Shows success message for initialization
     */
    showInitializationSuccess() {
        // Add a subtle success indicator
        const header = document.querySelector('.app-header');
        if (header) {
            header.classList.add('initialized');
        }
    }

    /**
     * Shows notification to user
     * @param {string} message - Notification message
     * @param {string} type - Notification type (success, error, info, warning)
     */
    showNotification(message, type = 'info') {
        // Create notification element
        const notification = Helpers.createElement('div', {
            className: `notification notification-${type}`
        }, message);

        // Add to page
        document.body.appendChild(notification);

        // Auto-remove after delay
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 5000);
    }

    /**
     * Gets application status information
     * @returns {Object} Application status
     */
    getStatus() {
        return {
            initialized: this.isInitialized,
            cryptoSupported: this.cryptoSupported,
            secureContext: window.isSecureContext,
            userAgent: navigator.userAgent,
            timestamp: new Date().toISOString()
        };
    }
}

// Create and initialize the application
const app = new PasswordGeneratorApp();

// Start the application
app.init();

// Export for debugging/testing
if (typeof window !== 'undefined') {
    window.PasswordGeneratorApp = app;
}
