
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const https = require('https');
const fs = require('fs');
const path = require('path');

// Importar rutas
const estudianteRoutes = require('./routes/estudiantes');
const materiaRoutes = require('./routes/materias');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');

// Importar middleware
const errorHandler = require('./middleware/errorHandler');
const { protect } = require('./middleware/auth');

// Importar base de datos
const connectDB = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;
const HTTPS_PORT = process.env.HTTPS_PORT || 3443;

// Conectar a la base de datos
connectDB();

// Middleware de seguridad
app.use(helmet());
app.use(compression());

// Middleware de logging
app.use(morgan('combined'));

// Middleware de CORS
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true
}));

// Middleware para parsing JSON
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate Limiting
const { RateLimiterMemory } = require('rate-limiter-flexible');
const rateLimiter = new RateLimiterMemory({
  keyGenerator: (req) => req.ip,
  points: 100, // 100 requests
  duration: 60, // per 60 seconds
});

app.use((req, res, next) => {
  rateLimiter.consume(req.ip)
    .then(() => next())
    .catch(() => {
      res.status(429).json({
        success: false,
        message: 'Demasiadas solicitudes, por favor intenta más tarde'
      });
    });
});

// Documentación API
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API de Gestión de Estudiantes',
      version: '1.0.0',
      description: 'Backend completo para gestión de estudiantes y materias',
    },
    servers: [
      {
        url: `http://localhost:${PORT}`,
        description: 'Servidor de desarrollo'
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        }
      }
    },
    security: [{
      bearerAuth: []
    }]
  },
  apis: ['./routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Rutas públicas
app.use('/api/auth', authRoutes);

// Rutas protegidas
app.use('/api/estudiantes', protect, estudianteRoutes);
app.use('/api/materias', protect, materiaRoutes);
app.use('/api/users', protect, userRoutes);

// Ruta de salud
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Backend funcionando correctamente',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
    database: 'Conectado'
  });
});

// Ruta principal
app.get('/', (req, res) => {
  res.json({
    message: '🎓 Backend de Gestión de Estudiantes',
    version: '1.0.0',
    documentation: '/api-docs',
    endpoints: {
      auth: '/api/auth',
      estudiantes: '/api/estudiantes',
      materias: '/api/materias',
      health: '/api/health'
    }
  });
});

// Manejo de errores
app.use(errorHandler);

// Manejo de rutas no encontradas
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Ruta no encontrada'
  });
});

// Iniciar servidor HTTP
app.listen(PORT, () => {
  console.log('\n' + '='.repeat(70));
  console.log('🚀 Backend de Estudiantes - INICIADO');
  console.log('='.repeat(70));
  console.log(`📡 Servidor HTTP: http://localhost:${PORT}`);
  console.log(`📚 Documentación: http://localhost:${PORT}/api-docs`);
  console.log(`🌍 Ambiente: ${process.env.NODE_ENV}`);
  console.log(`⏰ Iniciado: ${new Date().toLocaleString()}`);
  console.log('='.repeat(70));
});

// Opcional: Servidor HTTPS para desarrollo
if (process.env.NODE_ENV === 'development' && 
    fs.existsSync(process.env.SSL_KEY_PATH) && 
    fs.existsSync(process.env.SSL_CERT_PATH)) {
  
  const httpsOptions = {
    key: fs.readFileSync(process.env.SSL_KEY_PATH),
    cert: fs.readFileSync(process.env.SSL_CERT_PATH),
  };

  https.createServer(httpsOptions, app).listen(HTTPS_PORT, () => {
    console.log(`🔒 Servidor HTTPS: https://localhost:${HTTPS_PORT}`);
    console.log('='.repeat(70));
  });
}