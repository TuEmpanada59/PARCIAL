(function () {
  "use strict";

  const hoja = document.getElementById("hoja");
  const LETRAS = ["A", "B", "C", "D", "E", "F"];

  // Lista plana de preguntas con su ronda, para avanzar en orden.
  const TODAS = [];
  RONDAS.forEach((ronda, r) => {
    ronda.preguntas.forEach((p, i) => TODAS.push({ ...p, ronda: r, numEnRonda: i }));
  });
  const PUNTAJE_MAX = TODAS.reduce((s, p) => s + RONDAS[p.ronda].puntos, 0);

  const estado = {
    nombre: "",
    indice: 0,
    seleccion: [],
    revelada: false,
    respuestas: [], // { elegidas: [], puntos, resultado: "bien" | "parcial" | "mal" }
  };

  const fecha = new Date().toLocaleDateString("es-CO", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // ---------- utilidades ----------

  function esc(texto) {
    return String(texto)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function correctas(p) {
    return Array.isArray(p.correcta) ? p.correcta : [p.correcta];
  }

  function calificar(p, elegidas) {
    const ok = correctas(p);
    const valor = RONDAS[p.ronda].puntos;
    const malas = elegidas.filter((i) => !ok.includes(i)).length;
    const buenas = elegidas.filter((i) => ok.includes(i)).length;
    if (malas === 0 && buenas === ok.length) return { puntos: valor, resultado: "bien" };
    if (p.tipo === "multiple" && malas === 0 && buenas > 0) {
      return { puntos: valor / 2, resultado: "parcial" };
    }
    return { puntos: 0, resultado: "mal" };
  }

  function nota(puntos) {
    return Math.round((puntos / PUNTAJE_MAX) * 50) / 10; // escala 0.0 a 5.0
  }

  function fmtPuntos(n) {
    return Number.isInteger(n) ? String(n) : n.toFixed(1);
  }

  function pinta(html) {
    hoja.innerHTML = html;
    hoja.classList.remove("entra");
    void hoja.offsetWidth; // reinicia la animación de entrada
    hoja.classList.add("entra");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function encabezado() {
    return `
      <header class="membrete">
        <div class="membrete-fila">
          <span class="etiqueta">Universidad de la Vida</span>
          <span class="etiqueta">Fecha: ${esc(fecha)}</span>
        </div>
        <h1 class="titulo">Parcial final</h1>
        <p class="materia">Asignatura: <strong>Conociendo a Sergio</strong> · Docente: Sergio</p>
        ${
          estado.nombre
            ? `<p class="estudiante">Estudiante: <span class="a-mano">${esc(estado.nombre)}</span></p>`
            : ""
        }
      </header>`;
  }

  function casillas() {
    let html = '<ol class="casillas" aria-label="Progreso">';
    TODAS.forEach((p, i) => {
      const r = estado.respuestas[i];
      let clase = "casilla";
      if (r) clase += " " + r.resultado;
      if (i === estado.indice && !r) clase += " actual";
      if (p.numEnRonda === 0 && i > 0) clase += " corte";
      const marca = r ? (r.resultado === "bien" ? "✓" : r.resultado === "parcial" ? "½" : "✗") : "";
      html += `<li class="${clase}" title="Pregunta ${i + 1}">${marca}</li>`;
    });
    return html + "</ol>";
  }

  // ---------- pantallas ----------

  function inicio() {
    pinta(`
      ${encabezado()}
      <section class="instrucciones">
        <h2 class="subtitulo">Instrucciones</h2>
        <ol class="lista-instrucciones">
          <li>El parcial tiene <strong>15 preguntas</strong> en tres rondas: fácil, media y difícil.</li>
          <li>Cada pregunta fácil vale <strong>1 punto</strong>, cada media <strong>2</strong> y cada difícil <strong>3</strong>.</li>
          <li>En la última pregunta puede haber más de una respuesta correcta.</li>
          <li>Se aprueba con <strong>3.0</strong>. No hay segundo calificador.</li>
        </ol>
        <p class="nota-margen a-mano">Sin copiar, ¿listo? 😉</p>
      </section>
      <form class="form-nombre" id="form-nombre">
        <label for="nombre" class="etiqueta">Nombre de quien presenta</label>
        <input id="nombre" name="nombre" class="campo a-mano" autocomplete="off" maxlength="40"
               placeholder="Escribe tu nombre aquí" value="${esc(estado.nombre)}" required>
        <button class="boton" type="submit">Empezar el parcial</button>
      </form>`);

    const form = document.getElementById("form-nombre");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const nombre = form.nombre.value.trim();
      if (!nombre) return;
      estado.nombre = nombre;
      estado.indice = 0;
      estado.respuestas = [];
      introRonda(0);
    });
  }

  function introRonda(r) {
    const ronda = RONDAS[r];
    pinta(`
      ${encabezado()}
      ${casillas()}
      <section class="intro-ronda">
        <p class="etiqueta">Ronda ${r + 1} de ${RONDAS.length}</p>
        <h2 class="titulo-ronda">${esc(ronda.nombre)}</h2>
        <p class="texto-ronda">${esc(ronda.intro)}</p>
        <p class="valor-ronda a-mano">${ronda.preguntas.length} preguntas · ${ronda.puntos} ${
      ronda.puntos === 1 ? "punto" : "puntos"
    } cada una</p>
        <button class="boton" id="seguir">Comenzar ronda</button>
      </section>`);
    document.getElementById("seguir").addEventListener("click", pregunta);
  }

  function pregunta() {
    const p = TODAS[estado.indice];
    const ronda = RONDAS[p.ronda];
    estado.seleccion = [];
    estado.revelada = false;

    const ayuda =
      p.tipo === "multiple"
        ? "Puedes marcar varias opciones."
        : p.tipo === "vf"
        ? "Verdadero o falso."
        : "Marca una sola opción.";

    const opciones = p.opciones
      .map(
        (texto, i) => `
        <li>
          <button type="button" class="opcion ${p.tipo === "vf" ? "vf" : ""}" data-i="${i}"
                  role="${p.tipo === "multiple" ? "checkbox" : "radio"}" aria-checked="false">
            <span class="letra">${p.tipo === "vf" ? texto[0] : LETRAS[i]}</span>
            <span class="texto-opcion">${esc(texto)}</span>
            <span class="marca a-mano" aria-hidden="true"></span>
          </button>
        </li>`
      )
      .join("");

    pinta(`
      ${encabezado()}
      ${casillas()}
      <section class="bloque-pregunta">
        <div class="meta-pregunta">
          <span class="etiqueta">${esc(ronda.nombre)} · Pregunta ${p.numEnRonda + 1} de ${
      ronda.preguntas.length
    }</span>
          <span class="etiqueta">(${ronda.puntos} ${ronda.puntos === 1 ? "pt" : "pts"})</span>
        </div>
        <h2 class="pregunta"><span class="num">${estado.indice + 1}.</span> ${esc(p.texto)}</h2>
        <p class="ayuda">${ayuda}</p>
        <ul class="opciones ${p.tipo === "vf" ? "opciones-vf" : ""}" role="${
      p.tipo === "multiple" ? "group" : "radiogroup"
    }">${opciones}</ul>
        <p class="retro a-mano" id="retro" role="status"></p>
        <div class="acciones">
          <button class="boton" id="accion" disabled>Responder</button>
        </div>
      </section>`);

    hoja.querySelectorAll(".opcion").forEach((btn) => {
      btn.addEventListener("click", () => elegir(Number(btn.dataset.i)));
    });
    document.getElementById("accion").addEventListener("click", accion);
  }

  function elegir(i) {
    if (estado.revelada) return;
    const p = TODAS[estado.indice];
    if (p.tipo === "multiple") {
      const pos = estado.seleccion.indexOf(i);
      if (pos >= 0) estado.seleccion.splice(pos, 1);
      else estado.seleccion.push(i);
    } else {
      estado.seleccion = [i];
    }
    hoja.querySelectorAll(".opcion").forEach((btn) => {
      const marcada = estado.seleccion.includes(Number(btn.dataset.i));
      btn.classList.toggle("elegida", marcada);
      btn.setAttribute("aria-checked", String(marcada));
    });
    document.getElementById("accion").disabled = estado.seleccion.length === 0;
  }

  function accion() {
    if (!estado.revelada) revelar();
    else siguiente();
  }

  const FRASES_BIEN = ["¡Bien!", "¡Excelente!", "Eso es", "¡Perfecto!", "Muy bien 👏"];
  const FRASES_MAL = ["Casi…", "Uy, no.", "Nop.", "Ahí no era.", "Fallaste, pero tranqui."];

  function revelar() {
    const p = TODAS[estado.indice];
    const ok = correctas(p);
    const cal = calificar(p, estado.seleccion);
    estado.respuestas[estado.indice] = { elegidas: [...estado.seleccion], ...cal };
    estado.revelada = true;

    hoja.querySelectorAll(".opcion").forEach((btn) => {
      const i = Number(btn.dataset.i);
      const esCorrecta = ok.includes(i);
      const elegida = estado.seleccion.includes(i);
      btn.disabled = true;
      const marca = btn.querySelector(".marca");
      if (esCorrecta) {
        btn.classList.add("correcta");
        marca.textContent = "✓";
      } else if (elegida) {
        btn.classList.add("incorrecta");
        marca.textContent = "✗";
      }
    });

    const retro = document.getElementById("retro");
    const azar = (lista) => lista[Math.floor(Math.random() * lista.length)];
    if (cal.resultado === "bien") {
      retro.textContent = `${azar(FRASES_BIEN)} +${fmtPuntos(cal.puntos)}`;
    } else if (cal.resultado === "parcial") {
      retro.textContent = `Te faltó uno. +${fmtPuntos(cal.puntos)}`;
    } else {
      const textoOk = ok.map((i) => p.opciones[i]).join(" y ");
      retro.textContent = `${azar(FRASES_MAL)} Era ${textoOk}`;
    }
    retro.className = "retro a-mano visible " + cal.resultado;

    // Actualiza la casilla de progreso sin redibujar la hoja.
    const casilla = hoja.querySelectorAll(".casilla")[estado.indice];
    casilla.classList.remove("actual");
    casilla.classList.add(cal.resultado);
    casilla.textContent = cal.resultado === "bien" ? "✓" : cal.resultado === "parcial" ? "½" : "✗";

    const boton = document.getElementById("accion");
    boton.textContent = estado.indice === TODAS.length - 1 ? "Ver mi nota" : "Siguiente";
    boton.focus();
  }

  function siguiente() {
    const anterior = TODAS[estado.indice];
    estado.indice++;
    if (estado.indice >= TODAS.length) return resultado();
    const actual = TODAS[estado.indice];
    if (actual.ronda !== anterior.ronda) introRonda(actual.ronda);
    else pregunta();
  }

  function veredicto(n) {
    if (n >= 4.6) return "Conoces a Sergio mejor que él mismo. Matrícula de honor.";
    if (n >= 4.0) return "Muy bien. Se nota que pones atención cuando habla.";
    if (n >= 3.0) return "Aprobado. Vas por buen camino, pero aún hay historias por escuchar.";
    if (n >= 2.0) return "Perdiste… pero hay habilitación: más conversaciones con Sergio.";
    return "Reprobado. Toca empezar a conocerlo de cero (y eso no está nada mal).";
  }

  function resultado() {
    const total = estado.respuestas.reduce((s, r) => s + r.puntos, 0);
    const n = nota(total);
    const aprobado = n >= 3;

    const porRonda = RONDAS.map((ronda, r) => {
      let pts = 0;
      let max = 0;
      let aciertos = 0;
      TODAS.forEach((p, i) => {
        if (p.ronda !== r) return;
        max += ronda.puntos;
        pts += estado.respuestas[i].puntos;
        if (estado.respuestas[i].resultado === "bien") aciertos++;
      });
      return `
        <li class="fila-ronda">
          <span>${esc(ronda.nombre)}</span>
          <span class="puntos-ronda">${aciertos}/${ronda.preguntas.length} aciertos · ${fmtPuntos(pts)}/${max} pts</span>
        </li>`;
    }).join("");

    const repaso = TODAS.map((p, i) => {
      const r = estado.respuestas[i];
      const idxOk = correctas(p);
      const ok = idxOk.map((j) => p.opciones[j]).join(", ");
      const elegidas = r.elegidas
        .map((j) => (idxOk.includes(j) ? esc(p.opciones[j]) : `<s>${esc(p.opciones[j])}</s>`))
        .join(", ");
      const signo = r.resultado === "bien" ? "✓" : r.resultado === "parcial" ? "½" : "✗";
      return `
        <li class="repaso-item ${r.resultado}">
          <span class="signo a-mano">${signo}</span>
          <div>
            <p class="repaso-pregunta">${i + 1}. ${esc(p.texto)}</p>
            <p class="repaso-respuesta">
              ${
                r.resultado === "bien"
                  ? `Respondiste: <strong>${elegidas}</strong>`
                  : `Respondiste: ${elegidas} · Correcta: <strong>${esc(ok)}</strong>`
              }
            </p>
          </div>
        </li>`;
    }).join("");

    pinta(`
      ${encabezado()}
      ${casillas()}
      <section class="resultado">
        <div class="calificacion ${aprobado ? "aprobado" : "reprobado"}">
          <span class="nota a-mano">${n.toFixed(1)}</span>
          <svg class="circulo" viewBox="0 0 200 120" aria-hidden="true">
            <path d="M30 62 C 28 18, 170 10, 176 58 C 182 104, 38 112, 24 70 C 18 46, 70 22, 120 24"
                  fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
          </svg>
        </div>
        <p class="estado-nota a-mano">${aprobado ? "Aprobado" : "Reprobado"} · ${fmtPuntos(total)} de ${PUNTAJE_MAX} puntos</p>
        <p class="veredicto">${veredicto(n)}</p>

        <ul class="tabla-rondas">${porRonda}</ul>

        <aside class="mensaje">
          <p class="etiqueta">Nota del docente</p>
          <p class="mensaje-texto a-mano">
            Todas las preguntas salieron de los temas que hemos hablado. No está mal si no te acuerdas,
            y no te sientas mal si fallaste alguna: así sigues interesada en conocer más de mí.
          </p>
          <p class="firma a-mano">— Sergio</p>
        </aside>

        <h2 class="subtitulo">Revisión del parcial</h2>
        <ol class="repaso">${repaso}</ol>

        <div class="acciones">
          <button class="boton secundario" id="repetir">Presentar de nuevo</button>
        </div>
      </section>`);

    document.getElementById("repetir").addEventListener("click", () => {
      estado.indice = 0;
      estado.respuestas = [];
      introRonda(0);
    });
  }

  inicio();
})();
