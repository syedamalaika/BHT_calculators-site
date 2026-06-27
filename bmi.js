"use strict";

const BmiCalc = {
    system: 'metric',

    setSystem: function(sys) {
        this.system = sys;
        // Toggle active tab
        document.querySelectorAll('#bmi-tabs .nav-link').forEach(tab => {
            tab.classList.toggle('active', tab.innerText.trim().toLowerCase() === sys);
        });
        // Toggle input groups
        document.getElementById('bmi-metric-inputs').classList.toggle('d-none', sys === 'imperial');
        document.getElementById('bmi-imperial-inputs').classList.toggle('d-none', sys === 'metric');
        document.getElementById('bmi-result-area').classList.add('d-none');
    },

    calculate: function() {
        let heightM, weightKg;

        if (this.system === 'metric') {
            const heightCm = parseFloat(document.getElementById('bmi-height-cm').value);
            const weightKgVal = parseFloat(document.getElementById('bmi-weight-kg').value);

            if (!heightCm || !weightKgVal || heightCm <= 0 || weightKgVal <= 0) {
                App.showToast('Please enter valid height and weight values.', 'error');
                return;
            }
            heightM  = heightCm / 100;
            weightKg = weightKgVal;
        } else {
            const ft  = parseFloat(document.getElementById('bmi-height-ft').value) || 0;
            const ins = parseFloat(document.getElementById('bmi-height-in').value) || 0;
            const lbs = parseFloat(document.getElementById('bmi-weight-lbs').value);

            if ((!ft && !ins) || !lbs || lbs <= 0) {
                App.showToast('Please enter valid height and weight values.', 'error');
                return;
            }
            const totalInches = (ft * 12) + ins;
            heightM  = totalInches * 0.0254;
            weightKg = lbs * 0.453592;
        }

        if (heightM <= 0) {
            App.showToast('Height must be greater than zero.', 'error');
            return;
        }

        const bmi = weightKg / (heightM * heightM);
        const bmiRounded = parseFloat(bmi.toFixed(1));

        // ---- Category ----
        let category, color, tips, progressWidth;
        const heightCmForRange = heightM * 100;
        const minHealthyKg = 18.5 * heightM * heightM;
        const maxHealthyKg = 24.9 * heightM * heightM;
        const minHealthyLbs = (minHealthyKg / 0.453592).toFixed(1);
        const maxHealthyLbs = (maxHealthyKg / 0.453592).toFixed(1);
        const healthyRange  = this.system === 'metric'
            ? `${minHealthyKg.toFixed(1)} kg – ${maxHealthyKg.toFixed(1)} kg`
            : `${minHealthyLbs} lbs – ${maxHealthyLbs} lbs`;

        if (bmi < 18.5) {
            category = 'Underweight'; color = '#0EA5E9';
            tips = 'Your BMI indicates you may be underweight. Consider a balanced diet rich in nutrients and consult a doctor.';
            progressWidth = Math.min((bmi / 18.5) * 25, 25);
        } else if (bmi < 25) {
            category = 'Normal Weight'; color = '#22C55E';
            tips = 'Great job! Your BMI is in the healthy range. Maintain a balanced diet and regular exercise to stay healthy.';
            progressWidth = 25 + ((bmi - 18.5) / (24.9 - 18.5)) * 25;
        } else if (bmi < 30) {
            category = 'Overweight'; color = '#F59E0B';
            tips = 'Your BMI suggests you are overweight. Consider a calorie-controlled diet and increasing physical activity.';
            progressWidth = 50 + ((bmi - 25) / (29.9 - 25)) * 25;
        } else {
            category = 'Obese'; color = '#EF4444';
            tips = 'Your BMI suggests obesity. Consulting a healthcare professional for a structured weight management plan is recommended.';
            progressWidth = Math.min(75 + ((bmi - 30) / 10) * 25, 100);
        }

        // ---- Update UI ----
        const scoreEl    = document.getElementById('bmi-score');
        const categoryEl = document.getElementById('bmi-category');
        const progressEl = document.getElementById('bmi-progress');

        scoreEl.innerText    = bmiRounded;
        scoreEl.style.color  = color;
        categoryEl.innerText = category;
        categoryEl.style.background = color;
        progressEl.style.width      = progressWidth + '%';
        progressEl.style.background = color;

        document.getElementById('bmi-healthy-range').innerText = healthyRange;
        document.getElementById('bmi-tips').innerText          = tips;
        document.getElementById('bmi-result-area').classList.remove('d-none');

        // ---- Save History ----
        if (typeof HistoryMgr !== 'undefined') {
            const inputDesc = this.system === 'metric'
                ? `Height: ${(heightM * 100).toFixed(1)} cm, Weight: ${weightKg.toFixed(1)} kg`
                : `Height: ${document.getElementById('bmi-height-ft').value}ft ${document.getElementById('bmi-height-in').value}in, Weight: ${document.getElementById('bmi-weight-lbs').value} lbs`;
            HistoryMgr.save("BMI Calculator", inputDesc, `BMI: ${bmiRounded} (${category})`);
        }
        App.showToast(`BMI: ${bmiRounded} — ${category}`);
    }
};
