
require('dotenv').config();
const mongoose = require('mongoose');
const Estudiante = require('../models/Estudiante');
const Materia = require('../models/Materia');
const User = require('../models/User');

const connectDB = require('../config/database');

// Datos de ejemplo
const materiasEjemplo = 
  {
    codigo: 'MAT101',
    nombre: 'Matemáticas Básicas',
    descripcion: 'Fundamentos de álgebra y cálculo',
    creditos: 4,
    profesor: 'Dr. Carlos Pérez',
    horario: 'Lunes y Miércoles 8:00-10:00',
    aula: 'A-101'
  }