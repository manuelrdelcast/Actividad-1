/* =========================================
   1. CONSTANTES DEL JUEGO
   ========================================= */
const MAX_CARTAS = 8;
const VALORES_CARTAS = [2, 4, 8, 16, 32];
const VALOR_VICTORIA = 2048;

/* =========================================
   2. VARIABLES DE ESTADO
   ========================================= */
let matrizColumnas = [[], [], [], []];
let valorCartaActual = 0;
let valorSiguienteCarta = 0;
let puntuacionActual = 0;
let estadoDescartes = [false, false]; // false = disponible, true = usado

/* =========================================
   3. REFERENCIAS AL DOM (HTML)
   ========================================= */
const elementoPuntuacion = document.getElementById('pantalla-puntuacion');
const elementoCartaActual = document.getElementById('carta-actual');
const elementoSiguienteCarta = document.getElementById('siguiente-carta');
const elementosDescartes = [document.getElementById('descarte-0'), document.getElementById('descarte-1')];
const elementosColumnas = [0, 1, 2, 3].map(i => document.getElementById(`col-${i}`));
const botonReiniciar = document.getElementById('btn-reiniciar');

/* =========================================
   4. LÓGICA PRINCIPAL DEL JUEGO
   ========================================= */

function iniciarJuego() {
  matrizColumnas = [[], [], [], []];
  puntuacionActual = 0;
  estadoDescartes = [false, false];
  
  // Limpiar zona de descartes
  elementosDescartes.forEach(elemento => {
    elemento.src = 'assets/cartaDescarte0.png';
    elemento.classList.remove('usado');
  });
  
  // Generar las cartas iniciales
  valorSiguienteCarta = obtenerValorAleatorio();
  sacarNuevaCarta(); 
  actualizarInterfaz();
}

function sacarNuevaCarta() {
  valorCartaActual = valorSiguienteCarta;           
  valorSiguienteCarta = obtenerValorAleatorio();      
  
  elementoCartaActual.src = obtenerRutaCarta(valorCartaActual);
  elementoSiguienteCarta.src = obtenerRutaCarta(valorSiguienteCarta);
}

function colocarCarta(indiceColumna) {
  const columnaSeleccionada = matrizColumnas[indiceColumna];
  
  if (columnaSeleccionada.length >= MAX_CARTAS) {
    alert('Esta columna ya está llena.');
    return;
  }

  columnaSeleccionada.push(valorCartaActual);
  puntuacionActual += valorCartaActual;

  // Fusión de cartas iguales (Bucle matemático)
  while (columnaSeleccionada.length >= 2) {
    const cartaArriba = columnaSeleccionada[columnaSeleccionada.length - 1];
    const cartaAbajo = columnaSeleccionada[columnaSeleccionada.length - 2];
    
    if (cartaArriba === cartaAbajo) {
      const valorFusionado = cartaArriba * 2;
      columnaSeleccionada.pop(); // Quita la de arriba
      columnaSeleccionada.pop(); // Quita la de abajo
      columnaSeleccionada.push(valorFusionado); // Coloca la carta fusionada
      puntuacionActual += valorFusionado;

      if (valorFusionado === VALOR_VICTORIA) {
        matrizColumnas[indiceColumna] = []; 
        alert('¡Llegaste a 2048! Columna despejada.');
        break;
      }
    } else {
      break; 
    }
  }

  actualizarInterfaz();
  
  // Comprobar si perdió, si no, dar nueva carta
  if (comprobarFinJuego()) {
    alert('¡Juego Terminado! Tu puntuación final es: ' + puntuacionActual);
    iniciarJuego(); 
  } else {
    sacarNuevaCarta();
  }
}

function usarDescarte(indiceDescarte) {
  if (estadoDescartes[indiceDescarte] === true) return; 
  
  estadoDescartes[indiceDescarte] = true;
  elementosDescartes[indiceDescarte].src = 'assets/cartaDescarte1.png';
  elementosDescartes[indiceDescarte].classList.add('usado');
  
  sacarNuevaCarta(); 
}

/* =========================================
   5. FUNCIONES AUXILIARES
   ========================================= */

function obtenerRutaCarta(valor) {
  const indiceImagen = Math.log2(valor);
  return `assets/carta${indiceImagen}.png`;
}

function obtenerValorAleatorio() {
  const indiceAleatorio = Math.floor(Math.random() * VALORES_CARTAS.length);
  return VALORES_CARTAS[indiceAleatorio];
}

function actualizarInterfaz() {
  elementoPuntuacion.textContent = puntuacionActual;
  
  elementosColumnas.forEach((elementoDOM, indice) => {
    elementoDOM.innerHTML = ''; 
    matrizColumnas[indice].forEach(valorCarta => {
      const nuevaImagen = document.createElement('img');
      nuevaImagen.src = obtenerRutaCarta(valorCarta);
      nuevaImagen.className = 'carta';
      
      nuevaImagen.draggable = false; 
      
      elementoDOM.appendChild(nuevaImagen);
    });
  });
}

function comprobarFinJuego() {
  return matrizColumnas.every(columna => columna.length >= MAX_CARTAS);
}

/* =========================================
   6. EVENTOS (CLICS Y ARRASTRAR)
   ========================================= */

// Interacción por clic
elementosColumnas.forEach((elemento, indice) => elemento.addEventListener('click', () => colocarCarta(indice)));
elementosDescartes.forEach((elemento, indice) => elemento.addEventListener('click', () => usarDescarte(indice)));
botonReiniciar.addEventListener('click', iniciarJuego);

// Interacción de Arrastrar y Soltar (Drag & Drop)
elementoCartaActual.addEventListener('dragstart', (evento) => {
  evento.dataTransfer.setData('text/plain', 'carta-valida');
  setTimeout(() => elementoCartaActual.style.opacity = '0.5', 0);
});

elementoCartaActual.addEventListener('dragend', () => {
  elementoCartaActual.style.opacity = '1';
});

elementosColumnas.forEach((columnaDOM, indice) => {
  
  columnaDOM.addEventListener('dragover', (evento) => {
    evento.preventDefault(); 
    columnaDOM.classList.add('arrastrar-encima'); 
  });

  columnaDOM.addEventListener('dragleave', () => {
    columnaDOM.classList.remove('arrastrar-encima'); 
  });

  columnaDOM.addEventListener('drop', (evento) => {
    evento.preventDefault();
    columnaDOM.classList.remove('arrastrar-encima');
    
    const datosArrastrados = evento.dataTransfer.getData('text/plain');
    if (datosArrastrados === 'carta-valida') {
      colocarCarta(indice);
    }
  });
  
});

// Arrancar el juego al cargar la página
iniciarJuego();