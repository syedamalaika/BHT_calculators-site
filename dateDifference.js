"use strict";

const DateDiffCalc = {
    calculate: function() {
        const startVal = document.getElementById('diff-start-date').value;
        const endVal   = document.getElementById('diff-end-date').value;

        if (!startVal || !endVal) {
            App.showToast('Please select both start and end dates.', 'error');
            return;
        }

        const startDate = new Date(startVal);
        const endDate   = new Date(endVal);

        startDate.setHours(0, 0, 0, 0);
        endDate.setHours(0, 0, 0, 0);

        if (startDate > endDate) {
            App.showToast('Start date must be before end date.', 'error');
            return;
        }

        // ---- Precise difference in Y/M/D ----
        let years  = endDate.getFullYear() - startDate.getFullYear();
        let months = endDate.getMonth()    - startDate.getMonth();
        let days   = endDate.getDate()     - startDate.getDate();

        if (days < 0) {
            months--;
            const prevMonth = new Date(endDate.getFullYear(), endDate.getMonth(), 0);
            days += prevMonth.getDate();
        }
        if (months < 0) {
            years--;
            months += 12;
        }

        // ---- Total days ----
        const diffMs    = endDate - startDate;
        const totalDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        const totalWeeks = Math.floor(totalDays / 7);

        // ---- Working / Weekend days ----
        let workingDays = 0;
        let weekendDays = 0;
        const cursor = new Date(startDate);
        while (cursor <= endDate) {
            const day = cursor.getDay();
            if (day === 0 || day === 6) weekendDays++;
            else workingDays++;
            cursor.setDate(cursor.getDate() + 1);
        }

        // ---- Main result string ----
        let parts = [];
        if (years  > 0) parts.push(`${years} year${years  !== 1 ? 's' : ''}`);
        if (months > 0) parts.push(`${months} month${months !== 1 ? 's' : ''}`);
        if (days   > 0) parts.push(`${days} day${days   !== 1 ? 's' : ''}`);
        const mainResult = parts.length > 0 ? parts.join(', ') : 'Same day';

        // ---- Update UI ----
        document.getElementById('date-diff-main').innerText    = mainResult;
        document.getElementById('diff-total-days').innerText   = totalDays.toLocaleString();
        document.getElementById('diff-working-days').innerText = workingDays.toLocaleString();
        document.getElementById('diff-weekend-days').innerText = weekendDays.toLocaleString();
        document.getElementById('diff-weeks').innerText        = totalWeeks.toLocaleString();

        document.getElementById('date-diff-result-area').classList.remove('d-none');

        // ---- Save History ----
        if (typeof HistoryMgr !== 'undefined') {
            HistoryMgr.save("Date Difference", `${startVal} → ${endVal}`, mainResult);
        }
        App.showToast('Date difference calculated!');
    }
};
