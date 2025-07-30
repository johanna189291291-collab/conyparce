// analytics-data.js
// Módulo profesional para leer, procesar y filtrar datos de progreso desde localStorage
// para analytics.html. Permite filtrar por rango de tiempo y obtener métricas clave.

const TITAN_PROGRESS_PREFIX = 'titan-progress-';
const HABITS = ['no-smoking', 'nofap', 'no-procrastination'];

// Estructura recomendada para cada registro en localStorage:
// {
//   date: 'YYYY-MM-DD',
//   tareas: { completadas: n, total: n },
//   metas: { completadas: n, total: n },
//   objetivos: { completados: n, total: n },
//   habitos: { 'no-smoking': n, 'nofap': n, 'no-procrastination': n },
//   rachaHabitos: n
// }

// 1. Lectura y parseo de todos los registros diarios
export function getAllProgressData() {
    const data = [];
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(TITAN_PROGRESS_PREFIX)) {
            try {
                const value = JSON.parse(localStorage.getItem(key));
                if (value && value.date) data.push(value);
            } catch (e) { /* ignorar */ }
        }
    }
    // Ordenar por fecha ascendente
    return data.sort((a, b) => new Date(a.date) - new Date(b.date));
}

// 2. Filtrado por rango de tiempo
export function filterByRange(data, range) {
    const now = new Date();
    let fromDate;
    if (range === 'diario') {
        fromDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    } else if (range === 'semanal') {
        fromDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);
    } else if (range === 'mensual') {
        fromDate = new Date(now.getFullYear(), now.getMonth(), 1);
    } else {
        return data; // total
    }
    return data.filter(d => new Date(d.date) >= fromDate);
}

// 3. Cálculo de métricas clave
export function calculateMetrics(filteredData) {
    let tareasCompletadas = 0, tareasTotal = 0, metasCompletadas = 0, metasTotal = 0, rachaMax = 0, objetivosCompletados = 0, objetivosTotal = 0;
    let habitosRacha = 0;
    // Inicializar acumuladores de atributos
    let atributos = { fuerza: 0, intelecto: 0, vitalidad: 0, agilidad: 0 };
    filteredData.forEach(d => {
        tareasCompletadas += d.tareas?.completadas || 0;
        tareasTotal += d.tareas?.total || 0;
        metasCompletadas += d.metas?.completadas || 0;
        metasTotal += d.metas?.total || 0;
        objetivosCompletados += d.objetivos?.completados || 0;
        objetivosTotal += d.objetivos?.total || 0;
        if (d.rachaHabitos > rachaMax) rachaMax = d.rachaHabitos;
        habitosRacha += d.rachaHabitos || 0;
        // Sumar atributos si existen
        if (d.atributos) {
            atributos.fuerza += d.atributos.fuerza || 0;
            atributos.intelecto += d.atributos.intelecto || 0;
            atributos.vitalidad += d.atributos.vitalidad || 0;
            atributos.agilidad += d.atributos.agilidad || 0;
        }
    });
    return {
        tareas: { completadas: tareasCompletadas, total: tareasTotal },
        metas: { completadas: metasCompletadas, total: metasTotal },
        objetivos: { completados: objetivosCompletados, total: objetivosTotal },
        rachaHabitos: rachaMax,
        promedioRacha: filteredData.length ? Math.round(habitosRacha / filteredData.length) : 0,
        atributos // <-- nuevo campo
    };
}

// 4. Generar datos para gráficos de evolución
export function getChartData(data, key = 'tareas') {
    // key: 'tareas', 'metas', 'objetivos', 'rachaHabitos'
    const labels = data.map(d => d.date);
    let values = [];
    if (key === 'rachaHabitos') {
        values = data.map(d => d.rachaHabitos || 0);
    } else {
        values = data.map(d => {
            const comp = d[key]?.completadas || 0;
            const tot = d[key]?.total || 1;
            return Math.round((comp / tot) * 100);
        });
    }
    return { labels, values };
}

// 4. Generar datos para gráficos de evolución de atributos
export function getAttributesChartData(data) {
    // Devuelve la evolución de los atributos en el tiempo
    const labels = data.map(d => d.date);
    const fuerza = data.map(d => d.atributos?.fuerza || 0);
    const intelecto = data.map(d => d.atributos?.intelecto || 0);
    const vitalidad = data.map(d => d.atributos?.vitalidad || 0);
    const agilidad = data.map(d => d.atributos?.agilidad || 0);
    return { labels, fuerza, intelecto, vitalidad, agilidad };
}

// 5. Utilidad para migrar datos antiguos (opcional)
export function migrateOldData() {
    // Implementar si es necesario migrar checkboxes/hábitos antiguos a la nueva estructura
}
