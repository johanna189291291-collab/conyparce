// Sistema de notificaciones global
const NotificationSystem = {
    show(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.innerHTML = `
            <div class="notification-content">
                <i class="bi bi-${type === 'success' ? 'check-circle' : 'info-circle'}"></i>
                ${message}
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
};

// Sistema de sincronización de experiencia
const ExperienceSystem = {
    addExperience(amount) {
        const state = localStorage.getItem('titanGameState');
        const gameState = state ? JSON.parse(state) : {
            character: {
                level: 1,
                exp: 0,
                expToLevel: 100,
                availablePoints: 0
            }
        };

        gameState.character.exp += amount;

        // Verificar nivel
        while (gameState.character.exp >= gameState.character.expToLevel) {
            gameState.character.exp -= gameState.character.expToLevel;
            gameState.character.level++;
            gameState.character.expToLevel += 50;
            gameState.character.availablePoints += 2;
            NotificationSystem.show(`¡Has subido al nivel ${gameState.character.level}!`, 'success');
        }

        localStorage.setItem('titanGameState', JSON.stringify(gameState));
        this.updateUI();

        // Mostrar notificación de EXP
        NotificationSystem.show(`¡+${amount} EXP!`, 'success');
    },

    updateUI() {
        const elements = {
            'current-exp': document.getElementById('current-exp'),
            'exp-to-level': document.getElementById('exp-to-level'),
            'character-level': document.getElementById('character-level'),
            'exp-bar': document.getElementById('exp-bar')
        };

        const state = JSON.parse(localStorage.getItem('titanGameState'));
        if (!state) return;

        if (elements['current-exp']) elements['current-exp'].textContent = state.character.exp;
        if (elements['exp-to-level']) elements['exp-to-level'].textContent = state.character.expToLevel;
        if (elements['character-level']) elements['character-level'].textContent = state.character.level;
        if (elements['exp-bar']) {
            const percentage = (state.character.exp / state.character.expToLevel) * 100;
            elements['exp-bar'].style.width = `${percentage}%`;
        }
    }
};
