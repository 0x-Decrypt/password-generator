/**
 * Clipboard Utility - Handles copying passwords to clipboard with fallback support
 * Provides secure clipboard operations with user feedback
 */

const ClipboardManager = {
    /**
     * Copies text to clipboard using modern Clipboard API with fallback
     * @param {string} text - Text to copy to clipboard
     * @returns {Promise<Object>} Result of copy operation
     */
    async copyToClipboard(text) {
        if (!text || typeof text !== 'string') {
            return {
                success: false,
                error: 'Invalid text provided for copying'
            };
        }

        try {
            // Try modern Clipboard API first
            if (this.isClipboardAPISupported()) {
                await navigator.clipboard.writeText(text);
                return {
                    success: true,
                    method: 'clipboard-api'
                };
            }

            // Fallback to execCommand method
            const result = this.copyUsingExecCommand(text);
            return result;

        } catch (error) {
            return {
                success: false,
                error: error.message,
                fallback: 'manual-copy'
            };
        }
    },

    /**
     * Checks if modern Clipboard API is supported
     * @returns {boolean} True if Clipboard API is available
     */
    isClipboardAPISupported() {
        return navigator.clipboard && 
               typeof navigator.clipboard.writeText === 'function' &&
               window.isSecureContext;
    },

    /**
     * Fallback method using execCommand for older browsers
     * @param {string} text - Text to copy
     * @returns {Object} Result of copy operation
     */
    copyUsingExecCommand(text) {
        const textArea = this.createTemporaryTextArea(text);
        
        try {
            document.body.appendChild(textArea);
            textArea.select();
            textArea.setSelectionRange(0, 99999); // For mobile devices
            
            const successful = document.execCommand('copy');
            document.body.removeChild(textArea);
            
            return {
                success: successful,
                method: 'exec-command'
            };
        } catch (error) {
            document.body.removeChild(textArea);
            return {
                success: false,
                error: error.message
            };
        }
    },

    /**
     * Creates temporary textarea element for copying
     * @param {string} text - Text to put in textarea
     * @returns {HTMLTextAreaElement} Configured textarea element
     */
    createTemporaryTextArea(text) {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        textArea.setAttribute('readonly', '');
        return textArea;
    },

    /**
     * Provides user-friendly feedback for copy operations
     * @param {Object} result - Result from copyToClipboard
     * @returns {string} User-friendly message
     */
    getFeedbackMessage(result) {
        if (result.success) {
            return 'Password copied to clipboard!';
        }

        if (result.fallback === 'manual-copy') {
            return 'Unable to copy automatically. Please copy the password manually.';
        }

        return 'Failed to copy password. Please copy manually.';
    },

    /**
     * Clears clipboard content (if supported)
     * @returns {Promise<boolean>} True if cleared successfully
     */
    async clearClipboard() {
        try {
            if (this.isClipboardAPISupported()) {
                await navigator.clipboard.writeText('');
                return true;
            }
            return false;
        } catch (error) {
            return false;
        }
    },

    /**
     * Shows temporary visual feedback for copy operations
     * @param {HTMLElement} element - Element to show feedback on
     * @param {string} message - Feedback message
     * @param {number} duration - Duration in milliseconds
     */
    showCopyFeedback(element, message, duration = 2000) {
        const originalText = element.textContent;
        const originalClass = element.className;
        
        element.textContent = message;
        element.classList.add('copy-success');
        
        setTimeout(() => {
            element.textContent = originalText;
            element.className = originalClass;
        }, duration);
    }
};
