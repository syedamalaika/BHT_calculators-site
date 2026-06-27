"use strict";

const ScientificCalc = {
    currentInput: '0',
    expression:   '',
    shouldResetScreen: false,
    angleMode: 'DEG', // 'DEG' | 'RAD'

    // ── Helpers ────────────────────────────────────────────────
    getDisplay:           function() { return document.getElementById('sci-result');     },
    getExpressionDisplay: function() { return document.getElementById('sci-expression'); },

    updateDisplay: function() {
        this.getDisplay().innerText           = this.currentInput;
        this.getExpressionDisplay().innerText = this.expression;
    },

    toggleAngle: function() {
        this.angleMode = this.angleMode === 'DEG' ? 'RAD' : 'DEG';
        document.getElementById('angle-mode').innerText = this.angleMode;
        App.showToast(`Angle mode: ${this.angleMode}`);
    },

    // Convert degrees → radians when in DEG mode
    toRad: function(x) {
        return this.angleMode === 'DEG' ? x * (Math.PI / 180) : x;
    },
    // Convert radians → degrees for inverse trig results when in DEG mode
    fromRad: function(x) {
        return this.angleMode === 'DEG' ? x * (180 / Math.PI) : x;
    },

    // ── Button handlers ────────────────────────────────────────
    append: function(val) {
        if (this.shouldResetScreen) {
            if (!['+', '-', '*', '/', '^', 'mod'].includes(val)) this.currentInput = '';
            this.shouldResetScreen = false;
        }

        // Arithmetic operators → flush current token into expression
        if (['+', '-', '*', '/'].includes(val)) {
            const last = this.expression.slice(-1);
            if (this.currentInput === '' && this.expression !== '' && !['+','-','*','/','('].includes(last)) {
                this.expression = this.expression.slice(0, -1) + val;
            } else {
                this.expression += this.currentInput + val;
                this.currentInput = '';
            }
            this.updateDisplay();
            return;
        }

        // Parentheses
        if (val === '(') {
            const prefix = (this.currentInput !== '0' && this.currentInput !== '') ? this.currentInput + '*(' : '(';
            this.expression  += prefix;
            this.currentInput = '0';
            this.updateDisplay();
            return;
        }
        if (val === ')') {
            this.expression  += this.currentInput + ')';
            this.currentInput = '';
            this.updateDisplay();
            return;
        }

        // Constants
        if (val === 'π') { this.currentInput = Math.PI.toString();  this.updateDisplay(); return; }
        if (val === 'e') { this.currentInput = Math.E.toString();   this.updateDisplay(); return; }

        // Factorial  (integer only)
        if (val === '!') {
            const n = parseInt(this.currentInput);
            if (isNaN(n) || n < 0) { this.currentInput = 'Error'; this.shouldResetScreen = true; }
            else this.currentInput = this.factorial(n).toString();
            this.updateDisplay();
            return;
        }

        // Power operator
        if (val === '^') {
            this.expression  += this.currentInput + '^';
            this.currentInput = '';
            this.updateDisplay();
            return;
        }

        // Modulus
        if (val === 'mod') {
            this.expression  += this.currentInput + ' mod ';
            this.currentInput = '';
            this.updateDisplay();
            return;
        }

        // Random
        if (val === 'rand') {
            this.currentInput = Math.random().toFixed(10).replace(/0+$/, '');
            this.updateDisplay();
            return;
        }

        // Absolute value of current token
        if (val === 'abs') {
            const n = parseFloat(this.currentInput);
            if (!isNaN(n)) this.currentInput = Math.abs(n).toString();
            this.updateDisplay();
            return;
        }

        // Decimal
        if (val === '.') {
            if (this.currentInput.includes('.')) return;
            if (this.currentInput === '') this.currentInput = '0';
        }

        // Digits
        if (this.currentInput === '0' && val !== '.') this.currentInput = val;
        else this.currentInput += val;
        this.updateDisplay();
    },

    // Append a function prefix like sin( cos( etc.
    appendFunc: function(funcName) {
        if (this.shouldResetScreen) { this.currentInput = ''; this.shouldResetScreen = false; }
        const prefix = (this.currentInput !== '0' && this.currentInput !== '') ? this.currentInput + '*' : '';
        this.expression  += prefix + funcName + '(';
        this.currentInput = '0';
        this.updateDisplay();
    },

    // ── Math helpers ───────────────────────────────────────────
    factorial: function(n) {
        if (n > 170) return Infinity;
        let r = 1;
        for (let i = 2; i <= n; i++) r *= i;
        return r;
    },

    clearAll: function() {
        this.currentInput = '0';
        this.expression   = '';
        this.updateDisplay();
    },

    backspace: function() {
        if (this.shouldResetScreen) { this.clearAll(); return; }
        this.currentInput = this.currentInput.slice(0, -1);
        if (this.currentInput === '' || this.currentInput === '-') this.currentInput = '0';
        this.updateDisplay();
    },

    // ── Core evaluation ─────────────────────────────────────────
    calculate: function() {
        if (this.currentInput === '' && this.expression === '') return;

        // Build the complete expression string
        let raw = this.expression + (this.currentInput !== '' ? this.currentInput : '');

        // Auto-close any unclosed parentheses
        const opens  = (raw.match(/\(/g) || []).length;
        const closes = (raw.match(/\)/g) || []).length;
        raw += ')'.repeat(Math.max(0, opens - closes));

        const originalExpr = raw;

        try {
            const result = this._evaluate(raw);

            if (result === null || result === undefined) throw new Error('null result');

            let formatted = Number.isInteger(result)
                ? result
                : parseFloat(result.toFixed(10));

            // Remove trailing zeros after decimal
            if (!Number.isInteger(formatted)) {
                formatted = parseFloat(formatted.toString());
            }

            this.getExpressionDisplay().innerText = originalExpr + ' =';
            this.currentInput     = formatted.toString();
            this.expression       = '';
            this.shouldResetScreen = true;
            this.updateDisplay();

            if (typeof HistoryMgr !== 'undefined') {
                HistoryMgr.save('Scientific Calculator', originalExpr, formatted);
            }

        } catch (err) {
            console.error('Sci calc error:', err);
            this.currentInput     = 'Error';
            this.shouldResetScreen = true;
            this.updateDisplay();
            App.showToast('Invalid expression', 'error');
        }
    },

    // ── Custom expression evaluator ────────────────────────────
    // Tokenises and evaluates the expression without using eval(),
    // supporting: +−×÷ ^ mod sin cos tan asin acos atan log ln sqrt
    _evaluate: function(expr) {
        // Normalise the string
        let e = expr.trim();
        // Replace display operators with JS counterparts
        e = e.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
        // Inject multiplication before opening parens where needed: 2( → 2*(
        e = e.replace(/(\d)\(/g, '$1*(');

        const tokens = this._tokenise(e);
        const result = this._parseExpr(tokens);
        if (tokens.pos < tokens.list.length) throw new Error('Unexpected token');
        return result;
    },

    _tokenise: function(e) {
        const list = [];
        let i = 0;
        while (i < e.length) {
            // Skip whitespace
            if (/\s/.test(e[i])) { i++; continue; }

            // Numbers (including decimals)
            if (/[\d.]/.test(e[i])) {
                let num = '';
                while (i < e.length && /[\d.]/.test(e[i])) num += e[i++];
                list.push({ type: 'NUM', val: parseFloat(num) });
                continue;
            }

            // Named functions / constants
            const funcs = ['asin','acos','atan','sin','cos','tan','log','ln','sqrt','abs','rand'];
            let matched = false;
            for (const fn of funcs) {
                if (e.slice(i, i + fn.length).toLowerCase() === fn) {
                    list.push({ type: 'FUNC', val: fn });
                    i += fn.length;
                    matched = true;
                    break;
                }
            }
            if (matched) continue;

            // mod keyword
            if (e.slice(i, i + 3).toLowerCase() === 'mod') {
                list.push({ type: 'OP', val: 'mod' }); i += 3; continue;
            }

            // Constants
            if (e.slice(i, i + 2) === 'pi' || e[i] === 'π') {
                list.push({ type: 'NUM', val: Math.PI });
                i += (e[i] === 'π' ? 1 : 2); continue;
            }
            if (e[i] === 'e' && (i + 1 >= e.length || !/[a-z]/i.test(e[i + 1]))) {
                list.push({ type: 'NUM', val: Math.E }); i++; continue;
            }

            // Single-char operators / parens
            if ('+-*/^()!'.includes(e[i])) {
                list.push({ type: e[i] === '(' ? 'LPAREN' : e[i] === ')' ? 'RPAREN' : e[i] === '!' ? 'FACT' : 'OP', val: e[i] });
                i++; continue;
            }

            throw new Error(`Unknown token: ${e[i]}`);
        }
        return { list, pos: 0 };
    },

    // Recursive-descent parser  (precedence: +- → */ mod → ^ → unary → postfix → atom)
    _parseExpr: function(t) { return this._parseAddSub(t); },

    _parseAddSub: function(t) {
        let left = this._parseMulDiv(t);
        while (t.pos < t.list.length && t.list[t.pos].type === 'OP' && ['+', '-'].includes(t.list[t.pos].val)) {
            const op = t.list[t.pos++].val;
            const right = this._parseMulDiv(t);
            left = op === '+' ? left + right : left - right;
        }
        return left;
    },

    _parseMulDiv: function(t) {
        let left = this._parsePower(t);
        while (t.pos < t.list.length && t.list[t.pos].type === 'OP' && ['*', '/', 'mod'].includes(t.list[t.pos].val)) {
            const op = t.list[t.pos++].val;
            const right = this._parsePower(t);
            if (op === '*')   left = left * right;
            else if (op === '/') {
                if (right === 0) throw new Error('Division by zero');
                left = left / right;
            } else left = left % right;
        }
        return left;
    },

    _parsePower: function(t) {
        let base = this._parseUnary(t);
        if (t.pos < t.list.length && t.list[t.pos].type === 'OP' && t.list[t.pos].val === '^') {
            t.pos++;
            const exp = this._parsePower(t); // right-associative
            base = Math.pow(base, exp);
        }
        return base;
    },

    _parseUnary: function(t) {
        if (t.pos < t.list.length && t.list[t.pos].type === 'OP' && t.list[t.pos].val === '-') {
            t.pos++;
            return -this._parseUnary(t);
        }
        if (t.pos < t.list.length && t.list[t.pos].type === 'OP' && t.list[t.pos].val === '+') {
            t.pos++;
            return this._parseUnary(t);
        }
        return this._parsePostfix(t);
    },

    _parsePostfix: function(t) {
        let val = this._parseAtom(t);
        while (t.pos < t.list.length && t.list[t.pos].type === 'FACT') {
            t.pos++;
            val = this.factorial(Math.round(val));
        }
        return val;
    },

    _parseAtom: function(t) {
        if (t.pos >= t.list.length) throw new Error('Unexpected end');
        const tok = t.list[t.pos];

        // Number literal
        if (tok.type === 'NUM') { t.pos++; return tok.val; }

        // Parenthesised expression
        if (tok.type === 'LPAREN') {
            t.pos++;
            const val = this._parseExpr(t);
            if (t.pos >= t.list.length || t.list[t.pos].type !== 'RPAREN') throw new Error('Missing )');
            t.pos++;
            return val;
        }

        // Function call
        if (tok.type === 'FUNC') {
            t.pos++;
            if (t.pos >= t.list.length || t.list[t.pos].type !== 'LPAREN') throw new Error('Expected ( after function');
            t.pos++; // consume '('
            const arg = this._parseExpr(t);
            if (t.pos >= t.list.length || t.list[t.pos].type !== 'RPAREN') throw new Error('Missing ) after function arg');
            t.pos++; // consume ')'
            return this._applyFunc(tok.val, arg);
        }

        throw new Error(`Unexpected token: ${tok.val}`);
    },

    _applyFunc: function(name, arg) {
        switch (name.toLowerCase()) {
            case 'sin':  return Math.sin(this.toRad(arg));
            case 'cos':  return Math.cos(this.toRad(arg));
            case 'tan':  return Math.tan(this.toRad(arg));
            case 'asin': return this.fromRad(Math.asin(arg));
            case 'acos': return this.fromRad(Math.acos(arg));
            case 'atan': return this.fromRad(Math.atan(arg));
            case 'log':  if (arg <= 0) throw new Error('log domain'); return Math.log10(arg);
            case 'ln':   if (arg <= 0) throw new Error('ln domain');  return Math.log(arg);
            case 'sqrt': if (arg < 0)  throw new Error('sqrt domain'); return Math.sqrt(arg);
            case 'abs':  return Math.abs(arg);
            case 'rand': return Math.random();
            default: throw new Error(`Unknown function: ${name}`);
        }
    }
};

// ── Keyboard support ───────────────────────────────────────────
document.addEventListener('keydown', (e) => {
    if (!document.getElementById('scientific-calc').classList.contains('active-section')) return;
    if (/[0-9.]/.test(e.key))                                   ScientificCalc.append(e.key);
    if (['+', '-', '*', '/'].includes(e.key))                   ScientificCalc.append(e.key);
    if (e.key === '(' || e.key === ')')                         ScientificCalc.append(e.key);
    if (e.key === '^')                                          ScientificCalc.append('^');
    if (e.key === '!')                                          ScientificCalc.append('!');
    if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); ScientificCalc.calculate(); }
    if (e.key === 'Backspace')                                  ScientificCalc.backspace();
    if (e.key === 'Escape')                                     ScientificCalc.clearAll();
});
