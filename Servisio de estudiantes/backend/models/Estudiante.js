
const mongoose = require('mongoose');

const estudianteSchema = new mongoose.Schema({
  identificacion: {
    type: String,
    required: [true, 'La identificación es requerida'],
    unique: true,
    trim: true
  },
  nombre: {
    type: String,
    required: [true, 'El nombre es requerido'],
    trim: true
  },
  apellido: {
    type: String,
    required: [true, 'El apellido es requerido'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'El email es requerido'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Email inválido']
  },
  edad: {
    type: Number,
    min: [15, 'La edad mínima es 15 años'],
    max: [100, 'La edad máxima es 100 años']
  },
  telefono: {
    type: String,
    trim: true
  },
  direccion: {
    type: String,
    trim: true
  },
  activo: {
    type: Boolean,
    default: true
  },
  materias: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Materia'
  }]
}, {
  timestamps: true
});

// Índices para mejor performance
estudianteSchema.index({ identificacion: 1 });
estudianteSchema.index({ email: 1 });
estudianteSchema.index({ nombre: 1, apellido: 1 });

// Método para obtener nombre completo
estudianteSchema.methods.getNombreCompleto = function() {
  return `${this.nombre} ${this.apellido}`;
};

// Middleware para limpiar referencias antes de eliminar
estudianteSchema.pre('remove', async function(next) {
  // Aquí puedes limpiar referencias en otros modelos si es necesario
  next();
});

module.exports = mongoose.model('Estudiante', estudianteSchema);