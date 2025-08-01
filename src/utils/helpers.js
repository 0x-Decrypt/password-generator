/**
 * Helper Utilities - Common utility functions for the password generator
 * Provides DOM manipulation, event handling, and data formatting helpers
 */

const Helpers = {
    /**
     * Safely gets element by ID with error handling
     * @param {string} id - Element ID to find
     * @returns {HTMLElement|null} Found element or null
     */
    getElementById(id) {
        try {
            return document.getElementById(id);
        } catch (error) {
            console.error(`Failed to find element with ID: ${id}`, error);
            return null;
        }
    },

    /**
     * Safely gets elements by class name
     * @param {string} className - Class name to find
     * @returns {HTMLCollection|Array} Found elements or empty array
     */
    getElementsByClassName(className) {
        try {
            return document.getElementsByClassName(className);
        } catch (error) {
            console.error(`Failed to find elements with class: ${className}`, error);
            return [];
        }
    },

    /**
     * Debounces function calls to prevent excessive execution
     * @param {Function} func - Function to debounce
     * @param {number} delay - Delay in milliseconds
     * @returns {Function} Debounced function
     */
    debounce(func, delay) {
        let timeoutId;
        return function(...args) {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => func.apply(this, args), delay);
        };
    },

    /**
     * Formats large numbers with appropriate suffixes
     * @param {number} num - Number to format
     * @returns {string} Formatted number string
     */
    formatLargeNumber(num) {
        if (num >= 1e12) {
            return (num / 1e12).toFixed(1) + 'T';
        } else if (num >= 1e9) {
            return (num / 1e9).toFixed(1) + 'B';
        } else if (num >= 1e6) {
            return (num / 1e6).toFixed(1) + 'M';
        } else if (num >= 1e3) {
            return (num / 1e3).toFixed(1) + 'K';
        }
        return num.toString();
    },

    /**
     * Safely parses integer with fallback value
     * @param {any} value - Value to parse
     * @param {number} fallback - Fallback value if parsing fails
     * @returns {number} Parsed integer or fallback
     */
    safeParseInt(value, fallback = 0) {
        const parsed = parseInt(value, 10);
        return isNaN(parsed) ? fallback : parsed;
    },

    /**
     * Creates HTML element with attributes and content
     * @param {string} tag - HTML tag name
     * @param {Object} attributes - Element attributes
     * @param {string} content - Element content
     * @returns {HTMLElement} Created element
     */
    createElement(tag, attributes = {}, content = '') {
        const element = document.createElement(tag);
        
        Object.entries(attributes).forEach(([key, value]) => {
            if (key === 'className') {
                element.className = value;
            } else if (key === 'dataset') {
                Object.entries(value).forEach(([dataKey, dataValue]) => {
                    element.dataset[dataKey] = dataValue;
                });
            } else {
                element.setAttribute(key, value);
            }
        });
        
        if (content) {
            element.textContent = content;
        }
        
        return element;
    },

    /**
     * Adds event listener with error handling
     * @param {HTMLElement} element - Element to add listener to
     * @param {string} event - Event type
     * @param {Function} handler - Event handler function
     * @param {Object} options - Event listener options
     */
    addEventListener(element, event, handler, options = {}) {
        if (!element || typeof handler !== 'function') {
            console.error('Invalid element or handler for event listener');
            return;
        }

        try {
            element.addEventListener(event, handler, options);
        } catch (error) {
            console.error(`Failed to add event listener for ${event}:`, error);
        }
    },

    /**
     * Shows/hides element with smooth transition
     * @param {HTMLElement} element - Element to show/hide
     * @param {boolean} show - True to show, false to hide
     * @param {string} display - Display style when shown
     */
    toggleElement(element, show, display = 'block') {
        if (!element) return;

        if (show) {
            element.style.display = display;
            element.classList.remove('hidden');
        } else {
            element.style.display = 'none';
            element.classList.add('hidden');
        }
    },

    /**
     * Escapes HTML to prevent XSS attacks
     * @param {string} text - Text to escape
     * @returns {string} Escaped HTML text
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },

    /**
     * Generates unique ID for elements
     * @param {string} prefix - Optional prefix for ID
     * @returns {string} Unique ID string
     */
    generateUniqueId(prefix = 'id') {
        return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    },

    /**
     * Animates numeric value changes
     * @param {HTMLElement} element - Element to animate
     * @param {number} from - Starting value
     * @param {number} to - Ending value
     * @param {number} duration - Animation duration in ms
     * @param {Function} formatter - Optional value formatter
     */
    animateValue(element, from, to, duration = 500, formatter = null) {
        if (!element) return;

        const startTime = performance.now();
        const difference = to - from;

        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Easing function (ease-out)
            const easeOut = 1 - Math.pow(1 - progress, 3);
            const currentValue = from + (difference * easeOut);
            
            const displayValue = formatter ? 
                formatter(currentValue) : 
                Math.round(currentValue);
            
            element.textContent = displayValue;
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        
        requestAnimationFrame(animate);
    },

    /**
     * Validates email format (basic validation)
     * @param {string} email - Email to validate
     * @returns {boolean} True if valid email format
     */
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    },

    /**
     * Gets current timestamp in various formats
     * @param {string} format - Format type ('iso', 'timestamp', 'readable')
     * @returns {string|number} Formatted timestamp
     */
    getTimestamp(format = 'iso') {
        const date = new Date();
        
        switch (format) {
            case 'timestamp':
                return date.getTime();
            case 'readable':
                return date.toLocaleString();
            case 'iso':
            default:
                return date.toISOString();
        }
    }
};
