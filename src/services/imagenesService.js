import sharp from "sharp";

function escaparXml(texto) {

    return texto
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
}

export async function aplicarMarcaAgua(
    imagenBase64,
    texto
) {

    if (typeof texto !== "string" || !texto.trim()) {
        return imagenBase64;
    }

    const coincidencia = imagenBase64.match(
        /^data:image\/(jpeg|png|webp);base64,(.+)$/s
    );

    if (!coincidencia) {
        throw new Error("Formato de imagen inválido");
    }

    const formato = coincidencia[1];

    const buffer = Buffer.from(
        coincidencia[2],
        "base64"
    );

    // Corregir la orientación de la imagen
    const original = await sharp(buffer)
        .autoOrient()
        .toBuffer();

    const metadata = await sharp(original).metadata();

    const ancho = metadata.width;
    const alto = metadata.height;

    const textoSeguro = escaparXml(texto.trim());

    const tamanioFuente = Math.max(
        1,
        Math.min(
            ancho * 0.07,
            alto * 0.15,
            ancho * 1.2 / [...texto.trim()].length
        )
    );

    const marcaSvg = `
        <svg
            width="${ancho}"
            height="${alto}"
            xmlns="http://www.w3.org/2000/svg">

            <text
                x="50%"
                y="50%"
                text-anchor="middle"
                dominant-baseline="middle"
                font-family="Arial, sans-serif"
                font-size="${tamanioFuente}"
                font-weight="bold"
                fill="white"
                fill-opacity="0.65"
                stroke="black"
                stroke-opacity="0.4"
                stroke-width="${tamanioFuente * 0.025}"
                transform="rotate(-20 ${ancho / 2} ${alto / 2})">

                ${textoSeguro}

            </text>

        </svg>
    `;

    const imagenProcesada = await sharp(original)
        .composite([
            {
                input: Buffer.from(marcaSvg),
                gravity: "center"
            }
        ])
        .toFormat(formato)
        .toBuffer();

    return `data:image/${formato};base64,` +
        imagenProcesada.toString("base64");
}

export async function prepararImagenVisible(imagen) {

    if (!imagen.copyright || !imagen.marca_agua) {
        return imagen;
    }

    return {
        ...imagen,

        imagen_base64: await aplicarMarcaAgua(
            imagen.imagen_base64,
            imagen.marca_agua
        )
    };
}