"use strict";

const StandardCalc = {
    currentInput: '0',
    expression: '',
    shouldResetScreen: false,

    getDisplay: function() {
        return document.getElementById('std-result');
    },
    
    getExpressionDisplay: function() {
        return document.getElementById('std-expression');
    },

    updateDisplay: function() {
        this.getDisplay().innerText = this.currentInput;
        this.getExpressionDisplay().innerText = this.expression;
    },

    append: function(val) {
        if (this.shouldResetScreen) {
            if (!isNaN(val)) {
                this.currentInput = '';
            }
            this.shouldResetScreen = false;
        }
        
        // Handle operators
        if (['+', '-', '*', '/'].includes(val)) {
            // If the last character of expression is an operator and currentInput is empty (handled by resetting), change operator
            if (this.currentInput === '' && this.expression !== '') {
                this.expression = this.expression.slice(0, -1) + val;
            } else {
                this.expression += this.currentInput + val;
                this.currentInput = ''; // Wait for next number
            }
            this.updateDisplay();
            return;
        }
        
        // Handle decimal
        if (val === '.') {
            if (this.currentInput.includes('.')) return;
            if (this.currentInput === '') this.currentInput = '0';
        }
        
        // Handle special operations
        if (val === '%') {
            const result = parseFloat(this.currentInput) / 100;
            this.currentInput = result.toString();
            this.updateDisplay();
            return;
        }
        
        if (val === '1/x') {
            if (parseFloat(this.currentInput) === 0) {
                this.currentInput = "Cannot divide by zero";
                this.shouldResetScreen = true;
            } else {
                const result = 1 / parseFloat(this.currentInput);
                this.currentInput = result.toString();
            }
            this.updateDisplay();
            return;
        }
        
        if (val === 'x²') {
            const result = Math.pow(parseFloat(this.currentInput), 2);
            this.currentInput = result.toString();
            this.updateDisplay();
            return;
        }
        
        if (val === '√') {
            if (parseFloat(this.currentInput) < 0) {
                this.currentInput = "Invalid Input";
                this.shouldResetScreen = true;
            } else {
                const result = Math.sqrt(parseFloat(this.currentInput));
                this.currentInput = result.toString();
            }
            this.updateDisplay();
            return;
        }

        // Append number
        if (this.currentInput === '0' && val !== '.') {
            this.currentInput = val;
        } else {
            this.currentInput += val;
        }
        this.updateDisplay();
    },

    toggleSign: function() {
        if (this.currentInput === '0' || this.currentInput === '') return;
        if (this.currentInput.startsWith('-')) {
            this.currentInput = this.currentInput.substring(1);
        } else {
            this.currentInput = '-' + this.currentInput;
        }
        this.updateDisplay();
    },

    clearEntry: function() {
        this.currentInput = '0';
        this.updateDisplay();
    },

    clearAll: function() {
        this.currentInput = '0';
        this.expression = '';
        this.updateDisplay();
    },

    backspace: function() {
        if (this.shouldResetScreen) {
            this.clearAll();
            return;
        }
        this.currentInput = this.currentInput.slice(0, -1);
        if (this.currentInput === '' || this.currentInput === '-') {
            this.currentInput = '0';
        }
        this.updateDisplay();
    },

    calculate: function() {
        if (this.currentInput === '' && this.expression === '') return;
        
        let finalExpression = this.expression + (this.currentInput !== '' ? this.currentInput : '');
        
        // Remove trailing operator if user just hits equal
        if (['+', '-', '*', '/'].includes(finalExpression.slice(-1))) {
            finalExpression = finalExpression.slice(0, -1);
        }
        
        try {
            // Replace operators for eval
            let evalExpression = finalExpression;
            
            // Check for division by zero
            if (evalExpression.includes('/0') && !evalExpression.includes('/0.')) {
                throw new Error("Division by zero");
            }
            
            const result = eval(evalExpression);
            
            // Format result to avoid very long decimals
            let formattedResult = Number.isInteger(result) ? result : parseFloat(result.toFixed(10));
            
            const historyInput = finalExpression.replace(/\*/g, '×').replace(/\//g, '÷');
            
            this.expression = '';
            this.currentInput = formattedResult.toString();
            this.shouldResetScreen = true;
            this.updateDisplay();
            this.getExpressionDisplay().innerText = historyInput + ' =';
            
            // Save to history
            if (typeof HistoryMgr !== 'undefined') {
                HistoryMgr.save("Standard Calculator", historyInput, formattedResult);
            }
            
        } catch (error) {
            this.currentInput = "Error";
            this.shouldResetScreen = true;
            this.updateDisplay();
            App.showToast("Invalid Calculation", "error");
        }
    }
};

// Keyboard support
document.addEventListener('keydown', (e) => {
    // Only capture if Standard section is active
    if (!document.getElementById('standard-calc').classList.contains('active-section')) return;
    
    // Numbers
    if (/[0-9.]/.test(e.key)) {
        StandardCalc.append(e.key);
    }
    // Operators
    if (['+', '-', '*', '/'].includes(e.key)) {
        StandardCalc.append(e.key);
    }
    // Enter / Equal
    if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        StandardCalc.calculate();
    }
    // Backspace
    if (e.key === 'Backspace') {
        StandardCalc.backspace();
    }
    // Clear
    if (e.key === 'Escape') {
        StandardCalc.clearAll();
    }
});
