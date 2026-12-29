// EL "CEREBRO" DE LA APP
// Aquí está todo lo que hace que la app funcione:
// guardar hábitos, marcarlos y contar los días seguidos.

// ---------------------------------------------------------------
// 1. GUARDAR Y LEER LOS DATOS DEL MÓVIL
// ---------------------------------------------------------------
// Los datos se guardan en el "almacén" del navegador (localStorage).
// Cada hábito tiene esta forma:
//   { id: 123, nombre: "Beber agua", dias: ["2026-12-27", "2026-12-28"] }
// "dias" es la lista de fechas en las que lo marcaste.

const CLAVE = "mis-habitos";

function leerHabitos() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE)) || [];
  } catch (error) {
    return []; // si algo falla, empezamos con la lista vacía
  }
}

function guardarHabitos() {
  localStorage.setItem(CLAVE, JSON.stringify(habitos));
}

let habitos = leerHabitos();

// ---------------------------------------------------------------
// 2. AYUDANTES PARA LAS FECHAS
// ---------------------------------------------------------------

// Convierte una fecha en texto tipo "2026-12-28" (según tu hora local)
function fechaATexto(fecha) {
  const año = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${año}-${mes}-${dia}`;
}

function hoy() {
  return fechaATexto(new Date());
}

// Devuelve el día anterior a una fecha
function diaAnterior(fecha) {
  const copia = new Date(fecha);
  copia.setDate(copia.getDate() - 1);
  return copia;
}

// ---------------------------------------------------------------
// 3. CONTAR LOS DÍAS SEGUIDOS (LA RACHA)
// ---------------------------------------------------------------
// Empezamos por hoy y vamos hacia atrás, día a día,
// mientras el hábito esté marcado.
// Si hoy aún no lo has marcado, no pasa nada: empezamos a contar
// desde ayer, para que la racha no se "rompa" a primera hora.

function calcularRacha(habito) {
  let fecha = new Date();

  if (!habito.dias.includes(fechaATexto(fecha))) {
    fecha = diaAnterior(fecha);
  }

  let racha = 0;
  while (habito.dias.includes(fechaATexto(fecha))) {
    racha++;
    fecha = diaAnterior(fecha);
  }
  return racha;
}

// ---------------------------------------------------------------
// 4. ACCIONES: AÑADIR, MARCAR Y BORRAR
// ---------------------------------------------------------------

function añadirHabito(nombre) {
  habitos.push({ id: Date.now(), nombre: nombre, dias: [] });
  guardarHabitos();
  mostrarHabitos();
}

// Si hoy no estaba marcado, lo marca. Si ya lo estaba, lo desmarca
// (por si lo pulsaste sin querer).
function alternarHoy(id) {
  const habito = habitos.find((h) => h.id === id);
  const fechaHoy = hoy();

  if (habito.dias.includes(fechaHoy)) {
    habito.dias = habito.dias.filter((d) => d !== fechaHoy);
  } else {
    habito.dias.push(fechaHoy);
  }
  guardarHabitos();
  mostrarHabitos();
}

function borrarHabito(id) {
  const habito = habitos.find((h) => h.id === id);
  if (confirm(`¿Seguro que quieres borrar "${habito.nombre}"?`)) {
    habitos = habitos.filter((h) => h.id !== id);
    guardarHabitos();
    mostrarHabitos();
  }
}

// ---------------------------------------------------------------
// 5. DIBUJAR LA LISTA EN PANTALLA
// ---------------------------------------------------------------

const lista = document.getElementById("lista");
const mensajeVacio = document.getElementById("vacio");

function textoRacha(racha) {
  if (racha === 0) return "Empieza hoy 💪";
  if (racha === 1) return "🔥 1 día seguido";
  return `🔥 ${racha} días seguidos`;
}

function mostrarHabitos() {
  lista.innerHTML = ""; // vaciamos la lista y la volvemos a dibujar

  for (const habito of habitos) {
    const hechoHoy = habito.dias.includes(hoy());

    // Creamos la "tarjeta" del hábito
    const tarjeta = document.createElement("li");
    tarjeta.className = "habito";

    // Botón redondo para marcar hoy
    const botonMarcar = document.createElement("button");
    botonMarcar.className = hechoHoy ? "marcar hecho" : "marcar";
    botonMarcar.textContent = "✓";
    botonMarcar.setAttribute("aria-label", hechoHoy ? "Desmarcar hoy" : "Marcar hoy");
    botonMarcar.addEventListener("click", () => alternarHoy(habito.id));

    // Nombre y racha
    const info = document.createElement("div");
    info.className = "info";

    const nombre = document.createElement("p");
    nombre.className = "nombre";
    nombre.textContent = habito.nombre;

    const racha = document.createElement("p");
    racha.className = "racha";
    racha.textContent = textoRacha(calcularRacha(habito));

    info.append(nombre, racha);

    // Botón de borrar
    const botonBorrar = document.createElement("button");
    botonBorrar.className = "borrar";
    botonBorrar.textContent = "🗑️";
    botonBorrar.setAttribute("aria-label", "Borrar hábito");
    botonBorrar.addEventListener("click", () => borrarHabito(habito.id));

    tarjeta.append(botonMarcar, info, botonBorrar);
    lista.append(tarjeta);
  }

  // Si no hay hábitos, enseñamos el mensaje de ayuda
  mensajeVacio.hidden = habitos.length > 0;
}

// ---------------------------------------------------------------
// 6. PONER TODO EN MARCHA
// ---------------------------------------------------------------

// Cuando pulsas "Añadir"
document.getElementById("formulario").addEventListener("submit", (evento) => {
  evento.preventDefault(); // evita que la página se recargue
  const casilla = document.getElementById("nuevo-habito");
  const nombre = casilla.value.trim();
  if (nombre) {
    añadirHabito(nombre);
    casilla.value = "";
  }
});

// Escribimos la fecha de hoy en la cabecera (ej: "lunes, 28 de diciembre")
document.getElementById("fecha-hoy").textContent = new Date().toLocaleDateString("es-ES", {
  weekday: "long",
  day: "numeric",
  month: "long",
});

// Si dejas la app abierta y cambia el día, se actualiza al volver a ella
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) mostrarHabitos();
});

mostrarHabitos();

// Activamos el "ayudante" (sw.js) que permite instalar la app
// y abrirla sin internet. Solo funciona cuando la app está publicada.
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js");
}
