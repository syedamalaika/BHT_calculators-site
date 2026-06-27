"use strict";

const HistoryMgr = {
    key: 'calcSuiteHistory',
    
    // Save a new record
    save: function(calculatorName, input, output) {
        try {
            const records = this.getAll();
            const newRecord = {
                id: Date.now().toString(),
                calculatorName: calculatorName,
                input: input,
                output: output,
                date: new Date().toLocaleDateString(),
                time: new Date().toLocaleTimeString()
            };
            records.unshift(newRecord); // Add to beginning
            localStorage.setItem(this.key, JSON.stringify(records));
            this.updateDashboardCount();
            if (document.getElementById('history').classList.contains('active-section')) {
                this.renderList();
            }
        } catch (e) {
            console.error("Error saving history:", e);
        }
    },
    
    // Get all records
    getAll: function() {
        try {
            const data = localStorage.getItem(this.key);
            return data ? JSON.parse(data) : [];
        } catch (e) {
            return [];
        }
    },
    
    // Delete single record
    delete: function(id) {
        let records = this.getAll();
        records = records.filter(r => r.id !== id);
        localStorage.setItem(this.key, JSON.stringify(records));
        this.renderList();
        this.updateDashboardCount();
        App.showToast('Record deleted');
    },
    
    // Clear all records
    clearAll: function() {
        if(confirm("Are you sure you want to clear all history?")) {
            localStorage.removeItem(this.key);
            this.renderList();
            this.updateDashboardCount();
            App.showToast('History cleared successfully');
        }
    },
    
    // Update dashboard counter
    updateDashboardCount: function() {
        const count = this.getAll().length;
        const countEl = document.getElementById('dashboard-history-count');
        if (countEl) countEl.innerText = count;
    },
    
    // Render the list in History section
    renderList: function() {
        const records = this.getAll();
        const listEl = document.getElementById('history-list');
        const emptyEl = document.getElementById('history-empty');
        const searchTerm = document.getElementById('history-search') ? document.getElementById('history-search').value.toLowerCase() : '';
        
        if (!listEl) return;
        
        listEl.innerHTML = '';
        
        const filteredRecords = records.filter(r => 
            r.calculatorName.toLowerCase().includes(searchTerm) || 
            r.input.toString().toLowerCase().includes(searchTerm) || 
            r.output.toString().toLowerCase().includes(searchTerm)
        );
        
        if (filteredRecords.length === 0) {
            emptyEl.classList.remove('d-none');
        } else {
            emptyEl.classList.add('d-none');
            
            filteredRecords.forEach(record => {
                const item = document.createElement('div');
                item.className = 'glass-element p-3 rounded-3 d-flex justify-content-between align-items-center slide-up';
                item.style.animationDuration = '0.3s';
                
                let icon = 'fa-calculator';
                if(record.calculatorName.includes('Scientific')) icon = 'fa-flask';
                else if(record.calculatorName.includes('Age')) icon = 'fa-cake-candles';
                else if(record.calculatorName.includes('BMI')) icon = 'fa-weight-scale';
                else if(record.calculatorName.includes('Discount')) icon = 'fa-tag';
                else if(record.calculatorName.includes('Percentage')) icon = 'fa-percent';
                else if(record.calculatorName.includes('Date')) icon = 'fa-calendar-days';
                else if(record.calculatorName.includes('GPA')) icon = 'fa-graduation-cap';
                
                item.innerHTML = `
                    <div class="d-flex align-items-start">
                        <div class="me-3 mt-1 text-primary"><i class="fa-solid ${icon} fa-lg"></i></div>
                        <div>
                            <div class="badge bg-secondary mb-1">${record.calculatorName}</div>
                            <div class="small text-muted mb-1">${record.input}</div>
                            <div class="fw-bold fs-5 text-main break-word">${record.output}</div>
                            <div class="small text-muted" style="font-size: 0.75rem;">${record.date} at ${record.time}</div>
                        </div>
                    </div>
                    <button class="btn btn-sm btn-outline-danger btn-icon" onclick="HistoryMgr.delete('${record.id}')" title="Delete">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                `;
                listEl.appendChild(item);
            });
        }
    },
    
    // Export to JSON
    exportJSON: function() {
        const records = this.getAll();
        if (records.length === 0) {
            App.showToast('No history to export', 'warning');
            return;
        }
        
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(records, null, 2));
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href", dataStr);
        downloadAnchorNode.setAttribute("download", "calc_suite_history.json");
        document.body.appendChild(downloadAnchorNode); // required for firefox
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
        
        App.showToast('History exported successfully');
    }
};
