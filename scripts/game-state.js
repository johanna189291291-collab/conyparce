// Sistema de estado global del juego
const GameState = {
    saveGame() {
        const savedState = localStorage.getItem('titanGameState');
        const currentState = savedState ? JSON.parse(savedState) : gameState;

        // Asegurarnos de que los valores no se reseteen
        if (currentState.character && gameState.character) {
            gameState.character.exp = currentState.character.exp + (gameState.character.exp - currentState.character.exp);
        }

        localStorage.setItem('titanGameState', JSON.stringify(gameState));
        this.updateUI();
    },

    loadGame() {
        const savedState = localStorage.getItem('titanGameState');
        if (savedState) {
            const parsedState = JSON.parse(savedState);

            // Si gameState no está definido, inicializarlo
            if (typeof gameState === 'undefined') {
                window.gameState = parsedState;
            } else {
                Object.assign(gameState, parsedState);
            }
        }
        this.updateUI();
    },

    addExperience(amount) {
        const savedState = localStorage.getItem('titanGameState');
        if (savedState) {
            const currentState = JSON.parse(savedState);
            if (!currentState.character) {
                currentState.character = { exp: 0, expToLevel: 100, level: 1 };
            }
            currentState.character.exp += amount;

            // Verificar si subió de nivel
            while (currentState.character.exp >= currentState.character.expToLevel) {
                currentState.character.exp -= currentState.character.expToLevel;
                currentState.character.level++;
                currentState.character.expToLevel += 50;
                currentState.character.availablePoints = (currentState.character.availablePoints || 0) + 2;
                this.showLevelUpNotification(currentState.character.level);
            }

            localStorage.setItem('titanGameState', JSON.stringify(currentState));

            // Actualizar el gameState local si existe
            if (typeof gameState !== 'undefined') {
                Object.assign(gameState, currentState);
            }
        } else {
            // Si no hay estado guardado, crear uno nuevo
            const initialState = {
                character: {
                    level: 1,
                    exp: amount,
                    expToLevel: 100,
                    availablePoints: 0
                }
            };
            localStorage.setItem('titanGameState', JSON.stringify(initialState));
            if (typeof gameState !== 'undefined') {
                Object.assign(gameState, initialState);
            }
        }

        this.updateUI();
        console.log('EXP añadida:', amount, 'Total:', gameState?.character?.exp);
    },

    showLevelUpNotification(level) {
        const notification = document.createElement('div');
        notification.className = 'notification show';
        notification.innerHTML = `
            <div id="notification-content">
                <i class="bi bi-stars"></i>
                ¡Has subido al nivel ${level}!
            </div>
        `;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 3000);
    },

    updateUI() {
        // Actualizar elementos de la UI que existan en la página actual
        const elements = {
            'character-level': gameState?.character?.level,
            'current-exp': gameState?.character?.exp,
            'exp-to-level': gameState?.character?.expToLevel,
            'available-points': gameState?.character?.availablePoints,
            'exp-bar': `${((gameState?.character?.exp / gameState?.character?.expToLevel) * 100) || 0}%`
        };

        for (const [id, value] of Object.entries(elements)) {
            const element = document.getElementById(id);
            if (element) {
                if (id === 'exp-bar') {
                    element.style.width = value;
                } else {
                    element.textContent = value;
                }
            }
        }
    },

    // Método para recompensar la completación de hábitos
    rewardHabit() {
        const expGain = 25; // EXP base por completar un hábito
        const goldGain = 10; // Oro base por completar un hábito

        gameState.character.gold += goldGain;
        this.addExperience(expGain);

        // Actualizar misiones relacionadas con hábitos
        const dailyRoutineQuest = gameState.quests.find(q => q.id === 'daily_routine');
        if (dailyRoutineQuest) {
            dailyRoutineQuest.progress++;
            if (dailyRoutineQuest.progress >= dailyRoutineQuest.target) {
                this.completeQuest('daily_routine');
            }
        }
    },

    completeQuest(questId) {
        const quest = gameState.quests.find(q => q.id === questId);
        if (quest && quest.progress >= quest.target && !quest.completed) {
            quest.completed = true;
            this.addExperience(quest.reward.exp);
            gameState.character.gold += quest.reward.gold;

            const notification = document.createElement('div');
            notification.className = 'notification show';
            notification.innerHTML = `
                <div id="notification-content">
                    <i class="bi bi-check-circle"></i>
                    ¡Misión completada! Recompensa: ${quest.reward.exp} EXP, ${quest.reward.gold} Oro
                </div>
            `;
            document.body.appendChild(notification);

            setTimeout(() => {
                notification.remove();
            }, 3000);
        }
    }
};

// Agregar evento para guardar automáticamente cuando se cierra la ventana
window.addEventListener('beforeunload', () => {
    GameState.saveGame();
});

// Cargar el estado del juego cuando se carga cualquier página
document.addEventListener('DOMContentLoaded', () => {
    GameState.loadGame();
});
