const path = require("path");
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const sequelize = require("./database");
const Telemetria = require("./models/Telemetria");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(cors());

app.use(
  express.static(path.join(__dirname, "public"))
);
// Verificar el estado de la API y la base de datos.
app.get("/api/health", async (req, res) => {
  try {
    await sequelize.authenticate();

    res.status(200).json({
      estado: "ok",
      mensaje: "API y base de datos funcionando"
    });
  } catch (error) {
    res.status(503).json({
      estado: "error",
      mensaje: "No existe conexión con la base de datos"
    });
  }
});

// Recibir y almacenar telemetría.
app.post("/api/telemetria", async (req, res) => {
  try {
    const {
      temperatura,
      personas,
      lucesEncendidas,
      ventiladorEncendido,
      modoIluminacion
    } = req.body;

    if (
      typeof temperatura !== "number" ||
      typeof personas !== "number" ||
      !Number.isInteger(personas) ||
      personas < 0
    ) {
      return res.status(400).json({
        estado: "error",
        mensaje:
          "Temperatura debe ser numérica y personas debe ser un entero no negativo"
      });
    }

    const nuevaTelemetria = await Telemetria.create({
      temperatura,
      personas,
      lucesEncendidas: Boolean(lucesEncendidas),
      ventiladorEncendido: Boolean(ventiladorEncendido),
      modoIluminacion:
        modoIluminacion || "AUTOMATICO",

      alertaTemperatura: temperatura > 27,
      alertaAforo: personas >= 30
    });

    console.log(
      `Telemetría almacenada: registro ${nuevaTelemetria.id}`
    );

    res.status(201).json({
      estado: "almacenado",
      telemetria: nuevaTelemetria
    });
  } catch (error) {
    console.error(
      "Error al almacenar telemetría:",
      error.message
    );

    res.status(500).json({
      estado: "error",
      mensaje: "No se pudo almacenar la telemetría"
    });
  }
});

// Consultar el registro más reciente.
app.get("/api/telemetria/ultima", async (req, res) => {
  try {
    const ultima = await Telemetria.findOne({
      order: [["id", "DESC"]]
    });

    if (!ultima) {
      return res.status(404).json({
        estado: "sin_datos",
        mensaje: "Todavía no existen registros"
      });
    }

    res.status(200).json(ultima);
  } catch (error) {
    res.status(500).json({
      estado: "error",
      mensaje: "No se pudo consultar la telemetría"
    });
  }
});

// Consultar los 100 registros más recientes.
app.get("/api/telemetria", async (req, res) => {
  try {
    const registros = await Telemetria.findAll({
      order: [["id", "DESC"]],
      limit: 100
    });

    res.status(200).json(registros);
  } catch (error) {
    res.status(500).json({
      estado: "error",
      mensaje: "No se pudo consultar el historial"
    });
  }
});

async function iniciarServidor() {
  try {
    console.log("Conectando con PostgreSQL...");

    await sequelize.authenticate();
    console.log("Conexión con PostgreSQL establecida");

    await sequelize.sync();
    console.log("Tabla de telemetría preparada");

    app.listen(PORT, "0.0.0.0", () => {
      console.log(
        `API ejecutándose en http://localhost:${PORT}`
      );
    });
  } catch (error) {
    console.error(
      "No se pudo iniciar el servidor:",
      error.message
    );

    process.exit(1);
  }
}

iniciarServidor();