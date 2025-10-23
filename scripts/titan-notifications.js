/**
 * Sistema de Notificaciones para la Guía del Titán
 * Proporciona feedback visual profesional al usuario
 */
class TitanNotifications {
    static TYPES = {
        SUCCESS: 'success',
        ERROR: 'error',
        WARNING: 'warning',
        INFO: 'info'
    };

    static show(message, type = this.TYPES.INFO) {
        const notification = document.createElement('div');
        notification.className = `titan-notification ${type}`;
        
        const icon = this.getIcon(type);
        
        notification.innerHTML = `
            <div class="notification-content">
                <i class="bi ${icon}"></i>
                <span>${message}</span>
            </div>
            <button class="notification-close">
                <i class="bi bi-x"></i>
            </button>
        `;

        document.body.appendChild(notification);

        // Animación de entrada
        requestAnimationFrame(() => {
            notification.classList.add('show');
        });

        // Auto-cerrar después de 5 segundos
        setTimeout(() => {
            this.hide(notification);
        }, 5000);

        // Cerrar al hacer clic
        notification.querySelector('.notification-close').onclick = () => {
            this.hide(notification);
        };
    }

    static hide(notification) {
        notification.classList.remove('show');
        notification.addEventListener('transitionend', () => {
            notification.remove();
        });
    }

    static getIcon(type) {
        switch(type) {
            case this.TYPES.SUCCESS:
                return 'bi-check-circle-fill';
            case this.TYPES.ERROR:
                return 'bi-exclamation-circle-fill';
            case this.TYPES.WARNING:
                return 'bi-exclamation-triangle-fill';
            case this.TYPES.INFO:
            default:
                return 'bi-info-circle-fill';
        }
    }

    static success(message) {
        this.show(message, this.TYPES.SUCCESS);
    }

    static error(message) {
        this.show(message, this.TYPES.ERROR);
    }

    static warning(message) {
        this.show(message, this.TYPES.WARNING);
    }

    static info(message) {
        this.show(message, this.TYPES.INFO);
    }
}

// Exportar para uso en otros módulos
window.TitanNotifications = TitanNotifications;
