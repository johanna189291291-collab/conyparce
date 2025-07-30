// migrate-progress.js
// Este script profesional migra el progreso diario de checkboxes y hábitos de index.html a la estructura diaria esperada por analytics.html.
// Se debe ejecutar en index.html al final del día o cada vez que el usuario interactúe.

function migrateTodayProgress() {
    const today = new Date();
    const dateStr = today.toISOString().split('T')[0];
    const TITAN_PROGRESS_PREFIX = 'titan-progress-';
    // --- Tareas Cronograma ---
    const cronogramaCheckboxes = document.querySelectorAll('#cronograma-daily input[type="checkbox"]');
    let tareasCompletadas = 0;
    cronogramaCheckboxes.forEach(cb => {
        if (cb.checked || localStorage.getItem(`checkbox-${cb.id}`) === 'true') tareasCompletadas++;
    });
    const cronogramaTotal = cronogramaCheckboxes.length;

    // --- Tareas generales ---
    const tareasCheckboxes = document.querySelectorAll('#tareas input[type="checkbox"]');
    let tareasGenCompletadas = 0;
    tareasCheckboxes.forEach(cb => {
        if (cb.checked || localStorage.getItem(`checkbox-${cb.id}`) === 'true') tareasGenCompletadas++;
    });
    const tareasTotal = tareasCheckboxes.length;

    // --- Metas ---
    const metasCheckboxes = document.querySelectorAll('#metas input[type="checkbox"]');
    let metasCompletadas = 0;
    metasCheckboxes.forEach(cb => {
        if (cb.checked || localStorage.getItem(`checkbox-${cb.id}`) === 'true') metasCompletadas++;
    });
    const metasTotal = metasCheckboxes.length;

    // --- Objetivos Épicos ---
    const objetivosCheckboxes = document.querySelectorAll('#objetivos-epicos input[type="checkbox"]');
    let objetivosCompletados = 0;
    objetivosCheckboxes.forEach(cb => {
        if (cb.checked || localStorage.getItem(`checkbox-${cb.id}`) === 'true') objetivosCompletados++;
    });
    const objetivosTotal = objetivosCheckboxes.length;

    // --- Hábitos ---
    const habits = ['no-smoking', 'nofap', 'no-procrastination'];
    let habitos = {};
    let rachaHabitos = 0;
    habits.forEach(h => {
        habitos[h] = parseInt(localStorage.getItem(`streak-${h}`)) || 0;
    });
    rachaHabitos = Math.min(...Object.values(habitos));
    // --- Atributos (basados en hábitos del día) ---
    const habitoAtributoMap = {
        'cronograma-540am': 'fuerza', // Ejemplo: entrenamiento físico
        'cronograma-10am': 'intelecto', // Ejemplo: lectura
        'cronograma-7pm': 'vitalidad', // Ejemplo: meditación
        'cronograma-8pm': 'agilidad' // Ejemplo: cardio
    };
    let atributos = { fuerza: 0, intelecto: 0, vitalidad: 0, agilidad: 0 };
    Object.entries(habitoAtributoMap).forEach(([id, atributo]) => {
        if (localStorage.getItem(`checkbox-${id}`) === 'true') {
            atributos[atributo] += 1;
            // --- NUEVO: Acumular globalmente el atributo ---
            const globalKey = `atributo-${atributo}`;
            const prev = parseInt(localStorage.getItem(globalKey)) || 0;
            localStorage.setItem(globalKey, (prev + 1).toString());
        }
    });
    // --- Guardar en localStorage ---
    const progressObj = {
        date: dateStr,
        tareas: { completadas: tareasCompletadas + tareasGenCompletadas, total: cronogramaTotal + tareasTotal },
        metas: { completadas: metasCompletadas, total: metasTotal },
        objetivos: { completados: objetivosCompletados, total: objetivosTotal },
        habitos,
        rachaHabitos,
        atributos // <-- nuevo campo
    };
    localStorage.setItem(TITAN_PROGRESS_PREFIX + dateStr, JSON.stringify(progressObj));
}
// Ejecutar al cargar la página
migrateTodayProgress();

// Migrar en tiempo real al interactuar con cualquier checkbox relevante
window.addEventListener('DOMContentLoaded', () => {
    document.body.addEventListener('change', (e) => {
        if (e.target && e.target.type === 'checkbox') {
            migrateTodayProgress();
        }
    });
});

// La migración ya está correctamente implementada para sincronizar los datos de index.html a localStorage.
// No se requieren cambios adicionales.
