// analytics.js
import {
    getAllProgressData,
    filterByRange,
    calculateMetrics,
    getChartData,
    getAttributesChartData
} from './analytics-data.js';

// Configuración de temas para Chart.js
Chart.defaults.color = '#ffffff';
Chart.defaults.borderColor = 'rgba(255, 255, 255, 0.1)';

let progressChart, skillsChart;
let allData = [];
let currentRange = 'total';

// Inicialización principal
window.addEventListener('DOMContentLoaded', () => {
    allData = getAllProgressData();
    renderRangeFilter();
    updateAnalytics(currentRange);
    initSkillsChart();
    initAnimations();
});

// Renderizar botones de filtro de rango
function renderRangeFilter() {
    const container = document.createElement('div');
    container.className = 'range-filter mb-3';
    const ranges = [
        { key: 'diario', label: 'Diario' },
        { key: 'semanal', label: 'Semanal' },
        { key: 'mensual', label: 'Mensual' },
        { key: 'total', label: 'Total' }
    ];
    ranges.forEach(r => {
        const btn = document.createElement('button');
        btn.className = 'btn btn-outline-primary btn-sm me-2';
        btn.textContent = r.label;
        btn.onclick = () => {
            currentRange = r.key;
            updateAnalytics(currentRange);
            document.querySelectorAll('.range-filter button').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        };
        if (r.key === currentRange) btn.classList.add('active');
        container.appendChild(btn);
    });
    const wrapper = document.querySelector('.analytics-wrapper');
    wrapper.insertBefore(container, wrapper.firstChild);
}

// Actualizar todo el panel de analíticas
function updateAnalytics(range) {
    const filtered = filterByRange(allData, range);
    const metrics = calculateMetrics(filtered);
    updateMetricsPanel(metrics);
    updateProgressChart(filtered);
    updateSkillsChart(filtered); // ahora dinámico
    updateActivityCalendar(filtered);
    updateGoalsList(filtered);
    updateAttributesCards(metrics.atributos); // tarjetas de atributos
    updateAchievementsSummary(allData); // resumen de logros
    updateLevelAndExpUI(); // actualiza nivel y EXP
}

// 1. Calcular EXP y nivel a partir de los progresos
function calculateLevelAndExp(allData) {
    // Puedes ajustar estos valores según tu sistema de progresión
    const expPorActividad = 10; // Cada checklist completado da 10 EXP
    const expBase = 100; // EXP base para el primer nivel
    const expFactor = 1.2; // Cada nivel requiere 20% más EXP
    let totalExp = 0;
    allData.forEach(d => {
        totalExp += (d.tareas?.completadas || 0) * expPorActividad;
        totalExp += (d.metas?.completadas || 0) * expPorActividad;
        totalExp += (d.objetivos?.completados || 0) * expPorActividad;
    });
    // Calcular nivel y exp restante
    let level = 1;
    let expToLevel = expBase;
    let expRestante = totalExp;
    while (expRestante >= expToLevel) {
        expRestante -= expToLevel;
        level++;
        expToLevel = Math.round(expBase * Math.pow(expFactor, level - 1));
    }
    return {
        level,
        exp: expRestante,
        expToLevel
    };
}

// Actualizar UI de nivel y EXP
function updateLevelAndExpUI() {
    const { level, exp, expToLevel } = calculateLevelAndExp(allData);
    // Nivel
    const levelSpan = document.querySelector('.level-info .level');
    if (levelSpan) levelSpan.textContent = `Nivel ${level}`;
    // EXP
    const expText = document.querySelector('.level-info .exp-text');
    if (expText) expText.textContent = `${exp} / ${expToLevel} EXP`;
    // Barra de EXP
    const expFill = document.querySelector('.level-info .exp-fill');
    if (expFill) {
        const percent = (exp / expToLevel) * 100;
        expFill.style.width = percent + '%';
    }
}

// Actualizar métricas clave
function updateMetricsPanel(metrics) {
    const metricValues = document.querySelectorAll('.metric-card .metric-value');
    
    // Verificar que existan los elementos antes de actualizar
    if (metricValues.length >= 4) {
        // Racha de hábitos máxima
        metricValues[0].textContent = metrics.rachaHabitos;
        // Porcentaje de tareas completadas
        const tareasPorc = metrics.tareas?.total ? Math.round((metrics.tareas.completadas / metrics.tareas.total) * 100) : 0;
        metricValues[1].textContent = tareasPorc + '%';
        // Porcentaje de metas completadas
        const metasPorc = metrics.metas?.total ? Math.round((metrics.metas.completadas / metrics.metas.total) * 100) : 0;
        metricValues[2].textContent = metasPorc + '%';
        // Porcentaje de objetivos completados
        const objPorc = metrics.objetivos?.total ? Math.round((metrics.objetivos.completados / metrics.objetivos.total) * 100) : 0;
        metricValues[3].textContent = objPorc + '%';
    }
}

// Gráfico de Progreso en el Tiempo
function updateProgressChart(filteredData) {
    const chartElement = document.getElementById('progressChart');
    if (!chartElement) return;
    
    const ctx = chartElement.getContext('2d');
    const { labels, values } = getChartData(filteredData, 'tareas');
    
    if (progressChart) progressChart.destroy();
    
    const gradient = ctx.createLinearGradient(0, 0, 0, 400);
    gradient.addColorStop(0, 'rgba(52, 152, 219, 0.5)');
    gradient.addColorStop(1, 'rgba(52, 152, 219, 0.0)');
    
    progressChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels,
            datasets: [{
                label: 'Progreso de Tareas (%)',
                data: values,
                fill: true,
                backgroundColor: gradient,
                borderColor: '#3498db',
                tension: 0.4,
                pointBackgroundColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { beginAtZero: true, max: 100, grid: { color: 'rgba(255,255,255,0.1)' } },
                x: { grid: { display: false } }
            }
        }
    });
}

// Tarjetas de atributos (fuerza, intelecto, vitalidad, agilidad)
function updateAttributesCards(atributos) {
    const attrs = ['fuerza', 'intelecto', 'vitalidad', 'agilidad'];
    const attributeElements = document.querySelectorAll('.attributes-grid .attribute');
    
    attributeElements.forEach((el, i) => {
        if (i < attrs.length) {
            // Leer el valor global acumulado de localStorage
            const globalKey = `atributo-${attrs[i]}`;
            const globalValue = parseInt(localStorage.getItem(globalKey)) || 0;
            const valueElement = el.querySelector('.attr-value');
            if (valueElement) {
                valueElement.textContent = globalValue;
            }
        }
    });
}

// Inicializar gráfico de habilidades (llamado una vez)
function initSkillsChart() {
    const chartElement = document.getElementById('skillsChart');
    if (!chartElement) return;
    
    const ctx = chartElement.getContext('2d');
    skillsChart = new Chart(ctx, {
        type: 'radar',
        data: {
            labels: ['Fuerza', 'Intelecto', 'Vitalidad', 'Agilidad'],
            datasets: [{
                label: 'Atributos',
                data: [0, 0, 0, 0],
                fill: true,
                backgroundColor: 'rgba(52, 152, 219, 0.2)',
                borderColor: '#3498db',
                pointBackgroundColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: '#3498db'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                r: {
                    angleLines: { color: 'rgba(255,255,255,0.1)' },
                    grid: { color: 'rgba(255,255,255,0.1)' },
                    pointLabels: { font: { size: 12 } },
                    suggestedMin: 0,
                    suggestedMax: 10,
                    ticks: { display: false }
                }
            }
        }
    });
}

// Gráfico Radar de Habilidades (dinámico)
function updateSkillsChart(filteredData) {
    if (!skillsChart) return;
    
    const { fuerza, intelecto, vitalidad, agilidad } = getAttributesChartData(filteredData);
    
    skillsChart.data.datasets[0].data = [
        fuerza.reduce((a, b) => a + b, 0),
        intelecto.reduce((a, b) => a + b, 0),
        vitalidad.reduce((a, b) => a + b, 0),
        agilidad.reduce((a, b) => a + b, 0)
    ];
    
    skillsChart.update();
}

// Resumen de logros (total de actividades logradas)
function updateAchievementsSummary(allData) {
    // Suma todas las actividades logradas de todos los días
    let total = 0;
    allData.forEach(d => {
        total += (d.tareas?.completadas || 0) + (d.metas?.completadas || 0) + (d.objetivos?.completados || 0);
    });
    
    // Actualiza la tarjeta de resumen de logros
    const achievementCount = document.querySelector('.achievement-count');
    if (achievementCount) {
        achievementCount.textContent = total + ' actividades logradas';
    }
    
    // También puedes actualizar la barra de progreso visual si lo deseas
    const progressFill = document.querySelector('.achievement-progress .progress-fill');
    if (progressFill) {
        // Por ejemplo, si el objetivo es 1000 actividades
        const percent = Math.min(100, Math.round((total / 1000) * 100));
        progressFill.style.width = percent + '%';
    }
}

// Calendario de Actividad (tipo heatmap estilo GitHub)
function updateActivityCalendar(filteredData) {
    const calendar = document.getElementById('activityCalendar');
    if (!calendar) return;
    
    calendar.innerHTML = '';
    
    // Agrupa por fecha y suma todas las actividades
    const days = filteredData.map(d => ({
        date: d.date,
        total: (d.tareas?.completadas || 0) + (d.metas?.completadas || 0) + (d.objetivos?.completados || 0)
    }));
    
    // Determina el máximo para la escala de color
    const max = Math.max(...days.map(d => d.total), 1);
    
    // Renderiza los días como un grid tipo heatmap
    const columns = 7;
    let row = document.createElement('div');
    row.className = 'calendar-row';
    
    days.forEach((day, i) => {
        if (i % columns === 0 && i !== 0) {
            calendar.appendChild(row);
            row = document.createElement('div');
            row.className = 'calendar-row';
        }
        
        const el = document.createElement('div');
        el.className = 'calendar-day';
        
        // Escala de color: más oscuro = más actividades
        const intensity = day.total / max;
        el.style.backgroundColor = `rgba(52,152,219,${0.15 + intensity * 0.7})`;
        el.title = `${day.date}: ${day.total} actividades completadas`;
        
        // Mostrar tooltip personalizado al pasar el mouse
        el.addEventListener('mouseenter', function() {
            const tooltip = document.createElement('div');
            tooltip.className = 'calendar-tooltip';
            tooltip.textContent = `${day.date}: ${day.total} actividades completadas`;
            document.body.appendChild(tooltip);
            
            const rect = el.getBoundingClientRect();
            tooltip.style.left = rect.left + window.scrollX + 'px';
            tooltip.style.top = rect.top + window.scrollY - 32 + 'px';
        });
        
        el.addEventListener('mouseleave', function() {
            document.querySelectorAll('.calendar-tooltip').forEach(t => t.remove());
        });
        
        row.appendChild(el);
    });
    
    if (row.children.length > 0) calendar.appendChild(row);
}

// Lista de Objetivos y Metas
function updateGoalsList(filteredData) {
    const goalsList = document.getElementById('goalsList');
    if (!goalsList) return;
    
    goalsList.innerHTML = '';
    let total = 0, completados = 0;
    
    filteredData.forEach(d => {
        if (d.objetivos) {
            total += d.objetivos.total || 0;
            completados += d.objetivos.completados || 0;
        }
        if (d.metas) {
            total += d.metas.total || 0;
            completados += d.metas.completadas || 0;
        }
    });
    
    const percent = total ? Math.round((completados / total) * 100) : 0;
    const goalElement = document.createElement('div');
    goalElement.className = 'goal-item mb-3';
    goalElement.innerHTML = `
        <div class="d-flex justify-content-between align-items-center mb-1">
            <span>Metas y Objetivos</span>
            <span>${completados}/${total} (${percent}%)</span>
        </div>
        <div class="progress" style="height: 6px;">
            <div class="progress-bar" role="progressbar" 
                 style="width: ${percent}%;" 
                 aria-valuenow="${percent}" 
                 aria-valuemin="0" 
                 aria-valuemax="100">
            </div>
        </div>
    `;
    goalsList.appendChild(goalElement);
}

// Animaciones y efectos visuales
function initAnimations() {
    const metricCards = document.querySelectorAll('.metric-card');
    metricCards.forEach((card, index) => {
        card.style.animationDelay = `${index * 0.1}s`;
        card.classList.add('fade-in-up');
    });
    
    const statCards = document.querySelectorAll('.stat-card');
    statCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);
        });
    });
}




