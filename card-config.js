/**
 * Configuración de la Tarjeta Navideña con Audio
 * ==============================================
 * Puedes editar los textos, tu firma y los MP3 asignados a cada sección.
 */

window.CARD_CONFIG = {
  pageTitle: "Para Marcela, Emiliano y Silvia — Feliz Navidad",
  yearLabel: "Navidad & Fiestas",
  recipients: "Marcela, Emiliano y Silvia",
  coverSubtitle: "Un pequeño detalle para estas fiestas",

  musicTracks: [
    {
      label: "Christmas Preparations",
      src: "bombinsound-christmas-celebration-event-version-6-christmas-preparations-637682.mp3"
    },
    {
      label: "Uplifting Christmas",
      src: "loka_music-uplifting-christmas-640586.mp3"
    },
    {
      label: "Jingle Bells",
      src: "viacheslavstarostin-jingle-bells-645440.mp3"
    }
  ],

  openChimeSrc: "keannix-wind-chimes-2-522921.mp3",

  sections: [
    {
      id: "intro",
      tabLabel: "✦ Para los tres",
      tag: "Carta de apertura y despedida",
      badge: "Inicio y cierre",
      title: "Queridos Marcela, Emiliano y Silvia:",
      paragraphs: [
        "No quería dejar pasar estas fechas sin enviarles este pequeño detalle para que lo compartan. Es un gesto muy humilde frente a todo lo que han hecho por mí, pero lleva toda mi gratitud por haberme acogido en su hogar y haberme dejado compartir tantos días con ustedes.",
        "Les deseo de corazón una muy feliz Navidad y unas felices fiestas. Espero que disfruten mucho estos detalles y que vengan muchas más fiestas y muchas más felicidades por delante."
      ],
      signatureClosing: "Con todo mi cariño,",
      senderName: "",
      ambientSrc: "keannix-wind-chimes-2-522921.mp3",
      ambientLabel: "Campanillas de bienvenida",
      loopAmbient: false
    },
    {
      id: "marcela",
      tabLabel: "Marcela",
      tag: "Calidez y amistad",
      badge: "Ambiente: Campanillas y brisa cálida",
      title: "Querida Marcela",
      paragraphs: [
        "Marcela, gracias por ser una gran amiga, una persona tan cálida, amorosa y abierta. Nunca olvidaré cómo me recibiste en tu casa haciéndome sentir como si viviera ahí, ni todos los buenos momentos que pasamos por el centro de Torrejón."
      ],
      ambientSrc: "alex_jauk-beautiful-wind-chimes-amp-bells-ambience-434527.mp3",
      ambientLabel: "Campanillas y ambiente navideño cálido",
      loopAmbient: true
    },
    {
      id: "emiliano",
      tabLabel: "Emiliano",
      tag: "Generosidad y conversación",
      badge: "Ambiente: Campanadas clásicas",
      title: "Querido Emiliano",
      paragraphs: [
        "Emiliano, gracias por ser una persona tan justa, diligente y buena. Te agradezco de corazón que también me abrieras tus puertas, que compartieras conmigo tu mesa y tu conocimiento, y todas esas conversaciones tan interesantes que hemos tenido."
      ],
      ambientSrc: "freesound_community-old-clock-chimes-74624.mp3",
      ambientLabel: "Campanadas de reloj antiguo",
      loopAmbient: true
    },
    {
      id: "silvia",
      tabLabel: "Silvia",
      tag: "Alegría e ilusión",
      badge: "Ambiente: Campanillas luminosas",
      title: "Querida Silvia",
      paragraphs: [
        "Y a ti, Silvia, por supuesto, gracias por ser una muchacha increíble, por todos los buenos momentos que hemos pasado y por haberme dado tanta ilusión en la vida."
      ],
      ambientSrc: "freesound_community-wind-chime-small-64660.mp3",
      ambientLabel: "Campanillas pequeñas de viento",
      loopAmbient: true
    }
  ]
};
