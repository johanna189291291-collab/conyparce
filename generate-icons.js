const Jimp = require('jimp');

async function createIcon(size, text, color, outputPath) {
    const image = new Jimp(size, size, color);
    const font = await Jimp.loadFont(Jimp.FONT_SANS_64_WHITE);
    
    image.print(
        font,
        0,
        0,
        {
            text: text,
            alignmentX: Jimp.HORIZONTAL_ALIGN_CENTER,
            alignmentY: Jimp.VERTICAL_ALIGN_MIDDLE
        },
        size,
        size
    );
    
    await image.writeAsync(outputPath);
}

async function generateIcons() {
    // Iconos principales
    await createIcon(192, 'T', 0x1a1f25FF, 'assets/icon-192.png');
    await createIcon(512, 'T', 0x1a1f25FF, 'assets/icon-512.png');
    
    // Iconos de navegación
    await createIcon(96, '🏋️', 0x2d3748FF, 'assets/fisica-icon.png');
    await createIcon(96, '🧠', 0x2d3748FF, 'assets/mental-icon.png');
    await createIcon(96, '🤝', 0x2d3748FF, 'assets/social-icon.png');
    await createIcon(96, '💰', 0x2d3748FF, 'assets/financiero-icon.png');
    
    // Favicon
    await createIcon(32, 'T', 0x1a1f25FF, 'assets/favicon.png');
    
    console.log('Iconos generados exitosamente');
}

generateIcons().catch(console.error);
