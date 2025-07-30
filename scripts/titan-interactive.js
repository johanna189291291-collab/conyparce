// Configuración de Chart.js para temas oscuros
Chart.defaults.color = '#ffffff';
Chart.defaults.backgroundColor = 'rgba(255, 255, 255, 0.1)';
Chart.defaults.borderColor = 'rgba(255, 255, 255, 0.1)';

// Inicializar los gráficos cuando el documento esté listo
document.addEventListener('DOMContentLoaded', function() {
    initializeCharts();
    initializeAnimations();
});

// Función para inicializar los gráficos
function initializeCharts() {
    // Gráfico de progreso
    const progressCtx = document.getElementById('progressChart')?.getContext('2d');
    if (progressCtx) {
        const gradient = progressCtx.createLinearGradient(0, 0, 0, 400);
        gradient.addColorStop(0, 'rgba(52, 152, 219, 0.5)');
        gradient.addColorStop(1, 'rgba(46, 204, 113, 0.1)');

        new Chart(progressCtx, {
            type: 'line',
            data: {
                labels: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
                datasets: [{
                    label: 'Progreso Diario',
                    data: [65, 72, 68, 85, 82, 90, 88],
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
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                }
            }
        });
    }

    // Gráfico de habilidades
    const skillsCtx = document.getElementById('skillsChart')?.getContext('2d');
    if (skillsCtx) {
        new Chart(skillsCtx, {
            type: 'radar',
            data: {
                labels: ['Fuerza', 'Agilidad', 'Intelecto', 'Resistencia', 'Técnica', 'Sabiduría'],
                datasets: [{
                    label: 'Nivel Actual',
                    data: [85, 88, 92, 78, 83, 87],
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
                        angleLines: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        },
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        },
                        pointLabels: {
                            font: {
                                size: 12
                            }
                        },
                        suggestedMin: 0,
                        suggestedMax: 100
                    }
                }
            }
        });
    }
}

// Función para inicializar animaciones
function initializeAnimations() {
    // Animación de entrada para las tarjetas
    gsap.from('.stat-card', {
        duration: 0.8,
        y: 50,
        opacity: 0,
        stagger: 0.2,
        ease: 'power2.out'
    });

    // Animación de la barra de experiencia
    gsap.to('.exp-fill', {
        width: '75%',
        duration: 1.5,
        ease: 'power2.out'
    });

    // Animación para los atributos
    gsap.from('.attribute', {
        scale: 0.5,
        opacity: 0,
        duration: 0.5,
        stagger: 0.1,
        ease: 'back.out(1.7)'
    });

    // Efecto de hover para las tarjetas
    document.querySelectorAll('.stat-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const xPercent = x / rect.width * 100;
            const yPercent = y / rect.height * 100;

            card.style.transform = `perspective(1000px) rotateY(${(xPercent - 50) * 0.03}deg) rotateX(${(yPercent - 50) * -0.03}deg)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'none';
        });
    });
}

// Función para actualizar los datos en tiempo real
function updateStats(newData) {
    // Actualizar valores de estadísticas
    gsap.to('.metric-value', {
        duration: 1,
        snap: { textContent: 1 },
        textContent: newData.value,
        ease: 'power1.out'
    });
}

// Inicializar efectos de partículas
function createParticles() {
    const container = document.getElementById('particleContainer');
    if (!container) return;

    // Limpiar partículas existentes
    container.innerHTML = '';

    // Crear nuevas partículas
    for (let i = 0; i < 50; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 8 + 's';
        particle.style.width = Math.random() * 4 + 2 + 'px';
        particle.style.height = particle.style.width;
        container.appendChild(particle);
    }
}

// Inicializar tooltips y popovers
function initializeTooltips() {
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });
}

// Llamar a las funciones de inicialización
document.addEventListener('DOMContentLoaded', () => {
    createParticles();
    initializeTooltips();
    // Recrear partículas cada 30 segundos para mantener el efecto fresco
    setInterval(createParticles, 30000);
});
