document.addEventListener('DOMContentLoaded', () => {
    const expressionDisplay = document.querySelector('.expression-display');
    const resultDisplay = document.querySelector('.result-display');
    const buttons = document.querySelectorAll('.btn');
    const calculator = document.querySelector('.calculator-glass');

    let currentExpression = '';
    let lastResult = 0;
    let shouldResetOnNextInput = false;

    // Initialize calculator
    updateDisplay();

    // Button click handler
    buttons.forEach(button => {
        button.addEventListener('click', () => {
            const value = button.getAttribute('data-value');
            
            // Add visual feedback
            button.style.transform = 'scale(0.92)';
            setTimeout(() => {
                button.style.transform = 'scale(1)';
            }, 150);
            
            handleInput(value);
        });
    });

    // Keyboard support
    document.addEventListener('keydown', (e) => {
        const key = e.key;
        
        // Map keyboard keys to calculator functions
        const keyMap = {
            '0': '0', '1': '1', '2': '2', '3': '3', '4': '4',
            '5': '5', '6': '6', '7': '7', '8': '8', '9': '9',
            '.': '.', '+': '+', '-': '-', '*': '*', '/': '/',
            '%': '%', 'Enter': '=', 'Escape': 'C', 'Backspace': '←'
        };

        if (keyMap[key]) {
            e.preventDefault();
            handleInput(keyMap[key]);
            
            // Add visual feedback for keyboard input
            const button = [...buttons].find(btn => 
                btn.getAttribute('data-value') === keyMap[key]);
            if (button) {
                button.style.transform = 'scale(0.92)';
                setTimeout(() => {
                    button.style.transform = 'scale(1)';
                }, 150);
            }
        }
    });

    function handleInput(value) {
        // Reset calculator if needed
        if (shouldResetOnNextInput && !['+', '-', '*', '/', '%'].includes(value)) {
            currentExpression = '';
            shouldResetOnNextInput = false;
        }

        switch (value) {
            case 'C':
                clearCalculator();
                break;
            case '←':
                backspace();
                break;
            case '=':
                calculateResult();
                break;
            case '%':
                handlePercentage();
                break;
            default:
                appendToExpression(value);
        }

        updateDisplay();
        calculateRealTime();
    }

    function appendToExpression(value) {
        // Prevent multiple decimals in a number
        if (value === '.' && currentExpression.split(/[\+\-\*\/%]/).pop().includes('.')) {
            return;
        }

        // Handle operator input
        const lastChar = currentExpression.slice(-1);
        const operators = ['+', '-', '*', '/', '%'];
        
        // Replace operator if last character is operator
        if (operators.includes(lastChar) && operators.includes(value)) {
            currentExpression = currentExpression.slice(0, -1) + value;
        } else {
            currentExpression += value;
        }
    }

    function calculateRealTime() {
        if (!currentExpression) {
            resultDisplay.textContent = '0';
            return;
        }

        // Prepare expression for evaluation
        let expression = currentExpression;
        const lastChar = expression.slice(-1);
        
        // Remove trailing operators for evaluation
        if (['+', '-', '*', '/', '%'].includes(lastChar)) {
            expression = expression.slice(0, -1);
        }

        // Handle percentage calculation
        if (expression.includes('%')) {
            expression = expression.replace(/(\d+\.?\d*)%/g, (match, num) => {
                return `(${num}/100)`;
            });
        }

        // Evaluate expression
        try {
            // Safe evaluation using Function
            const result = new Function(`return ${expression}`)();
            
            // Handle large numbers and decimals
            const formattedResult = formatResult(result);
            resultDisplay.textContent = formattedResult;
            lastResult = result;
        } catch (error) {
            // Handle division by zero
            if (expression.includes('/0')) {
                resultDisplay.textContent = 'Error: Div/0';
            } else {
                resultDisplay.textContent = 'Error';
            }
        }
    }

    function calculateResult() {
        if (!currentExpression) return;
        
        try {
            let expression = currentExpression;
            
            // Process percentages
            if (expression.includes('%')) {
                expression = expression.replace(/(\d+\.?\d*)%/g, (match, num) => {
                    return `(${num}/100)`;
                });
            }
            
            // Evaluate final result
            const result = new Function(`return ${expression}`)();
            const formattedResult = formatResult(result);
            
            // Update displays with animation
            expressionDisplay.textContent = currentExpression + ' =';
            resultDisplay.textContent = formattedResult;
            resultDisplay.style.animation = 'popIn 0.4s';
            
            setTimeout(() => {
                resultDisplay.style.animation = '';
            }, 400);
            
            // Prepare for next input
            currentExpression = formattedResult.toString();
            shouldResetOnNextInput = true;
            lastResult = result;
        } catch (error) {
            resultDisplay.textContent = 'Error';
            resultDisplay.style.color = '#ef4444';
            setTimeout(() => {
                resultDisplay.style.color = 'var(--text-light)';
            }, 1000);
        }
    }

    function handlePercentage() {
        if (!currentExpression) return;
        
        const lastChar = currentExpression.slice(-1);
        const operators = ['+', '-', '*', '/'];
        
        // Only add percentage if last character is a number
        if (!operators.includes(lastChar)) {
            currentExpression += '%';
        }
    }

    function clearCalculator() {
        currentExpression = '';
        expressionDisplay.textContent = '';
        resultDisplay.textContent = '0';
        shouldResetOnNextInput = false;
        lastResult = 0;
        
        // Add animation to display
        resultDisplay.style.animation = 'popOut 0.3s';
        setTimeout(() => {
            resultDisplay.style.animation = '';
        }, 300);
    }

    function backspace() {
        currentExpression = currentExpression.slice(0, -1);
        if (currentExpression === '') {
            resultDisplay.textContent = '0';
        }
        updateDisplay();
    }

    function updateDisplay() {
        expressionDisplay.textContent = currentExpression;
        
        // Add animation to expression display
        expressionDisplay.style.animation = 'fadeIn 0.3s';
        setTimeout(() => {
            expressionDisplay.style.animation = '';
        }, 300);
    }

    function formatResult(result) {
        // Handle very large numbers
        if (Math.abs(result) > 999999999) {
            return result.toExponential(4);
        }
        
        // Handle very small numbers
        if (Math.abs(result) < 0.000001 && result !== 0) {
            return result.toExponential(4);
        }
        
        // Format decimal numbers
        if (Number.isInteger(result)) {
            return result.toString();
        } else {
            // Limit to 8 decimal places
            return parseFloat(result.toFixed(8)).toString();
        }
    }

    // Add CSS animations dynamically
    const styleSheet = document.styleSheets[0];
    styleSheet.insertRule(`
        @keyframes popIn {
            0% { transform: scale(0.9); opacity: 0; }
            70% { transform: scale(1.05); }
            100% { transform: scale(1); opacity: 1; }
        }`, styleSheet.cssRules.length);
    
    styleSheet.insertRule(`
        @keyframes popOut {
            0% { transform: scale(1); opacity: 1; }
            100% { transform: scale(0.9); opacity: 0; }
        }`, styleSheet.cssRules.length);
    
    styleSheet.insertRule(`
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(5px); }
            to { opacity: 1; transform: translateY(0); }
        }`, styleSheet.cssRules.length);
});