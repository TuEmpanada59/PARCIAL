// Banco de preguntas del parcial.
// tipo: "unica" (una respuesta), "vf" (verdadero o falso), "multiple" (varias correctas)
// correcta: índice de la opción correcta, o lista de índices en las de tipo "multiple".

const RONDAS = [
  {
    id: "facil",
    nombre: "Ronda fácil",
    puntos: 1,
    intro: "Para calentar. Si conoces a Sergio aunque sea un poquito, esto sale solo.",
    preguntas: [
      {
        texto: "¿Quién es el cantante favorito de Sergio?",
        tipo: "unica",
        opciones: ["Ozuna", "Arcángel", "Cosculluela", "Jessi Uribe"],
        correcta: 1,
      },
      {
        texto: "¿En qué año se graduó Sergio?",
        tipo: "unica",
        opciones: ["2021", "2022", "2019", "2020"],
        correcta: 3,
      },
      {
        texto: "¿A los cuántos años empezó a jugar fútbol Sergio?",
        tipo: "unica",
        opciones: ["6", "7", "10", "8"],
        correcta: 3,
      },
      {
        texto: "¿Cuál es la película animada favorita de Sergio?",
        tipo: "unica",
        opciones: ["Toy Story", "Bichos", "Cars", "Enredados"],
        correcta: 2,
      },
      {
        texto: "Sergio ha ido mucho a discotecas.",
        tipo: "vf",
        opciones: ["Verdadero", "Falso"],
        correcta: 1,
      },
    ],
  },
  {
    id: "media",
    nombre: "Ronda media",
    puntos: 2,
    intro: "Aquí ya hay que haber puesto atención en las conversaciones.",
    preguntas: [
      {
        texto: "¿En qué año viajó Sergio a Chile?",
        tipo: "unica",
        opciones: ["2022", "2017", "2021", "2016"],
        correcta: 2,
      },
      {
        texto: "¿Qué quería estudiar Sergio anteriormente?",
        tipo: "unica",
        opciones: ["Medicina", "Contabilidad", "Administración de empresas", "Diseño gráfico"],
        correcta: 0,
      },
      {
        texto: "Lo más importante para Sergio es la familia.",
        tipo: "vf",
        opciones: ["Verdadero", "Falso"],
        correcta: 0,
      },
      {
        texto: "¿Cómo se llama el peluche que Sergio tiene desde chiquito?",
        tipo: "unica",
        opciones: ["Punch", "Puchis", "Ringo", "Rango"],
        correcta: 1,
      },
      {
        texto: "¿En qué año tuvo Sergio su primera novia?",
        tipo: "unica",
        opciones: ["2015", "2020", "2018", "2026"],
        correcta: 0,
      },
    ],
  },
  {
    id: "dificil",
    nombre: "Ronda difícil",
    puntos: 3,
    intro: "Solo para quien de verdad ha escuchado todas las historias.",
    preguntas: [
      {
        texto: "A Sergio lo atropelló una moto.",
        tipo: "vf",
        opciones: ["Verdadero", "Falso"],
        correcta: 0,
      },
      {
        texto: "¿Cuántos años perdió Sergio?",
        tipo: "unica",
        opciones: ["1", "3", "4", "5"],
        correcta: 2,
      },
      {
        texto: "¿En qué institución se graduó Sergio?",
        tipo: "unica",
        opciones: ["Politécnico Mayor", "Jesús Rey", "I.E. El Diamante", "Fe y Alegría Aures"],
        correcta: 0,
      },
      {
        texto: "¿Cuál es el apodo que le tienen a Sergio en la familia?",
        tipo: "unica",
        opciones: ["Checho", "Ser", "Sergi", "Chechito"],
        correcta: 1,
      },
      {
        texto: "Selecciona al menos un equipo en el que Sergio hizo pruebas físicas.",
        tipo: "multiple",
        opciones: [
          "Universidad Católica de Chile",
          "Unión Española",
          "Coquimbo Unido",
          "U. de Chile",
        ],
        correcta: [0, 1],
      },
    ],
  },
];
