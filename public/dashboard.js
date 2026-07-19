const CAPACIDAD = 30;
const INTERVALO_ACTUALIZACION = 2000;

let graficoTemperatura = null;

function textoEstado(valor) {
  return valor ? "ENCENDIDO" : "APAGADO";
}

function formatearFecha(fecha) {
  return new Date(fecha).toLocaleString("es-EC");
}

function actualizarTarjetas(registro) {
  const temperatura = Number(registro.temperatura);

  document.getElementById("temperatura").textContent =
    `${temperatura.toFixed(1)} °C`;

  document.getElementById("personas").textContent =
    `${registro.personas} / ${CAPACIDAD}`;

  document.getElementById("luces").textContent =
    textoEstado(registro.lucesEncendidas);

  document.getElementById("ventilador").textContent =
    textoEstado(registro.ventiladorEncendido);

  document.getElementById("modoIluminacion").textContent =
    registro.modoIluminacion;

  document.getElementById("estadoTemperatura").textContent =
    registro.alertaTemperatura
      ? "Temperatura elevada"
      : "Temperatura normal";

  document.getElementById("estadoAforo").textContent =
    registro.alertaAforo
      ? "Capacidad referencial alcanzada"
      : "Ocupación normal";

  actualizarAlerta(registro);
}

function actualizarAlerta(registro) {
  const alerta = document.getElementById("alertaGeneral");

  alerta.className = "alerta";

  if (registro.alertaTemperatura && registro.alertaAforo) {
    alerta.classList.add("critica");
    alerta.textContent =
      "Alerta: temperatura elevada y capacidad referencial alcanzada";
  } else if (registro.alertaTemperatura) {
    alerta.classList.add("advertencia");
    alerta.textContent =
      "Alerta: la temperatura supera el umbral de 27 °C";
  } else if (registro.alertaAforo) {
    alerta.classList.add("advertencia");
    alerta.textContent =
      "Alerta: capacidad referencial del laboratorio alcanzada";
  } else {
    alerta.classList.add("normal");
    alerta.textContent =
      "Sistema operando dentro de los parámetros establecidos";
  }
}

function actualizarTabla(registros) {
  const cuerpo = document.getElementById("tablaTelemetria");

  cuerpo.innerHTML = registros
    .slice(0, 10)
    .map((registro) => `
      <tr>
        <td>${formatearFecha(registro.fechaRecepcion)}</td>
        <td>${Number(registro.temperatura).toFixed(1)} °C</td>
        <td>${registro.personas}</td>
        <td>${textoEstado(registro.lucesEncendidas)}</td>
        <td>${textoEstado(registro.ventiladorEncendido)}</td>
        <td>${registro.modoIluminacion}</td>
      </tr>
    `)
    .join("");
}

function actualizarGrafico(registros) {
  const ordenados = [...registros].reverse();

  const etiquetas = ordenados.map((registro) =>
    new Date(registro.fechaRecepcion).toLocaleTimeString(
      "es-EC",
      {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
      }
    )
  );

  const temperaturas = ordenados.map((registro) =>
    Number(registro.temperatura)
  );

  if (graficoTemperatura) {
    graficoTemperatura.data.labels = etiquetas;
    graficoTemperatura.data.datasets[0].data =
      temperaturas;

    graficoTemperatura.update();
    return;
  }

  const contexto = document
    .getElementById("graficoTemperatura")
    .getContext("2d");

  graficoTemperatura = new Chart(contexto, {
    type: "line",
    data: {
      labels: etiquetas,
      datasets: [
        {
          label: "Temperatura (°C)",
          data: temperaturas,
          borderColor: "#2474a6",
          backgroundColor: "rgba(36, 116, 166, 0.15)",
          fill: true,
          tension: 0.25
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          suggestedMin: 15,
          suggestedMax: 35
        }
      }
    }
  });
}

async function cargarDashboard() {
  const indicador = document.getElementById("conexion");

  try {
    const respuesta = await fetch("/api/telemetria");

    if (!respuesta.ok) {
      throw new Error("Respuesta no válida");
    }

    const registros = await respuesta.json();

    if (registros.length === 0) {
      indicador.textContent = "Sin datos";
      return;
    }

    actualizarTarjetas(registros[0]);
    actualizarTabla(registros);
    actualizarGrafico(registros);

    indicador.textContent = "Conectado";
    indicador.className = "conexion activa";

    document.getElementById(
      "ultimaActualizacion"
    ).textContent =
      `Actualizado: ${new Date().toLocaleTimeString("es-EC")}`;
  } catch (error) {
    console.error(error);

    indicador.textContent = "Sin conexión";
    indicador.className = "conexion error";
  }
}

cargarDashboard();

setInterval(
  cargarDashboard,
  INTERVALO_ACTUALIZACION
);