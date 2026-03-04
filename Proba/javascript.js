function generateRandomData(){

    let count = parseInt(document.getElementById("randomCount").value);
    let min = parseFloat(document.getElementById("minValue").value);
    let max = parseFloat(document.getElementById("maxValue").value);

    if(count < 20 || min >= max){
        alert("Verifique los valores.");
        return;
    }

    let data = [];

    for(let i = 0; i < count; i++){
        data.push(Number((Math.random() * (max - min) + min).toFixed(2)));
    }

    // Mostrar en textarea
    document.getElementById("dataInput").value = data.join(", ");

    // 🔥 IMPORTANTE: ejecutar cálculo automáticamente
    destroyCharts();
    calculateStatistics(data);
}

function generateFrequencyTable(data, frequency, n) {

    let uniqueValues = [...new Set(data)];
    uniqueValues.sort((a,b) => a-b);

    let cumulative = 0;

    let labels = [];
    let fiData = [];
    let cumulativeData = [];
    let cumulativePercent = [];

    let tableHTML = `
    <div class="section">
        <h3>Tabla de Frecuencias</h3>
        <table border="1" cellpadding="5">
            <tr>
                <th>Valor</th>
                <th>fi</th>
                <th>fr</th>
                <th>Fi</th>
                <th>Fr</th>
            </tr>
    `;

    uniqueValues.forEach(value => {
        let fi = frequency[value];
        let fr = fi / n;
        cumulative += fi;
        let Fr = cumulative / n;

        labels.push(value);
        fiData.push(fi);
        cumulativeData.push(cumulative);
        cumulativePercent.push((cumulative/n)*100);

        tableHTML += `
            <tr>
                <td>${value}</td>
                <td>${fi}</td>
                <td>${fr.toFixed(3)}</td>
                <td>${cumulative}</td>
                <td>${Fr.toFixed(3)}</td>
            </tr>
        `;
    });

    tableHTML += "</table></div>";
    document.getElementById("frequencyTable").innerHTML = tableHTML;

    createHistogram(labels, fiData);
    createPolygon(labels, fiData);
    createOjiva(labels, cumulativeData);
    createPareto(labels, fiData, n);
}

function createHistogram(labels, data) {
    new Chart(document.getElementById("histogramChart"), {
        type: "bar",
        data: {
            labels: labels,
            datasets: [{
                label: "Frecuencia (fi)",
                data: data,
                backgroundColor: "rgba(54, 162, 235, 0.6)"
            }]
        }
    });
}

function createPolygon(labels, data) {
    new Chart(document.getElementById("polygonChart"), {
        type: "line",
        data: {
            labels: labels,
            datasets: [{
                label: "Frecuencia (fi)",
                data: data,
                borderColor: "rgba(255, 99, 132, 1)",
                fill: false,
                tension: 0.1
            }]
        }
    });
}

function createOjiva(labels, cumulativeData) {
    new Chart(document.getElementById("ojivaChart"), {
        type: "line",
        data: {
            labels: labels,
            datasets: [{
                label: "Frecuencia Acumulada (Fi)",
                data: cumulativeData,
                borderColor: "rgba(75, 192, 192, 1)",
                fill: false
            }]
        }
    });
}

function createPareto(labels, data, n) {

    let sorted = labels.map((value, index) => ({
        value: value,
        freq: data[index]
    }));

    sorted.sort((a,b) => b.freq - a.freq);

    let sortedLabels = sorted.map(item => item.value);
    let sortedData = sorted.map(item => item.freq);

    let cumulative = 0;
    let cumulativePercent = sortedData.map(freq => {
        cumulative += (freq/n)*100;
        return cumulative.toFixed(2);
    });

    new Chart(document.getElementById("paretoChart"), {
        data: {
            labels: sortedLabels,
            datasets: [
                {
                    type: "bar",
                    label: "Frecuencia",
                    data: sortedData,
                    backgroundColor: "rgba(153, 102, 255, 0.6)"
                },
                {
                    type: "line",
                    label: "% Acumulado",
                    data: cumulativePercent,
                    borderColor: "red",
                    yAxisID: 'y1'
                }
            ]
        },
        options: {
            scales: {
                y: {
                    beginAtZero: true
                },
                y1: {
                    position: 'right',
                    beginAtZero: true,
                    max: 100
                }
            }
        }
    });
}

function calculateProbability(){

    let input=document.getElementById("dataInput").value.trim();
    let values=input.split(/[\n,]+/).map(v=>Number(v)).filter(v=>!isNaN(v));

    if(values.length<1){
        alert("Ingrese datos primero.");
        return;
    }

    let condition=document.getElementById("condition").value;
    let k=parseFloat(document.getElementById("kValue").value);

    let favorable=0;

    values.forEach(x=>{
        if(
            (condition==">=" && x>=k) ||
            (condition=="<=" && x<=k) ||
            (condition==">" && x>k) ||
            (condition=="<" && x<k) ||
            (condition=="==" && x==k)
        ){
            favorable++;
        }
    });

    let probability=favorable/values.length;

    // Mostrar espacio muestral único
    let unique=[...new Set(values)].sort((a,b)=>a-b);
    document.getElementById("sampleSpace").innerText=unique.join(", ");

    document.getElementById("probResult").innerHTML=
    `Favorable: ${favorable} <br>
     Total: ${values.length} <br>
     <strong>P(E) = ${probability.toFixed(4)}</strong>`;
}