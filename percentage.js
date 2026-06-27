"use strict";

const PercentageCalc = {

    // Helper: parse a number and check validity
    parse: function(id) {
        return parseFloat(document.getElementById(id).value);
    },

    showResult: function(resultId, text) {
        document.getElementById(resultId).innerText = text;
    },

    // 1. X is what % of Y?
    calcFindPercentage: function() {
        const x = this.parse('perc-x1');
        const y = this.parse('perc-y1');
        if (isNaN(x) || isNaN(y)) { App.showToast('Please fill in both fields.', 'error'); return; }
        if (y === 0) { App.showToast('Y cannot be zero.', 'error'); return; }
        const result = (x / y) * 100;
        const output = `Result: ${parseFloat(result.toFixed(4))}%`;
        this.showResult('perc-res1', output);
        if (typeof HistoryMgr !== 'undefined') {
            HistoryMgr.save("Percentage Calculator", `${x} is what % of ${y}`, output);
        }
        App.showToast('Calculated!');
    },

    // 2. What is X% of Y?
    calcValueOfPercentage: function() {
        const x = this.parse('perc-x2');
        const y = this.parse('perc-y2');
        if (isNaN(x) || isNaN(y)) { App.showToast('Please fill in both fields.', 'error'); return; }
        const result = (x / 100) * y;
        const output = `Result: ${parseFloat(result.toFixed(4))}`;
        this.showResult('perc-res2', output);
        if (typeof HistoryMgr !== 'undefined') {
            HistoryMgr.save("Percentage Calculator", `What is ${x}% of ${y}?`, output);
        }
        App.showToast('Calculated!');
    },

    // 3. Increase / Decrease by %
    calcIncreaseDecrease: function() {
        const val = this.parse('perc-x3');
        const pct = this.parse('perc-y3');
        const op  = document.getElementById('perc-op3').value;
        if (isNaN(val) || isNaN(pct)) { App.showToast('Please fill in both fields.', 'error'); return; }
        const change = (pct / 100) * val;
        const result = op === 'inc' ? val + change : val - change;
        const opStr  = op === 'inc' ? 'increased' : 'decreased';
        const output = `Result: ${parseFloat(result.toFixed(4))}`;
        this.showResult('perc-res3', output);
        if (typeof HistoryMgr !== 'undefined') {
            HistoryMgr.save("Percentage Calculator", `${val} ${opStr} by ${pct}%`, output);
        }
        App.showToast('Calculated!');
    },

    // 4. Percentage change from old → new
    calcChange: function() {
        const oldVal = this.parse('perc-x4');
        const newVal = this.parse('perc-y4');
        if (isNaN(oldVal) || isNaN(newVal)) { App.showToast('Please fill in both fields.', 'error'); return; }
        if (oldVal === 0) { App.showToast('Old value cannot be zero.', 'error'); return; }
        const change  = ((newVal - oldVal) / Math.abs(oldVal)) * 100;
        const prefix  = change >= 0 ? '▲ +' : '▼ ';
        const output  = `Result: ${prefix}${parseFloat(change.toFixed(4))}%`;
        this.showResult('perc-res4', output);
        if (typeof HistoryMgr !== 'undefined') {
            HistoryMgr.save("Percentage Calculator", `Change from ${oldVal} to ${newVal}`, output);
        }
        App.showToast('Calculated!');
    }
};
