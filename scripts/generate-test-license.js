/**
 * Script para generar licencias de prueba
 * IMPORTANTE: Este archivo es solo para desarrollo y pruebas
 * NO DEBE incluirse en la versión de producción
 */

function generateTestLicense(email = 'test@example.com', expirationDays = 30) {
    // Header estándar para JWT
    const header = {
        alg: "HS256",
        typ: "JWT"
    };

    // Payload con los datos requeridos
    const payload = {
        usuario: email,
        producto: "guia-titan",
        expira: new Date(Date.now() + (expirationDays * 24 * 60 * 60 * 1000)).toISOString().split('T')[0]
    };

    // Codificar header y payload en base64
    const encodedHeader = btoa(JSON.stringify(header));
    const encodedPayload = btoa(JSON.stringify(payload));

    // Generar una firma simulada (32 caracteres aleatorios en hex)
    const simulatedSignature = Array.from(
        { length: 32 },
        () => Math.floor(Math.random() * 16).toString(16)
    ).join('');

    // Construir el JWT
    const jwt = `${encodedHeader}.${encodedPayload}.${simulatedSignature}`;

    return {
        jwt,
        decodedPayload: payload
    };
}

// Función para mostrar la licencia en la página
function displayTestLicense() {
    const license = generateTestLicense();
    const container = document.createElement('div');
    container.style.cssText = `
        position: fixed;
        top: 20px;
        left: 20px;
        background: rgba(0, 0, 0, 0.8);
        color: #00ff00;
        padding: 20px;
        border-radius: 10px;
        font-family: monospace;
        z-index: 9999;
        max-width: 600px;
        word-break: break-all;
    `;

    container.innerHTML = `
        <h3 style="color: #00ff00; margin: 0 0 10px 0">Licencia de Prueba</h3>
        <div style="margin-bottom: 10px;">
            <strong>JWT:</strong><br>
            <span style="color: #fff">${license.jwt}</span>
        </div>
        <div style="margin-bottom: 10px;">
            <strong>Payload Decodificado:</strong><br>
            <pre style="color: #fff">${JSON.stringify(license.decodedPayload, null, 2)}</pre>
        </div>
        <button onclick="copyToClipboard('${license.jwt}')" style="
            background: #00ff00;
            color: black;
            border: none;
            padding: 5px 10px;
            border-radius: 5px;
            cursor: pointer;
        ">Copiar Licencia</button>
    `;

    document.body.appendChild(container);
}

// Función para copiar al portapapeles
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        alert('Licencia copiada al portapapeles');
    }).catch(err => {
        console.error('Error al copiar:', err);
        // Fallback para navegadores que no soporten clipboard API
        const textarea = document.createElement('textarea');
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        alert('Licencia copiada al portapapeles');
    });
}

// Generar licencia al presionar Ctrl+L
document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'l') {
        e.preventDefault();
        displayTestLicense();
    }
});

console.log('Generador de licencias de prueba cargado.');
console.log('Presiona Ctrl+L para generar una licencia de prueba.');
