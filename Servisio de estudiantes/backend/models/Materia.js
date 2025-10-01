
const mongoose = require('mongoose');

const materiaSchema = new mongoose.Schema({
  codigo: {
    type: String,
    required: [true, 'El código es requerido'],
    unique: true,
    uppercase: true,
    trim: true,
    match: [/^[A-Z]{3}\d{3}$/, 'Formato de código inválido (ej: MAT101)']
  },
  nombre: {
    type: String,
    required: [true, 'El nombre es requerido'],
    trim: true
  },
  descripcion: {
    type: String,
    trim: true
  },
  creditos: {
    type: Number,
    required: [true, 'Los créditos son requeridos'],
    min: [1, 'Mínimo 1 crédito'],
    max: [6, 'Máximo 6 créditos']
  },
  profesor: {
    type: String,
    required: [true, 'El profesor es requerido'],
    trim: true
  },
  horario: {
    type: String,
    trim: true
  },
  aula: {
    type: String,
    trim: true
  },
  activa: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

materiaSchema.index({ codigo: 1 });
materiaSchema.index({ nombre: 1 });

module.exports = mongoose.model('Materia', materiaSchema);