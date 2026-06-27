"use strict";

const GpaCalc = {
    rowCount: 0,

    // Grade-point mapping
    gradePoints: {
        'A+': 4.0, 'A': 4.0, 'A-': 3.7,
        'B+': 3.3, 'B': 3.0, 'B-': 2.7,
        'C+': 2.3, 'C': 2.0, 'C-': 1.7,
        'D+': 1.3, 'D': 1.0, 'D-': 0.7,
        'F':  0.0
    },

    gradeOptions: function() {
        const grades = ['A+','A','A-','B+','B','B-','C+','C','C-','D+','D','D-','F'];
        return grades.map(g => `<option value="${g}">${g}</option>`).join('');
    },

    addRow: function() {
        this.rowCount++;
        const id = this.rowCount;
        const tbody = document.getElementById('gpa-body');
        const tr = document.createElement('tr');
        tr.id = `gpa-row-${id}`;
        tr.innerHTML = `
            <td>
                <input type="text" class="form-control form-control-sm custom-input" placeholder="e.g. Mathematics" id="gpa-name-${id}">
            </td>
            <td>
                <input type="number" min="0" step="0.5" class="form-control form-control-sm custom-input" placeholder="3" id="gpa-credit-${id}">
            </td>
            <td>
                <select class="form-select form-select-sm custom-input" id="gpa-grade-${id}">
                    ${this.gradeOptions()}
                </select>
            </td>
            <td class="text-center">
                <button class="btn btn-outline-danger btn-icon btn-sm" onclick="GpaCalc.removeRow(${id})" title="Remove">
                    <i class="fa-solid fa-minus"></i>
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    },

    removeRow: function(id) {
        const row = document.getElementById(`gpa-row-${id}`);
        if (row) row.remove();
    },

    reset: function() {
        document.getElementById('gpa-body').innerHTML = '';
        document.getElementById('gpa-result-area').classList.add('d-none');
        this.rowCount = 0;
        // Add 3 default rows
        this.addRow(); this.addRow(); this.addRow();
    },

    calculate: function() {
        const rows = document.querySelectorAll('#gpa-body tr');
        if (rows.length === 0) {
            App.showToast('Please add at least one subject.', 'error');
            return;
        }

        let totalCredits = 0;
        let totalPoints  = 0;
        let hasError     = false;

        rows.forEach((row, idx) => {
            const id      = row.id.replace('gpa-row-', '');
            const credit  = parseFloat(document.getElementById(`gpa-credit-${id}`).value);
            const grade   = document.getElementById(`gpa-grade-${id}`).value;

            if (isNaN(credit) || credit <= 0) {
                App.showToast(`Row ${idx + 1}: Please enter a valid credit value.`, 'error');
                hasError = true;
                return;
            }

            const gradePoint = this.gradePoints[grade];
            if (gradePoint === undefined) {
                App.showToast(`Row ${idx + 1}: Invalid grade selected.`, 'error');
                hasError = true;
                return;
            }

            totalCredits += credit;
            totalPoints  += gradePoint * credit;
        });

        if (hasError) return;

        if (totalCredits === 0) {
            App.showToast('Total credits cannot be zero.', 'error');
            return;
        }

        const gpa = totalPoints / totalCredits;
        const gpaRounded = parseFloat(gpa.toFixed(2));

        // Performance level
        let performance;
        if (gpa >= 3.9)      performance = '🏆 Summa Cum Laude';
        else if (gpa >= 3.7) performance = '🥇 Magna Cum Laude';
        else if (gpa >= 3.5) performance = '🥈 Cum Laude';
        else if (gpa >= 3.0) performance = '✅ Good Standing';
        else if (gpa >= 2.0) performance = '📘 Satisfactory';
        else                 performance = '⚠️ Academic Probation';

        // Update UI
        document.getElementById('gpa-score').innerText       = gpaRounded;
        document.getElementById('gpa-performance').innerText = performance;
        document.getElementById('gpa-credits').innerText     = totalCredits;
        document.getElementById('gpa-points').innerText      = parseFloat(totalPoints.toFixed(2));
        document.getElementById('gpa-result-area').classList.remove('d-none');

        // Save history
        if (typeof HistoryMgr !== 'undefined') {
            HistoryMgr.save(
                "GPA Calculator",
                `${rows.length} subject${rows.length !== 1 ? 's' : ''}, ${totalCredits} total credits`,
                `GPA: ${gpaRounded} — ${performance}`
            );
        }
        App.showToast(`GPA: ${gpaRounded} — ${performance}`);
    },

    init: function() {
        // Add 3 default rows on load
        this.addRow(); this.addRow(); this.addRow();
    }
};

// Initialize GPA calculator rows on DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => GpaCalc.init());
