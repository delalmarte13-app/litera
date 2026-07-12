# 🎯 Litera - Google AI Studio Integration

Repositorio configurado para trabajar con **Google AI Studio** y modelos **Gemini**.

## 🚀 Inicio Rápido

### 1. Instalación
```bash
npm install
```

### 2. Configuración
El archivo `.env.local` ya está configurado con tu API Key de Google AI.

### 3. Ejecutar
```bash
npm run dev
```

## 📁 Estructura del Proyecto

```
litera/
├── src/
│   └── index.ts          # Script principal de integración
├── .env.local            # Variables de entorno (NO compartir)
├── .env.example          # Plantilla de variables
├── package.json          # Dependencias del proyecto
├── tsconfig.json         # Configuración de TypeScript
└── .github/
    └── workflows/
        └── google-ai-test.yml  # CI/CD con Google AI
```

## 🔑 Variables de Entorno

- `GOOGLE_AI_API_KEY`: Tu clave de API de Google AI Studio ✅
- `GOOGLE_AI_MODEL`: Modelo a usar (gemini-pro por defecto)

## 📚 Scripts Disponibles

| Script | Descripción |
|--------|-------------|
| `npm run dev` | Ejecuta el script de prueba |
| `npm run build` | Compila TypeScript |
| `npm start` | Ejecuta el proyecto compilado |
| `npm test` | Ejecuta tests |

## 🧪 Probando la Conexión

```bash
npm run dev
```

Deberías ver:
```
🚀 Conectando con Google AI Studio...
📦 Modelo: gemini-pro
✅ Respuesta de AI Studio: [respuesta aquí]
🎉 ¡Conexión exitosa!
```

## 📖 Documentación

- [Google AI Studio Docs](https://aistudio.google.com/)
- [Generative AI SDK for TypeScript](https://github.com/google/generative-ai-js)

## ⚙️ GitHub Actions

Tu repositorio está configurado con un workflow automático en `.github/workflows/google-ai-test.yml` que:
- ✅ Instala dependencias
- ✅ Compila el proyecto
- ✅ Prueba la conexión con Google AI

Para habilitar en GitHub Actions, ve a:
1. **Settings** → **Secrets and variables** → **Actions**
2. Añade un secreto: `GOOGLE_AI_API_KEY` = tu clave

## 🛠️ Próximos Pasos

- [ ] Crear funciones personalizadas con Gemini
- [ ] Implementar chat interactivo
- [ ] Añadir procesamiento de imágenes
- [ ] Crear API REST con Express.js

## 📝 Notas

- ⚠️ **IMPORTANTE:** Nunca hagas commit del `.env.local`. Usa `.env.example` como referencia.
- Recuerda mantener tu API Key privada
- El archivo está en `.gitignore` para protección

---

**¡Tu repositorio Litera está listo para trabajar con Google AI Studio! 🎉**
