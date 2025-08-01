# Contributing to Secure Password Generator

We love your input! We want to make contributing to this project as easy and transparent as possible, whether it's:

- Reporting a bug
- Discussing the current state of the code
- Submitting a fix
- Proposing new features
- Becoming a maintainer

## Development Process

We use GitHub to host code, to track issues and feature requests, as well as accept pull requests.

## Pull Requests

Pull requests are the best way to propose changes to the codebase. We actively welcome your pull requests:

1. Fork the repo and create your branch from `main`.
2. If you've added code that should be tested, add tests.
3. If you've changed APIs, update the documentation.
4. Ensure the test suite passes.
5. Make sure your code lints.
6. Issue that pull request!

## Code Style Guidelines

### General Principles
- **Write minimal code** - Solve problems with the fewest lines possible without sacrificing readability
- **Use descriptive naming** - Names should clearly convey purpose without requiring comments
- **Create modular components** - Keep functions under 25 lines and focused on single responsibilities
- **Follow existing patterns** - Maintain consistency with the established codebase architecture

### JavaScript Standards
```javascript
// Good - Descriptive function name, single purpose, under 25 lines
function generateSecurePassword(length, characterSet) {
    const array = new Uint32Array(length);
    crypto.getRandomValues(array);
    
    let password = '';
    for (let i = 0; i < length; i++) {
        const randomIndex = array[i] % characterSet.length;
        password += characterSet[randomIndex];
    }
    
    return password;
}

// Bad - Unclear name, too complex
function gen(l, cs, opts) {
    // Implementation that's hard to understand
}
```

### CSS Standards
```css
/* Good - Clear class names, organized properties */
.password-generator-button {
    padding: var(--spacing-md);
    background-color: var(--primary-color);
    border: none;
    border-radius: var(--radius-md);
    cursor: pointer;
}

/* Bad - Unclear names, disorganized */
.btn {
    cursor: pointer;
    padding: 10px;
    color: blue;
    border: none;
}
```

### HTML Standards
```html
<!-- Good - Semantic HTML, accessibility features -->
<section class="generator-section" aria-label="Password Generator Controls">
    <label for="password-length" class="control-label">
        Password Length: <span id="length-display">16</span>
    </label>
    <input 
        type="range" 
        id="password-length" 
        aria-describedby="length-help"
        min="4" 
        max="128" 
        value="16"
    >
</section>

<!-- Bad - Non-semantic, no accessibility -->
<div class="section">
    <div>Length: <span>16</span></div>
    <input type="range" min="4" max="128" value="16">
</div>
```

## Security Guidelines

Since this is a security-focused application, follow these requirements:

### Cryptographic Security
- Always use `crypto.getRandomValues()` for randomness
- Never use `Math.random()` for password generation
- Validate entropy calculations
- Test edge cases thoroughly

### Privacy Protection
- Never log passwords or sensitive data
- Avoid storing passwords in variables longer than necessary
- Clear sensitive data from memory when possible
- No network requests or external dependencies

### Input Validation
- Validate all user inputs at module boundaries
- Sanitize inputs to prevent XSS
- Handle edge cases gracefully
- Provide meaningful error messages

## Testing Requirements

All new features must include tests:

### Unit Tests
```javascript
// Test individual functions
runner.test('Password Generator - Basic generation', () => {
    const options = { uppercase: true, lowercase: true, numbers: true, symbols: true };
    const password = PasswordGenerator.generatePassword(16, options);
    runner.assertEqual(password.length, 16, 'Password should be correct length');
    runner.assertTrue(typeof password === 'string', 'Password should be a string');
});
```

### Integration Tests
```javascript
// Test complete workflows
runner.test('Integration - Full generation workflow', () => {
    const validation = Validator.validateGenerationParams(length, options, quantity);
    runner.assertTrue(validation.isValid, 'Parameters should be valid');
    
    const passwords = PasswordGenerator.generateMultiplePasswords(quantity, length, options);
    runner.assertEqual(passwords.length, quantity, 'Should generate correct quantity');
});
```

### Security Tests
```javascript
// Test security properties
runner.test('Security - No predictable patterns', () => {
    const passwords = [];
    for (let i = 0; i < 100; i++) {
        passwords.push(PasswordGenerator.generatePassword(16, options));
    }
    
    // Ensure passwords are unique and unpredictable
    const unique = new Set(passwords);
    runner.assertEqual(passwords.length, unique.size, 'All passwords should be unique');
});
```

## Documentation Standards

### Code Documentation
Use JSDoc for all public functions:

```javascript
/**
 * Generates a cryptographically secure password
 * @param {number} length - Password length (4-128)
 * @param {Object} options - Character set options
 * @param {boolean} options.uppercase - Include uppercase letters
 * @param {boolean} options.lowercase - Include lowercase letters
 * @param {boolean} options.numbers - Include numbers
 * @param {boolean} options.symbols - Include special characters
 * @returns {string} Generated password
 * @throws {Error} If length is invalid or no character types selected
 */
function generatePassword(length, options) {
    // Implementation
}
```

### README Updates
When adding features, update:
- Feature list
- Usage examples
- Configuration options
- Browser compatibility (if affected)

## Issue Reporting

### Bug Reports
Use this template:

**Describe the bug**
A clear and concise description of what the bug is.

**To Reproduce**
Steps to reproduce the behavior:
1. Go to '...'
2. Click on '....'
3. Scroll down to '....'
4. See error

**Expected behavior**
A clear and concise description of what you expected to happen.

**Environment:**
- Browser: [e.g. Chrome 91]
- OS: [e.g. macOS 11.4]
- HTTPS: [Yes/No]

**Console Errors**
If applicable, add console error messages.

### Feature Requests
Use this template:

**Is your feature request related to a problem?**
A clear and concise description of what the problem is.

**Describe the solution you'd like**
A clear and concise description of what you want to happen.

**Security Considerations**
How does this feature affect security or privacy?

**Additional context**
Add any other context or screenshots about the feature request.

## Performance Guidelines

### Code Performance
- Keep functions under 25 lines
- Avoid nested loops where possible
- Use efficient algorithms for character set operations
- Minimize DOM manipulations

### Loading Performance
- Keep total bundle size under 50KB
- Use CSS variables for theming
- Optimize images (if any)
- Minimize HTTP requests

### Runtime Performance
- Password generation should complete in < 100ms
- UI updates should be smooth (60fps)
- Memory usage should remain low
- Clean up event listeners properly

## Accessibility Requirements

### Keyboard Navigation
- All interactive elements must be keyboard accessible
- Logical tab order
- Escape key handling for modals/popups
- Enter/Space key support for custom buttons

### Screen Readers
- Proper ARIA labels and roles
- Descriptive alt text for images
- Form labels associated with inputs
- Status updates announced to screen readers

### Visual Accessibility
- Sufficient color contrast (WCAG AA)
- Scalable fonts and layouts
- Support for reduced motion preferences
- High contrast mode support

## Browser Support

Maintain compatibility with:
- Chrome 37+
- Firefox 34+
- Safari 10.1+
- Edge 79+

Test new features across all supported browsers.

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

## Questions?

Feel free to open an issue with any questions about contributing!
