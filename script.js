document.addEventListener('DOMContentLoaded', () => {
    // UI Elements
    const form = document.getElementById('predictionForm');
    const resultsPanel = document.getElementById('resultsPanel');
    const dropZone = document.getElementById('dropZone');
    const fileUpload = document.getElementById('fileUpload');
    const browseBtn = document.getElementById('browseBtn');
    const fileInfo = document.getElementById('fileInfo');

    // Result Elements
    const resType = document.getElementById('resType');
    const resRisk = document.getElementById('resRisk');
    const riskBar = document.getElementById('riskBar');
    const factorsList = document.getElementById('factorsList');
    
    // Chart Instance
    let radarChart = null;

    // File Upload Handlers (Simulation)
    browseBtn.addEventListener('click', () => fileUpload.click());

    fileUpload.addEventListener('change', (e) => {
        if(e.target.files.length > 0) {
            handleFile(e.target.files[0]);
        }
    });

    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('dragover');
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('dragover');
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('dragover');
        if(e.dataTransfer.files.length > 0) {
            handleFile(e.dataTransfer.files[0]);
        }
    });

    function handleFile(file) {
        if(file.name.endsWith('.csv')) {
            fileInfo.textContent = `Attached: ${file.name}`;
            fileInfo.classList.remove('hidden');
            
            // Mock input population
            document.getElementById('age').value = 45;
            document.getElementById('glucose').value = 210;
            document.getElementById('bmi').value = 32.5;
            document.getElementById('insulin').value = 18;
        } else {
            alert('Please upload a valid CSV file.');
        }
    }

    // Prediction Logic
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        // Retrieve data
        const age = parseFloat(document.getElementById('age').value);
        const glucose = parseFloat(document.getElementById('glucose').value);
        const bmi = parseFloat(document.getElementById('bmi').value);
        const insulin = parseFloat(document.getElementById('insulin').value);

        // Core Rule-Based Logic
        let typeResult = "";
        let riskLevel = "";
        let riskProgress = 0;
        let riskColor = "";
        
        let factors = [];

        if(glucose > 180) {
            typeResult = "Type 2 Diabetes";
            riskLevel = "High";
            riskProgress = 90;
            riskColor = "#ef4444"; // red
        } else {
            typeResult = "Normal / Type 1 Risk";
            riskLevel = (glucose > 140 || bmi > 30) ? "Medium" : "Low";
            riskProgress = riskLevel === "Medium" ? 50 : 20;
            riskColor = riskLevel === "Medium" ? "#f59e0b" : "#10b981"; // yellow / green
            
            if (glucose < 100 && bmi < 25) {
                typeResult = "Normal (Healthy)";
            }
        }

        // Highlight Important Factors
        if (glucose > 180) factors.push(`Critically High Glucose (${glucose} mg/dL)`);
        else if (glucose > 140) factors.push(`Elevated Glucose (${glucose} mg/dL)`);
        
        if (bmi > 30) factors.push(`High BMI (${bmi}) - Obesity Grade`);
        else if (bmi >= 25) factors.push(`Overweight BMI (${bmi})`);
        
        if (age > 45 && riskLevel !== "Low") factors.push(`Age Risk Factor (${age} Yrs)`);
        if (insulin > 16) factors.push(`High Fasting Insulin (${insulin} µU/mL)`);

        if(factors.length === 0) {
            factors.push("All metrics appear to be in healthy ranges.");
        }

        // Update DOM
        resType.textContent = typeResult;
        resType.style.color = riskColor;
        
        resRisk.textContent = riskLevel;
        resRisk.style.color = riskColor;
        
        riskBar.style.width = '0%';
        riskBar.style.backgroundColor = riskColor;
        
        // Populate factors
        factorsList.innerHTML = '';
        factors.forEach(f => {
            const li = document.createElement('li');
            li.textContent = f;
            factorsList.appendChild(li);
        });

        // Show Results Panel
        resultsPanel.classList.remove('hidden');

        // Animate Progress Bar safely
        setTimeout(() => {
            riskBar.style.width = riskProgress + '%';
        }, 100);

        // Render Chart
        renderChart([glucose, bmi * 5, insulin * 5, age * 2]); // Scaled for visual radar chart parity
        
        // Scroll to results on mobile
        if(window.innerWidth < 768) {
            resultsPanel.scrollIntoView({behavior: 'smooth'});
        }
    });

    function renderChart(dataArr) {
        const ctx = document.getElementById('radarChart').getContext('2d');
        
        if (radarChart) {
            radarChart.destroy();
        }

        radarChart = new Chart(ctx, {
            type: 'radar',
            data: {
                labels: ['Glucose', 'BMI (Scaled)', 'Insulin (Scaled)', 'Age (Scaled)'],
                datasets: [{
                    label: 'Patient Profile',
                    data: dataArr,
                    backgroundColor: 'rgba(79, 70, 229, 0.2)',
                    borderColor: 'rgba(79, 70, 229, 1)',
                    pointBackgroundColor: 'rgba(79, 70, 229, 1)',
                    pointBorderColor: '#fff',
                    pointHoverBackgroundColor: '#fff',
                    pointHoverBorderColor: 'rgba(79, 70, 229, 1)'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    r: {
                        angleLines: { color: 'rgba(0, 0, 0, 0.1)' },
                        grid: { color: 'rgba(0, 0, 0, 0.1)' },
                        pointLabels: { color: 'rgba(0, 0, 0, 0.7)', font: { family: 'Inter', size: 12 } },
                        ticks: { display: false } // Hide ticks for clean look
                    }
                },
                plugins: {
                    legend: { display: false }
                }
            }
        });
    }
});
