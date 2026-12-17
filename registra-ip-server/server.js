const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 4000;

// 1. Middlewares básicos
app.use(cors());
app.use(express.json()); // Para parsear JSON en futuros endpoints

// 2. Definir rutas de carpetas
const uploadsDir = path.join(__dirname, 'uploads');
const dataDir = path.join(__dirname, 'data', 'obras');

// 3. Crear carpetas si no existen (por seguridad)
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

// 4. Configuración de Multer (para el archivo)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    // Generamos un nombre único: timestamp + nombre original
    const nombreUnico = Date.now() + '-' + file.originalname.replace(/\s+/g, '_');
    cb(null, nombreUnico);
  }
});

const upload = multer({ storage: storage });

// 5. ENDPOINT: POST /obras
app.post('/obras', upload.single('archivo'), (req, res) => {
  try {
    // A) Validar que venga el archivo
    if (!req.file) {
      return res.status(400).json({ error: 'No se subió ningún archivo.' });
    }

    // B) Extraer los metadatos del body (vienen como texto porque es multipart/form-data)
    const { folio, titulo, categoria, descripcion, autor } = req.body;

    // C) Validar que vengan los metadatos obligatorios
    if (!folio || !titulo || !categoria || !autor) {
      // Si faltan datos, borramos el archivo que ya se subió para no dejar basura
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ error: 'Faltan metadatos obligatorios (folio, titulo, categoria, autor).' });
    }

    // D) Crear el objeto JSON con los metadatos
    const metadata = {
      folio,
      titulo,
      categoria,
      descripcion: descripcion || '',
      autor,
      archivo: req.file.filename,       // Nombre del archivo en uploads/
      rutaArchivo: `/uploads/${req.file.filename}`, // Para acceder desde el frontend
      fechaRegistro: new Date().toISOString()
    };

    // E) Guardar el JSON en data/obras/{folio}.json
    const jsonPath = path.join(dataDir, `${folio}.json`);
    
    // Validar que el folio no exista ya (para no sobreescribir)
    if (fs.existsSync(jsonPath)) {
      fs.unlinkSync(req.file.path); // Borramos el archivo subido
      return res.status(409).json({ error: `Ya existe una obra con el folio ${folio}.` });
    }

    fs.writeFileSync(jsonPath, JSON.stringify(metadata, null, 2), 'utf-8');

    // F) Responder al cliente con éxito
    res.status(201).json({
      mensaje: 'Obra registrada exitosamente',
      obra: metadata
    });

  } catch (error) {
    console.error('Error al registrar obra:', error);
    res.status(500).json({ error: 'Error interno del servidor.' });
  }
});

// 6. Ruta para ver los archivos subidos (públicos)
app.use('/uploads', express.static(uploadsDir));

// 7. Ruta de prueba
// ==========================================
// ENDPOINT: GET /obras (Listar todas las obras)
// ==========================================
app.get('/obras', (req, res) => {
  try {
    // 1. Verificamos que la carpeta exista
    if (!fs.existsSync(dataDir)) {
      return res.json({ total: 0, obras: [] });
    }

    // 2. Leemos todos los archivos de la carpeta
    const archivos = fs.readdirSync(dataDir);

    // 3. Filtramos solo los que son .json y los procesamos
    const obras = archivos
      .filter(archivo => archivo.endsWith('.json'))
      .map(archivo => {
        // A) Construimos la ruta completa del archivo
        const rutaCompleta = path.join(dataDir, archivo);
        
        // B) Leemos el contenido como texto
        const contenido = fs.readFileSync(rutaCompleta, 'utf-8');
        
        // C) Convertimos el texto a objeto JSON
        return JSON.parse(contenido);
      });

    // 4. Devolvemos la lista de obras
    res.json({
      total: obras.length,
      obras: obras
    });

  } catch (error) {
    console.error('Error al listar obras:', error);
    res.status(500).json({ error: 'Error interno del servidor al listar las obras.' });
  }
});

app.get('/obras/:folio/similares', (req, res) => {
  try {
    const { folio } = req.params;

    // 1. Verificar que la carpeta exista
    if (!fs.existsSync(dataDir)) {
      return res.status(404).json({ error: 'No hay obras registradas.' });
    }

    // 2. Leer todas las obras desde data/obras/*.json
    const archivos = fs.readdirSync(dataDir).filter(f => f.endsWith('.json'));
    const obras = archivos.map(archivo => {
      const contenido = fs.readFileSync(path.join(dataDir, archivo), 'utf-8');
      return JSON.parse(contenido);
    });

    // 3. Buscar la obra original por folio
    const original = obras.find(o => o.folio === folio);
    if (!original) {
      return res.status(404).json({ error: `No se encontró la obra con folio ${folio}.` });
    }

    // 4. Texto base de la original: título + descripción
    const textoOriginal = `${original.titulo || ''} ${original.descripcion || ''}`;

    // 5. Comparar contra todas las demás (excluyendo la original)
    const comparaciones = obras
      .filter(o => o.folio !== folio)
      .map(o => {
        const textoOtro = `${o.titulo || ''} ${o.descripcion || ''}`;
        const porcentaje = compararTextos(textoOriginal, textoOtro);
        return {
          folio: o.folio,
          titulo: o.titulo,
          categoria: o.categoria,
          autor: o.autor,
          descripcion: o.descripcion,
          rutaArchivo: o.rutaArchivo,
          porcentajeSimilitud: porcentaje
        };
      });

    // 6. Ordenar de mayor a menor y tomar las 3 primeras
    comparaciones.sort((x, y) => y.porcentajeSimilitud - x.porcentajeSimilitud);
    const top3 = comparaciones.slice(0, 3);

    // 7. Responder
    res.json({
      obraOriginal: {
        folio: original.folio,
        titulo: original.titulo,
        categoria: original.categoria,
        autor: original.autor,
        descripcion: original.descripcion,
        rutaArchivo: original.rutaArchivo
      },
      similares: top3
    });

  } catch (error) {
    console.error('Error al calcular similitudes:', error);
    res.status(500).json({ error: 'Error interno al calcular similitudes.' });
  }
});

// 8. Encender servidor
app.listen(PORT, () => {
  console.log(`Servidor Express corriendo en http://localhost:${PORT}`);
});

function compararTextos(a, b) {
  // 1. Normalizar: minúsculas, quitar acentos, quitar signos
  const normalizar = (texto) =>
    (texto || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // quita acentos
      .replace(/[^a-z0-9\s]/g, ' ')    // quita signos
      .split(/\s+/)
      .filter(p => p.length > 2);      // ignora palabras muy cortas

  const palabrasA = new Set(normalizar(a));
  const palabrasB = new Set(normalizar(b));

  // 2. Si alguna está vacía, similitud 0
  if (palabrasA.size === 0 || palabrasB.size === 0) return 0;

  // 3. Intersección: palabras únicas en común
  let comunes = 0;
  for (const palabra of palabrasA) {
    if (palabrasB.has(palabra)) comunes++;
  }

  // 4. Total de palabras únicas (unión)
  const union = palabrasA.size + palabrasB.size - comunes;

  // 5. Porcentaje = comunes / union * 100 (redondeado)
  return Math.round((comunes / union) * 100);
}