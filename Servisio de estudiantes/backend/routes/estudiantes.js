
const express = require('express');
const {
  getEstudiantes,
  getEstudiante,
  getEstudianteByIdentificacion,
  getEstudiantesConMateriasDetalladas,
  crearEstudiante,
  actualizarEstudiante,
  eliminarEstudiante,
  agregarMateria
} = require('../controllers/estudiantesController');
const { authorize } = require('../middleware/auth');

const router = express.Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     Estudiante:
 *       type: object
 *       required:
 *         - identificacion
 *         - nombre
 *         - apellido
 *         - email
 *       properties:
 *         _id:
 *           type: string
 *           description: ID auto-generado del estudiante
 *         identificacion:
 *           type: string
 *           description: Identificación única del estudiante
 *         nombre:
 *           type: string
 *           description: Nombre del estudiante
 *         apellido:
 *           type: string
 *           description: Apellido del estudiante
 *         email:
 *           type: string
 *           format: email
 *           description: Email del estudiante
 *         edad:
 *           type: number
 *           description: Edad del estudiante
 *         telefono:
 *           type: string
 *           description: Teléfono del estudiante
 *         direccion:
 *           type: string
 *           description: Dirección del estudiante
 *         materias:
 *           type: array
 *           items:
 *             type: string
 *           description: Array de IDs de materias
 *         activo:
 *           type: boolean
 *           default: true
 */

/**
 * @swagger
 * /api/estudiantes:
 *   get:
 *     summary: Obtener todos los estudiantes
 *     tags: [Estudiantes]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Número de página
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Límite de resultados por página
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Término de búsqueda
 *     responses:
 *       200:
 *         description: Lista de estudiantes
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 count:
 *                   type: integer
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Estudiante'
 */
router.get('/', getEstudiantes);

/**
 * @swagger
 * /api/estudiantes/con-materias/detalladas:
 *   get:
 *     summary: Obtener estudiantes con materias detalladas
 *     tags: [Estudiantes]
 *     responses:
 *       200:
 *         description: Lista de estudiantes con información detallada de materias
 */
router.get('/con-materias/detalladas', getEstudiantesConMateriasDetalladas);

/**
 * @swagger
 * /api/estudiantes/identificacion/{identificacion}:
 *   get:
 *     summary: Obtener estudiante por identificación
 *     tags: [Estudiantes]
 *     parameters:
 *       - in: path
 *         name: identificacion
 *         required: true
 *         schema:
 *           type: string
 *         description: Identificación del estudiante
 *     responses:
 *       200:
 *         description: Estudiante encontrado
 *       404:
 *         description: Estudiante no encontrado
 */
router.get('/identificacion/:identificacion', getEstudianteByIdentificacion);

/**
 * @swagger
 * /api/estudiantes/{id}:
 *   get:
 *     summary: Obtener estudiante por ID
 *     tags: [Estudiantes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del estudiante
 *     responses:
 *       200:
 *         description: Estudiante encontrado
 *       404:
 *         description: Estudiante no encontrado
 */
router.get('/:id', getEstudiante);

/**
 * @swagger
 * /api/estudiantes:
 *   post:
 *     summary: Crear nuevo estudiante
 *     tags: [Estudiantes]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Estudiante'
 *     responses:
 *       201:
 *         description: Estudiante creado exitosamente
 *       400:
 *         description: Datos inválidos
 */
router.post('/', authorize('admin', 'profesor'), crearEstudiante);

/**
 * @swagger
 * /api/estudiantes/{id}:
 *   put:
 *     summary: Actualizar estudiante
 *     tags: [Estudiantes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del estudiante
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Estudiante'
 *     responses:
 *       200:
 *         description: Estudiante actualizado exitosamente
 *       404:
 *         description: Estudiante no encontrado
 */
router.put('/:id', authorize('admin', 'profesor'), actualizarEstudiante);

/**
 * @swagger
 * /api/estudiantes/{id}:
 *   delete:
 *     summary: Eliminar estudiante
 *     tags: [Estudiantes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del estudiante
 *     responses:
 *       200:
 *         description: Estudiante eliminado exitosamente
 *       404:
 *         description: Estudiante no encontrado
 */
router.delete('/:id', authorize('admin'), eliminarEstudiante);

/**
 * @swagger
 * /api/estudiantes/{id}/materias:
 *   post:
 *     summary: Agregar materia a estudiante
 *     tags: [Estudiantes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del estudiante
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               materiaId:
 *                 type: string
 *                 description: ID de la materia
 *     responses:
 *       200:
 *         description: Materia agregada exitosamente
 *       404:
 *         description: Estudiante o materia no encontrado
 */
router.post('/:id/materias', authorize('admin', 'profesor'), agregarMateria);

module.exports = router;