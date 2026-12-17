/**
 * Configuración de la Tarjeta Navideña
 * ====================================
 * Puedes editar los textos, tu firma y las fotos directamente aquí.
 * Para añadir tus propias fotos:
 *   1. Copia tus imágenes dentro de la carpeta "photos/" (por ejemplo: photos/cena.jpg).
 *   2. Añádelas en la lista "photos" de abajo con su descripción.
 */

window.CARD_CONFIG = {
  pageTitle: "Para Marcela, Emiliano y Silvia — Feliz Navidad",
  coverSubtitle: "Un pequeño detalle para estas fiestas",
  recipients: "Marcela, Emiliano y Silvia",
  yearLabel: "Navidad & Fiestas",

  greeting: "Queridos Marcela, Emiliano y Silvia:",
  intro: [
    "No quería dejar pasar estas fechas sin enviarles este pequeño detalle para que lo compartan. Es un gesto muy humilde frente a todo lo que han hecho por mí, pero lleva toda mi gratitud por haberme acogido en su hogar y haberme dejado compartir tantos días con ustedes."
  ],

  dedications: [
    {
      name: "Marcela",
      tag: "Calidez y amistad",
      message:
        "Marcela, gracias por ser una gran amiga, una persona tan cálida, amorosa y abierta. Nunca olvidaré cómo me recibiste en tu casa haciéndome sentir como si viviera ahí, ni todos los buenos momentos que pasamos por el centro de Torrejón."
    },
    {
      name: "Emiliano",
      tag: "Generosidad y conversación",
      message:
        "Emiliano, gracias por ser una persona tan justa, diligente y buena. Te agradezco de corazón que también me abrieras tus puertas, que compartieras conmigo tu mesa y tu conocimiento, y todas esas conversaciones tan interesantes que hemos tenido."
    },
    {
      name: "Silvia",
      tag: "Alegría e ilusión",
      message:
        "Y a ti, Silvia, por supuesto, gracias por ser una muchacha increíble, por todos los buenos momentos que hemos pasado y por haberme dado tanta ilusión en la vida."
    }
  ],

  galleryTitle: "Momentos compartidos",
  gallerySubtitle: "Pequeños recuerdos que guardo con todo mi cariño",

  photos: [
    {
      src: "photos/momento-1.jpg",
      caption: "Noches alrededor de la mesa, entre risas y buenas conversaciones",
      place: "En casa"
    },
    {
      src: "photos/momento-2.jpg",
      caption: "Paseos y luces navideñas por el centro de Torrejón",
      place: "Torrejón"
    },
    {
      src: "photos/momento-3.jpg",
      caption: "Brindando por todo lo vivido y por lo que está por venir",
      place: "Felices fiestas"
    }
  ],

  closing:
    "Les deseo de corazón una muy feliz Navidad y unas felices fiestas. Espero que disfruten mucho estos detalles y que vengan muchas más fiestas y muchas más felicidades por delante.",
  signatureClosing: "Con todo mi cariño,",
  senderName: "" // Opcional: escribe aquí tu nombre si deseas que aparezca debajo de "Con todo mi cariño,"
};
