/**
 * Módulo de gestión de licencias JWT
 */

class LicenseManager {
    constructor() {
        this.LICENSE_KEY = 'titan_license';
        this.ACTIVATION_ATTEMPTS_KEY = 'titan_activation_attempts';
        this.MAX_ATTEMPTS = 5;
        this.ATTEMPT_RESET_TIME = 30 * 60 * 1000; // 30 minutos
    }

    /**
     * Valida la estructura y expiración de una licencia JWT
     * @param {string} token - Token JWT a validar
     * @returns {Object|null} Payload decodificado o null si es inválido
     */
    validateLicense(token) {
        try {
            if (!this.canAttemptActivation()) {
                throw new Error('Demasiados intentos. Por favor, espera 30 minutos.');
            }

            // Dividir el token en sus partes
            const [header, payload, signature] = token.split('.');
            
            if (!header || !payload || !signature) {
                throw new Error('Formato de licencia inválido');
            }

            // Decodificar el payload
            const decodedPayload = JSON.parse(atob(payload));
            
            // Validar estructura mínima
            if (!decodedPayload.usuario || !decodedPayload.producto || !decodedPayload.expira) {
                throw new Error('Estructura de licencia inválida');
            }

            // Validar producto
            if (decodedPayload.producto !== 'guia-titan') {
                throw new Error('Esta licencia no corresponde a Guía del Titán');
            }

            // Validar fecha de expiración
            const expirationDate = new Date(decodedPayload.expira);
            if (expirationDate < new Date()) {
                throw new Error('La licencia ha expirado');
            }

            // Validación exitosa, resetear intentos
            this.resetAttempts();
            return decodedPayload;

        } catch (error) {
            this.recordAttempt();
            throw error;
        }
    }

    /**
     * Guarda la licencia en localStorage
     * @param {string} token - Token JWT válido
     */
    saveLicense(token) {
        localStorage.setItem(this.LICENSE_KEY, token);
    }

    /**
     * Obtiene la licencia guardada
     * @returns {string|null} Token JWT o null si no existe
     */
    getLicense() {
        return localStorage.getItem(this.LICENSE_KEY);
    }

    /**
     * Verifica si hay una licencia válida activa
     * @returns {boolean} true si hay una licencia válida
     */
    hasValidLicense() {
        try {
            console.log('Verificando licencia...');
            const token = this.getLicense();
            console.log('Token encontrado:', token ? 'Sí' : 'No');
            
            if (!token) return false;
            
            console.log('Validando token...');
            const payload = this.validateLicense(token);
            console.log('Resultado validación:', payload ? 'Válido' : 'Inválido');
            
            return payload !== null;
        } catch (error) {
            console.error('Error en hasValidLicense:', error);
            return false;
        }
    }

    /**
     * Genera una clave de encriptación a partir de la licencia
     * @returns {string} Clave de 32 caracteres para AES
     */
    getEncryptionKey() {
        const license = this.getLicense();
        if (!license) return null;
        
        // Usar SHA-256 para generar una clave consistente
        const hash = CryptoJS.SHA256(license).toString();
        return hash.slice(0, 32); // Usar primeros 32 caracteres como clave
    }

    /**
     * Verifica si se pueden realizar más intentos de activación
     * @private
     */
    canAttemptActivation() {
        const attempts = this.getAttempts();
        if (!attempts) return true;

        if (attempts.count >= this.MAX_ATTEMPTS) {
            const timeSinceLastAttempt = Date.now() - attempts.lastAttempt;
            if (timeSinceLastAttempt < this.ATTEMPT_RESET_TIME) {
                return false;
            }
            this.resetAttempts();
        }
        return true;
    }

    /**
     * Registra un intento de activación
     * @private
     */
    recordAttempt() {
        let attempts = this.getAttempts() || { count: 0, lastAttempt: Date.now() };
        attempts.count++;
        attempts.lastAttempt = Date.now();
        localStorage.setItem(this.ACTIVATION_ATTEMPTS_KEY, JSON.stringify(attempts));
    }

    /**
     * Obtiene el registro de intentos
     * @private
     */
    getAttempts() {
        const attempts = localStorage.getItem(this.ACTIVATION_ATTEMPTS_KEY);
        return attempts ? JSON.parse(attempts) : null;
    }

    /**
     * Resetea el contador de intentos
     * @private
     */
    resetAttempts() {
        localStorage.removeItem(this.ACTIVATION_ATTEMPTS_KEY);
    }

    /**
     * Verifica si la licencia está próxima a expirar
     * @returns {boolean}
     */
    isLicenseExpiringSoon() {
        const license = this.getLicense();
        if (!license) return false;

        const payload = this.validateLicense(license);
        if (!payload) return false;

        const expirationDate = new Date(payload.expira);
        const now = new Date();
        const daysToExpire = Math.ceil((expirationDate - now) / (1000 * 60 * 60 * 24));

        return daysToExpire <= 7; // Notificar si quedan 7 días o menos
    }

    /**
     * Activa la licencia y muestra una animación de éxito
     * @param {string} token 
     */
    async activateLicense(token) {
        try {
            const payload = this.validateLicense(token);
            if (!payload) throw new Error('Licencia inválida');

            this.saveLicense(token);
            await this.showActivationSuccess();
            return true;
        } catch (error) {
            this.showActivationError(error.message);
            return false;
        }
    }

    /**
     * Muestra una animación de activación exitosa
     * @private
     */
    async showActivationSuccess() {
        // Implementar animación de éxito con GSAP
        gsap.to('.activation-card', {
            scale: 1.05,
            duration: 0.3,
            ease: 'power2.out'
        });

        await new Promise(resolve => setTimeout(resolve, 300));

        gsap.to('.activation-card', {
            scale: 0,
            opacity: 0,
            duration: 0.5,
            ease: 'power2.in',
            onComplete: () => {
                window.location.href = 'index.html';
            }
        });
    }

    /**
     * Muestra un mensaje de error en la activación
     * @private
     */
    showActivationError(message) {
        const errorElement = document.querySelector('.activation-error');
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.classList.add('show');
            
            gsap.from(errorElement, {
                y: -20,
                opacity: 0,
                duration: 0.3
            });
        }
    }
}

// Exportar una instancia única
const licenseManager = new LicenseManager();
