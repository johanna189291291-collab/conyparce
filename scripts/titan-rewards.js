// Sistema de recompensas y progreso del Titán
document.addEventListener('DOMContentLoaded', () => {
    // Inicializar el sistema de juego
    if (typeof GameState !== 'undefined') {
        GameState.loadGame();

        // Actualizar contadores visuales si existen
        updateVisualCounters();
    }

    // Escuchar todos los checkboxes de hábitos
    document.addEventListener('change', (e) => {
        if (e.target.type === 'checkbox') {
            const isChecked = e.target.checked;

            // Guardar estado del checkbox
            localStorage.setItem(`checkbox-${e.target.id}`, isChecked);

            if (isChecked) {
                // Recompensar al jugador por completar un hábito
                GameState.rewardHabit();

                // Mostrar notificación
                showRewardNotification();
            }

            // Actualizar contadores visuales
            updateVisualCounters();
        }
    });
});

// Función para mostrar notificación de recompensa
function showRewardNotification() {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.innerHTML = `
        <div class="notification-content">
            <i class="bi bi-stars"></i>
            ¡Hábito completado! +25 EXP, +10 Oro
        </div>
    `;
    document.body.appendChild(notification);

    // Forzar un reflow para activar la transición
    notification.offsetHeight;
    notification.classList.add('show');

    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 500);
    }, 3000);
}

// Función para actualizar contadores visuales
function updateVisualCounters() {
    // Actualizar contador de rutina diaria
    const cronogramaProgress = document.getElementById('cronograma-progress-count');
    if (cronogramaProgress) {
        const checkedCount = document.querySelectorAll('#cronograma-daily input[type="checkbox"]:checked').length;
        cronogramaProgress.textContent = `Completadas: ${checkedCount}/29`;
    }

    // Actualizar barra de progreso si existe
    const progressBar = document.getElementById('cronograma-progress');
    if (progressBar) {
        const percentage = (checkedCount / 29) * 100;
        progressBar.style.width = `${percentage}%`;
    }
}

// Guardar estado del juego cuando se cierra la ventana
window.addEventListener('beforeunload', () => {
    if (typeof GameState !== 'undefined') {
        GameState.saveGame();
    }
});

