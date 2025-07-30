document.addEventListener('DOMContentLoaded', () => {
    // Variables globales
    let progressHistory = JSON.parse(localStorage.getItem('progressHistory')) || [];
    let mealsCompleted = 0;
    let meditationActive = false;
    let meditationTimer = null;
    let meditationSounds = null;
    let progressChart = null;
    const shadowSystem = new ShadowSystem();

    // Inicialización
    initializeApp();

    function initializeApp() {
        setupEventListeners();
        initializeUI();
        initializeChart();
        initializeMeditationSounds();
        loadSavedProgress();
    }

    // Event Listeners
    function setupEventListeners() {
        // Botones principales
        const btnSave = document.getElementById('btn-save-progress');
        const btnDownload = document.getElementById('btn-download-progress');
        const btnMeditation = document.getElementById('btn-start-meditation');

        if (btnSave) btnSave.addEventListener('click', window.saveProgress);
        if (btnDownload) btnDownload.addEventListener('click', window.downloadProgress);
        if (btnMeditation) btnMeditation.addEventListener('click', window.startMeditation);

        // Sliders y campos numéricos
        ['energy', 'motivation', 'recovery', 'intensity'].forEach(metric => {
            const slider = document.getElementById(`${metric}-slider`);
            const display = document.getElementById(`${metric}-level`) || document.getElementById(`${metric}-value`);
            if (slider && display) {
                slider.addEventListener('input', () => {
                    display.textContent = slider.value;
                    updateProgressIndicators();
                });
            }
        });

        // Botones de comidas
        document.querySelectorAll('.meal-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                mealsCompleted = parseInt(btn.dataset.meal);
                updateMealButtons();
                updateProgressIndicators();
                showNotification(`Registraste ${mealsCompleted} comida(s) carnívora(s)`, 'success');
            });
        });

        // Hábitos y otros campos
        document.querySelectorAll('.form-check-input').forEach(checkbox => {
            checkbox.addEventListener('change', updateProgressIndicators);
        });

        const waterIntake = document.getElementById('water-intake');
        if (waterIntake) {
            waterIntake.addEventListener('change', updateProgressIndicators);
        }

        // Navegación suave
        document.querySelectorAll('.nav-link').forEach(anchor => {
            anchor.addEventListener('click', e => {
                e.preventDefault();
                const target = document.querySelector(anchor.getAttribute('href'));
                if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
        });
    }

    // Funciones de UI
    function updateMealButtons() {
        document.querySelectorAll('.meal-btn').forEach(b => {
            b.classList.remove('active', 'btn-warning');
            b.classList.add('btn-outline-light');
        });

        for (let i = 1; i <= mealsCompleted; i++) {
            const btn = document.querySelector(`.meal-btn[data-meal="${i}"]`);
            if (btn) {
                btn.classList.add('active', 'btn-warning');
                btn.classList.remove('btn-outline-light');
                animateButton(btn);
            }
        }
    }

    function animateButton(btn) {
        btn.classList.add('btn-animate');
        setTimeout(() => btn.classList.remove('btn-animate'), 300);
    }

    function showNotification(message, type = 'info') {
        // Eliminar notificaciones existentes
        document.querySelectorAll('.notification').forEach(n => n.remove());

        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas ${type === 'success' ? 'fa-check-circle' : 
                              type === 'warning' ? 'fa-exclamation-triangle' : 
                              'fa-info-circle'} me-2"></i>
                ${message}
            </div>
        `;

        document.body.appendChild(notification);
        setTimeout(() => notification.remove(), 3000);
    }

    // Funciones de progreso
    function saveProgress() {
        try {
            const metrics = collectMetrics();
            const progress = calculateProgress(metrics);

            const entry = {
                ...metrics,
                progress,
                date: new Date().toLocaleDateString('es-ES'),
                timestamp: new Date().getTime()
            };

            // Actualizar histórico
            const todayIndex = progressHistory.findIndex(e =>
                new Date(e.timestamp).toDateString() === new Date().toDateString()
            );

            if (todayIndex !== -1) {
                progressHistory[todayIndex] = entry;
            } else {
                progressHistory.push(entry);
            }

            localStorage.setItem('progressHistory', JSON.stringify(progressHistory));

            // Actualizar UI
            updateProgressBar(progress);
            updateChart();
            updateShadowSystem(entry);

            // Feedback visual
            const btnSave = document.getElementById('btn-save-progress');
            if (btnSave) {
                const originalText = btnSave.innerHTML;
                btnSave.innerHTML = '<i class="fas fa-check me-2"></i>¡Guardado!';
                btnSave.classList.add('btn-success');

                setTimeout(() => {
                    btnSave.innerHTML = originalText;
                    btnSave.classList.remove('btn-success');
                }, 2000);
            }

            showNotification('¡Progreso guardado con éxito! 💪', 'success');
        } catch (error) {
            console.error('Error al guardar progreso:', error);
            showNotification('Error al guardar el progreso. Inténtalo de nuevo.', 'warning');
        }
    }

    // Descargar reporte de progreso
    window.downloadProgress = function() {
        try {
            if (progressHistory.length === 0) {
                showNotification('No hay datos para descargar. Guarda tu progreso primero.', 'warning');
                return;
            }

            const template = `
TEMPLO FÍSICO - REPORTE DE PROGRESO
====================================

Generado el: ${new Date().toLocaleString('es-ES')}
Total de registros: ${progressHistory.length}

${progressHistory.map((entry, index) => {
    return `
=== REGISTRO #${index + 1} - ${entry.date} ===

MÉTRICAS PRINCIPALES:
- Energía: ${entry.energy}/10
- Motivación: ${entry.motivation}/10
- Recuperación: ${entry.recovery}/10
- Intensidad del entrenamiento: ${entry.intensity}/10

NUTRICIÓN:
- Comidas carnívoras: ${entry.meals}/4
- Agua consumida: ${entry.water}L

DISCIPLINA:
- Entrenamiento: ${entry.discipline}
- Hábitos completados: ${entry.habits}/4

PROGRESO TOTAL: ${entry.progress}%

===========================================
`;
}).join('\n')}

ESTADÍSTICAS GENERALES:
- Progreso promedio: ${Math.round(progressHistory.reduce((sum, entry) => sum + entry.progress, 0) / progressHistory.length)}%
- Mejor día: ${Math.max(...progressHistory.map(e => e.progress))}%
- Energía promedio: ${Math.round(progressHistory.reduce((sum, entry) => sum + entry.energy, 0) / progressHistory.length)}/10
- Motivación promedio: ${Math.round(progressHistory.reduce((sum, entry) => sum + entry.motivation, 0) / progressHistory.length)}/10

¡Sigue forjando tu templo físico!
`;

            const blob = new Blob([template], { type: 'text/plain;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `templo-fisico-reporte-${new Date().toISOString().split('T')[0]}.txt`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            showNotification('📊 Reporte descargado exitosamente', 'success');
        } catch (error) {
            console.error('Error al descargar reporte:', error);
            showNotification('Error al generar reporte. Inténtalo de nuevo.', 'warning');
        }
    };

    // Funciones del sistema de meditación
    function startMeditation() {
        if (!meditationActive) {
            meditationActive = true;
            const button = document.getElementById('btn-start-meditation');
            if (button) {
                button.innerHTML = '<i class="fas fa-pause me-2"></i>Pausar Meditación';
                button.classList.add('btn-warning');
            }

            showMeditationModal();
            startMeditationSounds();
            showNotification('Iniciando sesión de meditación guiada 🧘‍♂️', 'info');
        } else {
            stopMeditation();
        }
    }

    function stopMeditation() {
        meditationActive = false;
        const button = document.getElementById('btn-start-meditation');
        if (button) {
            button.innerHTML = '<i class="fas fa-meditation me-2"></i>Meditación Guiada';
            button.classList.remove('btn-warning');
        }

        stopMeditationSounds();
        const modal = document.querySelector('.meditation-modal');
        if (modal) modal.remove();

        showNotification('Sesión de meditación finalizada 🙏', 'success');
    }

    // Inicialización de UI
    function initializeUI() {
        setRandomQuote();
        setInterval(setRandomQuote, 10000);
        loadSavedProgress();
        updateChart();

        // Inicializar progreso
        updateProgressIndicators();
    }

    // Inicializar sonidos de meditación
    function initializeMeditationSounds() {
        // Crear contextos de audio para sonidos de meditación
        meditationSounds = {
            bell: createBellSound(),
            background: createBackgroundSound()
        };
    }

    // Crear sonido de campana sintético
    function createBellSound() {
        return {
            play: () => {
                if (typeof AudioContext !== 'undefined' || typeof webkitAudioContext !== 'undefined') {
                    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
                    const oscillator = audioContext.createOscillator();
                    const gainNode = audioContext.createGain();

                    oscillator.connect(gainNode);
                    gainNode.connect(audioContext.destination);

                    oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
                    oscillator.frequency.exponentialRampToValueAtTime(200, audioContext.currentTime + 2);

                    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 2);

                    oscillator.start(audioContext.currentTime);
                    oscillator.stop(audioContext.currentTime + 2);
                }
            },
            stop: () => {}
        };
    }

    // Crear sonido de fondo sintético
    function createBackgroundSound() {
        let audioContext = null;
        let oscillator = null;
        let gainNode = null;

        return {
            play: () => {
                if (typeof AudioContext !== 'undefined' || typeof webkitAudioContext !== 'undefined') {
                    audioContext = new (window.AudioContext || window.webkitAudioContext)();
                    oscillator = audioContext.createOscillator();
                    gainNode = audioContext.createGain();

                    oscillator.connect(gainNode);
                    gainNode.connect(audioContext.destination);

                    oscillator.frequency.setValueAtTime(110, audioContext.currentTime);
                    oscillator.type = 'sine';

                    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);

                    oscillator.start();
                }
            },
            stop: () => {
                if (oscillator) {
                    oscillator.stop();
                    oscillator = null;
                }
                if (audioContext) {
                    audioContext.close();
                    audioContext = null;
                }
            }
        };
    }

    // Actualizar el sistema Shadow Self
    function updateShadowSystem(metrics) {
        shadowSystem.updateTodayMetrics({
            trainingIntensity: metrics.intensity || 5,
            emotionalIntensity: metrics.motivation || 5,
            enduranceTime: metrics.energy || 5,
            nutritionScore: metrics.meals * 2 || 0,
            sleepQuality: metrics.recovery * 2 || 10,
            disciplineLevel: 8,
            positiveThoughts: metrics.habits * 2 || 0
        });
    }

    // Guardar progreso al salir de la página (solo si no se guardó ya hoy)
    window.addEventListener('beforeunload', () => {
        const metrics = collectMetrics();
        const progress = calculateProgress(metrics);
        const today = new Date().toLocaleDateString('es-ES');
        // Evitar duplicados: solo guardar si no existe registro de hoy
        if (!progressHistory.some(e => e.date === today)) {
            const entry = {
                ...metrics,
                progress,
                date: today,
                timestamp: new Date().getTime()
            };
            progressHistory.push(entry);
            localStorage.setItem('progressHistory', JSON.stringify(progressHistory));
            updateShadowSystem(entry);
        }
    });

    // Cargar progreso guardado
    function loadSavedProgress() {
        const lastEntry = progressHistory[progressHistory.length - 1];
        if (lastEntry && isToday(lastEntry.timestamp)) {
            // Restaurar valores de los sliders
            ['energy', 'motivation', 'recovery', 'intensity'].forEach(metric => {
                const slider = document.getElementById(`${metric}-slider`);
                const value = document.getElementById(`${metric}-level`) || document.getElementById(`${metric}-value`);
                if (slider && value && lastEntry[metric]) {
                    slider.value = lastEntry[metric];
                    value.textContent = lastEntry[metric];
                }
            });

            // Restaurar comidas
            if (lastEntry.meals) {
                mealsCompleted = lastEntry.meals;
                updateMealButtons();
            }

            // Restaurar agua
            const waterInput = document.getElementById('water-intake');
            if (waterInput && lastEntry.water) {
                waterInput.value = lastEntry.water;
            }

            // Restaurar disciplina
            const disciplineSelect = document.getElementById('training-discipline');
            if (disciplineSelect && lastEntry.discipline) {
                disciplineSelect.value = lastEntry.discipline;
            }

            // Restaurar hábitos basado en el último conteo
            const habits = document.querySelectorAll('.form-check-input');
            const habitsToCheck = Math.min(lastEntry.habits || 0, habits.length);
            habits.forEach((habit, index) => {
                habit.checked = index < habitsToCheck;
            });

            // Actualizar progreso
            updateProgressIndicators();
        }
    }

    // Verificar si el timestamp es de hoy
    function isToday(timestamp) {
        const today = new Date().toDateString();
        const date = new Date(timestamp).toDateString();
        return today === date;
    }

    // Sistema de citas motivacionales
    function setRandomQuote() {
        const quotes = [
            "💡 La voluntad es la fuerza que mueve montañas y forja campeones.",
            "Tu única competencia duerme en tu pasado.",
            "No compitas con otros, supera a quien fuiste ayer.",
            "La sombra crece más fuerte con cada derrota.",
            "Conviértete en aquello que tu sombra teme ser.",
            "Cada esfuerzo es un ladrillo en el templo de tu grandeza.",
            "Disciplina es libertad; constancia es poder."
        ];
        const quoteElement = document.getElementById('hero-quote');
        if (quoteElement) {
            quoteElement.textContent = quotes[Math.floor(Math.random() * quotes.length)];
            quoteElement.style.animation = 'fadeIn 1s ease-in';
            setTimeout(() => quoteElement.style.animation = '', 1000);
        }
    }

    // Manejo de comidas
    function handleMealButtonClick(btn) {
        mealsCompleted = parseInt(btn.dataset.meal);
        updateMealButtons();
        updateProgressIndicators();
        showNotification(`Registraste ${mealsCompleted} comida(s) carnívora(s)`, 'success');
    }

    function updateMealButtons() {
        document.querySelectorAll('.meal-btn').forEach(b => {
            b.classList.remove('active');
            b.classList.remove('btn-warning');
            b.classList.add('btn-outline-light');
        });

        for (let i = 1; i <= mealsCompleted; i++) {
            const mealBtn = document.querySelector(`.meal-btn[data-meal="${i}"]`);
            if (mealBtn) {
                mealBtn.classList.add('active');
                mealBtn.classList.remove('btn-outline-light');
                mealBtn.classList.add('btn-warning');
                animateButton(mealBtn);
            }
        }
    }

    function updateProgressIndicators() {
        const metrics = collectMetrics();
        const progress = calculateProgress(metrics);
        updateProgressBar(progress);
        updateProgressMessage(progress);
    }

    function collectMetrics() {
        const energySlider = document.getElementById('energy-slider');
        const motivationSlider = document.getElementById('motivation-slider');
        const recoverySlider = document.getElementById('recovery-slider');
        const intensitySlider = document.getElementById('intensity-slider');
        const disciplineSelect = document.getElementById('training-discipline');
        const waterInput = document.getElementById('water-intake');
        const checkedHabits = document.querySelectorAll('.form-check-input:checked');

        return {
            energy: energySlider ? parseInt(energySlider.value) : 5,
            motivation: motivationSlider ? parseInt(motivationSlider.value) : 5,
            recovery: recoverySlider ? parseInt(recoverySlider.value) : 5,
            intensity: intensitySlider ? parseInt(intensitySlider.value) : 5,
            discipline: disciplineSelect ? disciplineSelect.value : 'Gimnasio - Fuerza',
            meals: mealsCompleted,
            water: waterInput ? parseFloat(waterInput.value) : 0,
            habits: checkedHabits.length
        };
    }

    function calculateProgress(metrics) {
        const baseProgress = (
            metrics.energy +
            metrics.motivation +
            metrics.recovery +
            metrics.intensity +
            metrics.meals * 6 +
            metrics.habits * 6 +
            metrics.water * 3
        ) / 1.3;

        return Math.min(Math.round(baseProgress), 100);
    }

    function updateProgressBar(progress) {
        const progressBar = document.getElementById('progress-bar');
        if (progressBar) {
            progressBar.style.width = `${progress}%`;
            progressBar.setAttribute('aria-valuenow', progress);
            progressBar.textContent = `${progress}%`;

            // Actualizar color basado en progreso
            if (progress < 33) {
                progressBar.className = 'progress-bar bg-danger';
            } else if (progress < 66) {
                progressBar.className = 'progress-bar bg-warning';
            } else {
                progressBar.className = 'progress-bar bg-success';
            }
        }
    }

    function updateProgressMessage(progress) {
        const messageElement = document.getElementById('progress-message');
        if (messageElement) {
            let message = '';
            if (progress < 33) {
                message = '¡Continúa esforzándote! Cada paso cuenta.';
            } else if (progress < 66) {
                message = '¡Buen progreso! Mantén el impulso.';
            } else if (progress < 90) {
                message = '¡Excelente trabajo! ¡Estás dominando tu día!';
            } else {
                message = '¡LEGENDARIO! ¡Has alcanzado la maestría del día!';
            }
            messageElement.textContent = message;
        }
    }



    function initializeChart() {
        const ctx = document.getElementById('progress-chart')?.getContext('2d');
        if (!ctx || typeof Chart === 'undefined') return;

        progressChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Progreso Diario (%)',
                    data: [],
                    borderColor: '#ffa500',
                    backgroundColor: 'rgba(255, 165, 0, 0.3)',
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        labels: { color: '#f5f5f5' }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        grid: { color: 'rgba(255, 255, 255, 0.1)' },
                        ticks: { color: '#f5f5f5' }
                    },
                    x: {
                        grid: { color: 'rgba(255, 255, 255, 0.1)' },
                        ticks: { color: '#f5f5f5' }
                    }
                }
            }
        });

        updateChart();
    }

    // Actualizar gráfico con nuevos datos
    function updateChart() {
        if (!progressChart) return;

        // Generar arreglo de los últimos 7 días en formato 'es-ES'
        const lastSevenDates = [];
        const today = new Date();
        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(today.getDate() - i);
            lastSevenDates.push(date.toLocaleDateString('es-ES'));
        }

        // Mapear el progreso guardado por fecha
        const progressMap = {};
        progressHistory.forEach(entry => {
            progressMap[entry.date] = entry.progress;
        });

        // Obtener datos para cada uno de los últimos 7 días (0 si no hay registro)
        const weeklyData = lastSevenDates.map(date => progressMap[date] || 0);

        progressChart.data.labels = lastSevenDates;
        progressChart.data.datasets[0].data = weeklyData;
        progressChart.update();
    }

    // FUNCIONES GLOBALES CORREGIDAS

    // Guardar progreso con animación
    window.saveProgress = function() {
        try {
            const metrics = collectMetrics();
            const progress = calculateProgress(metrics);
            const today = new Date().toLocaleDateString('es-ES');

            // Evitar duplicados: reemplazar registro de hoy si existe
            const entry = {
                ...metrics,
                progress,
                date: today,
                timestamp: new Date().getTime()
            };
            const idx = progressHistory.findIndex(e => e.date === today);
            if (idx !== -1) {
                progressHistory[idx] = entry;
            } else {
                progressHistory.push(entry);
            }
            localStorage.setItem('progressHistory', JSON.stringify(progressHistory));

            // Animación del botón de guardar (usando id en lugar de atributo onclick)
            const saveButton = document.getElementById('btn-save-progress');
            if (saveButton) {
                const originalHTML = saveButton.innerHTML;
                saveButton.classList.add('btn-success');
                saveButton.innerHTML = '<i class="fas fa-check me-2"></i>¡Guardado!';
                setTimeout(() => {
                    saveButton.classList.remove('btn-success');
                    saveButton.innerHTML = originalHTML;
                }, 2000);
            }

            // Actualizar sistemas
            updateShadowSystem(entry);
            updateChart();

            showNotification('¡Progreso guardado con éxito! 💪', 'success');
        } catch (error) {
            console.error('Error al guardar progreso:', error);
            showNotification('Error al guardar progreso. Inténtalo de nuevo.', 'warning');
        }
    };

    // Descargar reporte de progreso
    window.downloadProgress = function() {
        try {
            if (progressHistory.length === 0) {
                showNotification('No hay datos para descargar. Guarda tu progreso primero.', 'warning');
                return;
            }

            const template = `
TEMPLO FÍSICO - REPORTE DE PROGRESO
====================================

Generado el: ${new Date().toLocaleString('es-ES')}
Total de registros: ${progressHistory.length}

${progressHistory.map((entry, index) => {
    return `
=== REGISTRO #${index + 1} - ${entry.date} ===

MÉTRICAS PRINCIPALES:
- Energía: ${entry.energy}/10
- Motivación: ${entry.motivation}/10
- Recuperación: ${entry.recovery}/10
- Intensidad del entrenamiento: ${entry.intensity}/10

NUTRICIÓN:
- Comidas carnívoras: ${entry.meals}/4
- Agua consumida: ${entry.water}L

DISCIPLINA:
- Entrenamiento: ${entry.discipline}
- Hábitos completados: ${entry.habits}/4

PROGRESO TOTAL: ${entry.progress}%

===========================================
`;
}).join('\n')}

ESTADÍSTICAS GENERALES:
- Progreso promedio: ${Math.round(progressHistory.reduce((sum, entry) => sum + entry.progress, 0) / progressHistory.length)}%
- Mejor día: ${Math.max(...progressHistory.map(e => e.progress))}%
- Energía promedio: ${Math.round(progressHistory.reduce((sum, entry) => sum + entry.energy, 0) / progressHistory.length)}/10
- Motivación promedio: ${Math.round(progressHistory.reduce((sum, entry) => sum + entry.motivation, 0) / progressHistory.length)}/10

¡Sigue forjando tu templo físico!
`;

            const blob = new Blob([template], { type: 'text/plain;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `templo-fisico-reporte-${new Date().toISOString().split('T')[0]}.txt`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            showNotification('📊 Reporte descargado exitosamente', 'success');
        } catch (error) {
            console.error('Error al descargar reporte:', error);
            showNotification('Error al generar reporte. Inténtalo de nuevo.', 'warning');
        }
    };

    // Iniciar meditación guiada
    window.startMeditation = function() {
        try {
            if (!meditationActive) {
                meditationActive = true;
                const button = document.getElementById('btn-start-meditation');
                if (button) {
                    button.classList.add('btn-warning');
                    button.innerHTML = '<i class="fas fa-pause me-2"></i>Pausar Meditación';
                }

                // Iniciar sonidos
                if (meditationSounds?.background) {
                    meditationSounds.background.play();
                }

                // Sonido inicial de campana
                if (meditationSounds?.bell) {
                    meditationSounds.bell.play();
                }

                showMeditationModal();

                // Campana cada 5 minutos
                meditationTimer = setInterval(() => {
                    if (meditationSounds?.bell) {
                        meditationSounds.bell.play();
                    }
                }, 300000); // 5 minutos

                showNotification('🧘‍♂️ Iniciando sesión de meditación guiada', 'info');
            } else {
                stopMeditation();
            }
        } catch (error) {
            console.error('Error al iniciar meditación:', error);
            showNotification('Error al iniciar meditación. Inténtalo de nuevo.', 'warning');
        }
    };

    function stopMeditation() {
        meditationActive = false;
        const button = document.getElementById('btn-start-meditation');
        if (button) {
            button.classList.remove('btn-warning');
            button.innerHTML = '<i class="fas fa-meditation me-2"></i>Meditación Guiada';
        }

        if (meditationSounds?.background) {
            meditationSounds.background.stop();
        }

        if (meditationTimer) {
            clearInterval(meditationTimer);
            meditationTimer = null;
        }

        // Remover modal
        const modal = document.querySelector('.meditation-modal');
        if (modal) modal.remove();

        showNotification('🙏 Sesión de meditación finalizada', 'success');
    }

    function showMeditationModal() {
        // Remover modal existente si existe
        const existingModal = document.querySelector('.meditation-modal');
        if (existingModal) existingModal.remove();

        const modal = document.createElement('div');
        modal.className = 'meditation-modal';
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            z-index: 10000;
            display: flex;
            align-items: center;
            justify-content: center;
        `;

        modal.innerHTML = `
            <div class="meditation-content" style="
                background: linear-gradient(135deg, #1a1a1a, #2d2d2d);
                padding: 40px;
                border-radius: 20px;
                text-align: center;
                color: white;
                max-width: 500px;
                box-shadow: 0 20px 40px rgba(0,0,0,0.5);
            ">
                <h3 style="color: #ffa500; margin-bottom: 30px;">🧘‍♂️ Sesión de Meditación</h3>
                <div class="breathing-circle" style="
                    width: 120px;
                    height: 120px;
                    border: 3px solid #ffa500;
                    border-radius: 50%;
                    margin: 20px auto;
                    animation: breathe 4s infinite ease-in-out;
                "></div>
                <p class="meditation-instruction" style="
                    font-size: 18px;
                    margin: 20px 0;
                    color: #ccc;
                ">Respira siguiendo el círculo...</p>
                <div class="meditation-timer" style="
                    font-size: 24px;
                    color: #ffa500;
                    margin: 20px 0;
                    font-weight: bold;
                " id="meditation-timer">00:00</div>
                <div class="meditation-controls">
                    <button class="btn btn-light" onclick="stopMeditation()" style="
                        padding: 10px 30px;
                        border: none;
                        border-radius: 25px;
                        font-weight: bold;
                    ">
                        <i class="fas fa-stop me-2"></i>Finalizar
                    </button>
                </div>
            </div>
        `;

        // Agregar animación CSS
        const style = document.createElement('style');
        style.textContent = `
            @keyframes breathe {
                0%, 100% { transform: scale(1); opacity: 0.7; }
                50% { transform: scale(1.1); opacity: 1; }
            }
        `;
        document.head.appendChild(style);

        document.body.appendChild(modal);

        // Iniciar cronómetro
        const startTime = Date.now();
        const timerInterval = setInterval(() => {
            if (!meditationActive) {
                clearInterval(timerInterval);
                return;
            }
            const elapsed = Math.floor((Date.now() - startTime) / 1000);
            const minutes = Math.floor(elapsed / 60);
            const seconds = elapsed % 60;
            const timerElement = document.getElementById('meditation-timer');
            if (timerElement) {
                timerElement.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
            }
        }, 1000);
    }
});

// Sistema Shadow Self
class ShadowSystem {
    constructor() {
        this.todayMetrics = {
            trainingIntensity: 0,
            emotionalIntensity: 0,
            enduranceTime: 0,
            nutritionScore: 0,
            sleepQuality: 0,
            disciplineLevel: 0,
            positiveThoughts: 0
        };

        this.shadowMetrics = JSON.parse(localStorage.getItem('lastDayMetrics')) || {
            trainingIntensity: 7,
            emotionalIntensity: 6,
            enduranceTime: 45,
            nutritionScore: 8,
            sleepQuality: 7,
            disciplineLevel: 7,
            positiveThoughts: 8
        };

        this.victories = JSON.parse(localStorage.getItem('shadowVictories')) || [];
        this.currentStreak = parseInt(localStorage.getItem('shadowStreak')) || 0;
        this.titles = new Set(JSON.parse(localStorage.getItem('shadowTitles')) || []);
        this.shadowEnergy = parseInt(localStorage.getItem('shadowEnergy')) || 0;

        this.updateShadowUI(0);
    }

    updateTodayMetrics(metrics) {
        this.todayMetrics = {...this.todayMetrics, ...metrics};
        this.compareShadow();
    }

    compareShadow() {
        let victories = 0;
        let total = Object.keys(this.todayMetrics).length;

        for (let metric in this.todayMetrics) {
            if (this.todayMetrics[metric] > this.shadowMetrics[metric]) {
                victories++;
            }
        }

        const progress = (victories / total) * 100;
        this.updateShadowUI(progress);

        if (victories === total) {
            this.shadowVictory();
        } else if (victories < total / 2) {
            this.showShadowWarning();
        }
    }

    shadowVictory() {
        this.currentStreak++;
        this.shadowEnergy += 100;
        this.victories.push({
            date: new Date().toISOString(),
            metrics: {...this.todayMetrics}
        });

        this.checkTitles();
        this.saveShadowState();
        this.showVictoryNotification();
    }

    checkTitles() {
        if (this.currentStreak >= 7) this.titles.add('Cazador de Sombras');
        if (this.currentStreak >= 30) this.titles.add('Destructor de Límites');
        if (this.victories.length >= 100) this.titles.add('Maestro de las Sombras');
        if (this.shadowEnergy >= 1000) this.titles.add('Guerrero Ancestral');
    }

    saveShadowState() {
        localStorage.setItem('lastDayMetrics', JSON.stringify(this.todayMetrics));
        localStorage.setItem('shadowVictories', JSON.stringify(this.victories));
        localStorage.setItem('shadowStreak', this.currentStreak.toString());
        localStorage.setItem('shadowTitles', JSON.stringify([...this.titles]));
        localStorage.setItem('shadowEnergy', this.shadowEnergy.toString());
    }

    updateShadowUI(progress) {
        const elements = {
            streak: document.getElementById('shadow-streak'),
            energy: document.getElementById('shadow-energy'),
            titles: document.getElementById('shadow-titles'),
            progress: document.getElementById('shadow-progress'),
            comparison: document.getElementById('shadow-comparison')
        };

        if (elements.streak) elements.streak.textContent = this.currentStreak;
        if (elements.energy) elements.energy.textContent = `${this.shadowEnergy} energía`;
        if (elements.titles) {
            elements.titles.textContent = [...this.titles].join(', ') || 'Ningún título aún';
        }
        if (elements.progress) {
            elements.progress.style.width = `${progress}%`;
            elements.progress.setAttribute('aria-valuenow', progress);
            elements.progress.textContent = `${Math.round(progress)}%`;
        }
        if (elements.comparison) {
            elements.comparison.innerHTML = this.generateComparisonTable();
        }
    }

    generateComparisonTable() {
        let html = '<table class="table table-dark"><thead><tr><th>Métrica</th><th>Tu Valor</th><th>Sombra</th></tr></thead><tbody>';
        for (let metric in this.todayMetrics) {
            const metricName = metric.charAt(0).toUpperCase() + metric.slice(1).replace(/([A-Z])/g, ' $1');
            const todayValue = this.todayMetrics[metric];
            const shadowValue = this.shadowMetrics[metric] || 0;
            const isBetter = todayValue > shadowValue ? 'text-success' :
                todayValue < shadowValue ? 'text-danger' : '';
            html += `<tr><td>${metricName}</td><td class="${isBetter}">${todayValue}</td><td>${shadowValue}</td></tr>`;
        }
        html += '</tbody></table>';
        return html;
    }

    showVictoryNotification() {
        showNotification(
            `¡Victoria contra tu Sombra! 🎯 Racha: ${this.currentStreak} días. Nueva energía: ${this.shadowEnergy}`,
            'success'
        );
    }

    showShadowWarning() {
        showNotification(
            'Tu sombra está ganando terreno... 💪 ¡Supérala mañana!',
            'warning'
        );
    }
}