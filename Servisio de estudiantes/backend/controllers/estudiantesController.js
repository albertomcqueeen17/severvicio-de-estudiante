
const Estudiante = require('../models/Estudiante');
const Materia = require('../models/Materia');

// @desc    Obtener todos los estudiantes
// @route   GET /api/estudiantes
// @access  Private
exports.getEstudiantes = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    
    let query = {};
    
    if (search) {
      query = {
        $or: [
          { nombre: { $regex: search, $options: 'i' } },
          { apellido: { $regex: search, $options: 'i' } },
          { identificacion: { $regex: search, $options: 'i' } }
        ]
      };
    }

    const estudiantes = await Estudiante.find(query)
      .populate('materias', 'codigo nombre creditos')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await Estudiante.countDocuments(query);

    res.json({
      success: true,
      count: estudiantes.length,
      total,
      pagination: {
        page: parseInt(page),
        pages: Math.ceil(total / limit)
      },
      data: estudiantes
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Obtener estudiante por ID
// @route   GET /api/estudiantes/:id
// @access  Private
exports.getEstudiante = async (req, res, next) => {
  try {
    const estudiante = await Estudiante.findById(req.params.id)
      .populate('materias');

    if (!estudiante) {
      return res.status(404).json({
        success: false,
        message: 'Estudiante no encontrado'
      });
    }

    res.json({
      success: true,
      data: estudiante
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Obtener estudiante por identificación
// @route   GET /api/estudiantes/identificacion/:identificacion
// @access  Private
exports.getEstudianteByIdentificacion = async (req, res, next) => {
  try {
    const estudiante = await Estudiante.findOne({ 
      identificacion: req.params.identificacion 
    }).populate('materias');

    if (!estudiante) {
      return res.status(404).json({
        success: false,
        message: 'Estudiante no encontrado'
      });
    }

    res.json({
      success: true,
      data: estudiante
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Obtener estudiantes con materias detalladas
// @route   GET /api/estudiantes/con-materias/detalladas
// @access  Private
exports.getEstudiantesConMateriasDetalladas = async (req, res, next) => {
  try {
    const estudiantes = await Estudiante.find()
      .populate({
        path: 'materias',
        select: 'codigo nombre creditos profesor horario aula'
      });

    res.json({
      success: true,
      count: estudiantes.length,
      data: estudiantes
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Crear estudiante
// @route   POST /api/estudiantes
// @access  Private
exports.crearEstudiante = async (req, res, next) => {
  try {
    const estudiante = await Estudiante.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Estudiante creado exitosamente',
      data: estudiante
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Actualizar estudiante
// @route   PUT /api/estudiantes/:id
// @access  Private
exports.actualizarEstudiante = async (req, res, next) => {
  try {
    let estudiante = await Estudiante.findById(req.params.id);

    if (!estudiante) {
      return res.status(404).json({
        success: false,
        message: 'Estudiante no encontrado'
      });
    }

    estudiante = await Estudiante.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    ).populate('materias');

    res.json({
      success: true,
      message: 'Estudiante actualizado exitosamente',
      data: estudiante
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Eliminar estudiante
// @route   DELETE /api/estudiantes/:id
// @access  Private
exports.eliminarEstudiante = async (req, res, next) => {
  try {
    const estudiante = await Estudiante.findById(req.params.id);

    if (!estudiante) {
      return res.status(404).json({
        success: false,
        message: 'Estudiante no encontrado'
      });
    }

    await estudiante.remove();

    res.json({
      success: true,
      message: 'Estudiante eliminado exitosamente',
      data: {}
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Agregar materia a estudiante
// @route   POST /api/estudiantes/:id/materias
// @access  Private
exports.agregarMateria = async (req, res, next) => {
  try {
    const { materiaId } = req.body;
    
    const estudiante = await Estudiante.findById(req.params.id);
    const materia = await Materia.findById(materiaId);

    if (!estudiante || !materia) {
      return res.status(404).json({
        success: false,
        message: 'Estudiante o materia no encontrado'
      });
    }

    // Verificar si ya está inscrito
    if (estudiante.materias.includes(materiaId)) {
      return res.status(400).json({
        success: false,
        message: 'El estudiante ya está inscrito en esta materia'
      });
    }

    estudiante.materias.push(materiaId);
    await estudiante.save();

    await estudiante.populate('materias');

    res.json({
      success: true,
      message: 'Materia agregada exitosamente',
      data: estudiante
    });
  } catch (error) {
    next(error);
  }
};