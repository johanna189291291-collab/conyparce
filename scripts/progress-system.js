// Sistema de progreso para las barras
class ProgressSystem {
    constructor() {
        this.initializeProgressBars();
        this.addEventListeners();
    }

    initializeProgressBars() {
        this.updateCronogramaProgress();
        this.updateEpicProgress();
    }

    addEventListeners() {
        // Escuchar cambios en los checkboxes
        document.addEventListener('change', (e) => {
            if (e.target.type === 'checkbox') {
                this.updateCronogramaProgress();
                this.updateEpicProgress();
            }
        });
    }

    updateCronogramaProgress() {
        // La barra de Cronograma solo se actualiza con las tareas diarias
        const cronogramaCheckboxes = document.querySelectorAll('#cronograma-daily input[type="checkbox"]');
        const cronogramaTotal = cronogramaCheckboxes.length;
        const cronogramaCompleted = Array.from(cronogramaCheckboxes).filter(cb => cb.checked).length;
        const cronogramaPercentage = (cronogramaCompleted / cronogramaTotal) * 100;

        this.updateProgressBar('cronograma-progress', cronogramaPercentage);
        this.updateProgressText('cronograma-progress-text', cronogramaPercentage);
        this.updateProgressCount('cronograma-progress-count', cronogramaCompleted, cronogramaTotal);
    }

    updateEpicProgress() {
        // La barra de Misión Épica se actualiza con todas las demás secciones
        const sections = [
            '#objetivos-epicos',
            '#metas',
            '#tareas',
            '#practicas-potenciadoras',
            '#distribucion-horas'
        ];

        let totalTasks = 0;
        let completedTasks = 0;

        sections.forEach(section => {
            const checkboxes = document.querySelectorAll(`${section} input[type="checkbox"]`);
            totalTasks += checkboxes.length;
            completedTasks += Array.from(checkboxes).filter(cb => cb.checked).length;
        });

        const epicPercentage = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

        this.updateProgressBar('epic-progress', epicPercentage);
        this.updateProgressText('epic-progress-text', epicPercentage);
    }

    updateProgressBar(elementId, percentage) {
        const progressBar = document.getElementById(elementId);
        if (progressBar) {
            // Animación suave con GSAP
            gsap.to(progressBar, {
                width: `${percentage}%`,
                duration: 0.5,
                ease: 'power2.out'
            });
        }
    }

    updateProgressText(elementId, percentage) {
        const progressText = document.getElementById(elementId);
        if (progressText) {
            progressText.textContent = `${Math.round(percentage)}% Completado`;
        }
    }

    updateProgressCount(elementId, completed, total) {
        const progressCount = document.getElementById(elementId);
        if (progressCount) {
            progressCount.textContent = `Completadas: ${completed}/${total}`;
            progressCount.style.color = completed > 0 ? '#3498db' : '#718096';
        }
    }
}

// Inicializar el sistema de progreso cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    window.progressSystem = new ProgressSystem();
});
