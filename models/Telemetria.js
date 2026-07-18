const { DataTypes } = require("sequelize");
const sequelize = require("../database");

const Telemetria = sequelize.define(
  "Telemetria",
  {
    id: {
      type: DataTypes.BIGINT,
      autoIncrement: true,
      primaryKey: true
    },

    temperatura: {
      type: DataTypes.FLOAT,
      allowNull: false
    },

    personas: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 0
      }
    },

    lucesEncendidas: {
      type: DataTypes.BOOLEAN,
      allowNull: false
    },

    ventiladorEncendido: {
      type: DataTypes.BOOLEAN,
      allowNull: false
    },

    modoIluminacion: {
      type: DataTypes.STRING(30),
      allowNull: false
    },

    alertaTemperatura: {
      type: DataTypes.BOOLEAN,
      allowNull: false
    },

    alertaAforo: {
      type: DataTypes.BOOLEAN,
      allowNull: false
    },

    fechaRecepcion: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  },
  {
    tableName: "telemetria",
    timestamps: false
  }
);

module.exports = Telemetria;