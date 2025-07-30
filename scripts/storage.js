/**
 * Módulo de almacenamiento encriptado
 */

class SecureStorage {
    constructor() {
        this.licenseManager = licenseManager; // Instancia de LicenseManager
    }

    /**
     * Encripta datos usando AES
     * @param {Object} data - Datos a encriptar
     * @returns {string} Datos encriptados en base64
     */
    encrypt(data) {
        const key = this.licenseManager.getEncryptionKey();
        if (!key) throw new Error('No hay licencia válida para encriptar');

        const jsonStr = JSON.stringify(data);
        return CryptoJS.AES.encrypt(jsonStr, key).toString();
    }

    /**
     * Desencripta datos usando AES
     * @param {string} encryptedData - Datos encriptados en base64
     * @returns {Object} Datos desencriptados
     */
    decrypt(encryptedData) {
        const key = this.licenseManager.getEncryptionKey();
        if (!key) throw new Error('No hay licencia válida para desencriptar');

        const bytes = CryptoJS.AES.decrypt(encryptedData, key);
        const decryptedStr = bytes.toString(CryptoJS.enc.Utf8);
        return JSON.parse(decryptedStr);
    }

    /**
     * Guarda datos encriptados en localStorage
     * @param {string} key - Clave para almacenar
     * @param {Object} data - Datos a guardar
     */
    saveData(key, data) {
        try {
            const encryptedData = this.encrypt(data);
            localStorage.setItem(key, encryptedData);
        } catch (error) {
            console.error('Error al guardar datos:', error);
            throw error;
        }
    }

    /**
     * Recupera y desencripta datos de localStorage
     * @param {string} key - Clave a recuperar
     * @returns {Object|null} Datos desencriptados o null si no existen
     */
    loadData(key) {
        try {
            const encryptedData = localStorage.getItem(key);
            if (!encryptedData) return null;
            return this.decrypt(encryptedData);
        } catch (error) {
            console.error('Error al cargar datos:', error);
            return null;
        }
    }

    /**
     * Guarda el progreso del usuario
     * @param {Object} progress - Datos de progreso
     */
    saveProgress(progress) {
        this.saveData('titan_progress', {
            ...progress,
            lastUpdate: new Date().toISOString()
        });
    }

    /**
     * Carga el progreso del usuario
     * @returns {Object|null} Datos de progreso o null
     */
    loadProgress() {
        return this.loadData('titan_progress');
    }
}

// Exportar una instancia única
const secureStorage = new SecureStorage();
