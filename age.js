"use strict";

const AgeCalc = {
    calculate: function() {
        const dobInput = document.getElementById('dob-input').value;
        const compareInput = document.getElementById('compare-date-input').value;

        if (!dobInput) {
            App.showToast('Please enter a valid date of birth.', 'error');
            return;
        }

        const dob = new Date(dobInput);
        const compareDate = compareInput ? new Date(compareInput) : new Date();

        // Normalize time to midnight to avoid timezone issues
        dob.setHours(0, 0, 0, 0);
        compareDate.setHours(0, 0, 0, 0);

        if (dob > compareDate) {
            App.showToast('Date of birth cannot be in the future.', 'error');
            return;
        }

        // ---- Precise age in Y/M/D ----
        let years = compareDate.getFullYear() - dob.getFullYear();
        let months = compareDate.getMonth() - dob.getMonth();
        let days = compareDate.getDate() - dob.getDate();

        if (days < 0) {
            months--;
            const prevMonth = new Date(compareDate.getFullYear(), compareDate.getMonth(), 0);
            days += prevMonth.getDate();
        }
        if (months < 0) {
            years--;
            months += 12;
        }

        // ---- Total values ----
        const diffMs = compareDate - dob;
        const totalDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        const totalWeeks = Math.floor(totalDays / 7);
        const totalMonths = years * 12 + months;
        const totalHours = totalDays * 24;
        const totalMinutes = totalHours * 60;
        const totalSeconds = totalMinutes * 60;

        // ---- Next Birthday ----
        let nextBirthday = new Date(compareDate.getFullYear(), dob.getMonth(), dob.getDate());
        if (nextBirthday <= compareDate) {
            nextBirthday = new Date(compareDate.getFullYear() + 1, dob.getMonth(), dob.getDate());
        }
        const daysUntilBirthday = Math.ceil((nextBirthday - compareDate) / (1000 * 60 * 60 * 24));

        // ---- Day of birth ----
        const days_of_week = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const dayOfBirth = days_of_week[dob.getDay()];

        // ---- Leap year ----
        const birthYear = dob.getFullYear();
        const isLeap = (birthYear % 4 === 0 && birthYear % 100 !== 0) || (birthYear % 400 === 0);

        // ---- Update UI ----
        const mainResult = `${years} Years, ${months} Months, ${days} Days`;
        document.getElementById('age-main-result').innerText = mainResult;
        document.getElementById('age-months').innerText = totalMonths.toLocaleString();
        document.getElementById('age-weeks').innerText = totalWeeks.toLocaleString();
        document.getElementById('age-days').innerText = totalDays.toLocaleString();
        document.getElementById('age-hours').innerText = totalHours.toLocaleString();
        document.getElementById('age-minutes').innerText = totalMinutes.toLocaleString();
        document.getElementById('age-seconds').innerText = totalSeconds.toLocaleString();
        document.getElementById('next-birthday-countdown').innerText = `${daysUntilBirthday} day${daysUntilBirthday !== 1 ? 's' : ''} away`;
        document.getElementById('dob-day-info').innerHTML = `Born on a <strong>${dayOfBirth}</strong> &bull; Birth year <strong>${isLeap ? 'was' : 'was not'} a Leap Year</strong>`;

        document.getElementById('age-result-area').classList.remove('d-none');

        // ---- Save History ----
        if (typeof HistoryMgr !== 'undefined') {
            HistoryMgr.save("Age Calculator", `DOB: ${dobInput}`, mainResult);
        }
        App.showToast('Age calculated successfully!');
    }
};
