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

**Prueba inicial:**
```bash
npm run dev
```

**Chat interactivo:**
```bash
npm run chat
```

## 📁 Estructura del Proyecto

```
litera/
├── src/
│   ├── index.ts              # Script principal de prueba
│   ├── cli.ts                # Chat interactivo
│   ├── utils/
│   │   └── aiClient.ts       # Cliente de Google AI
│   └── services/
│       └── chatService.ts    # Servicios de IA
├── .env.local                # Variables de entorno
├── .env.example              # Plantilla de variables
├── package.json              # Dependencias
├── tsconfig.json             # Configuración TypeScript
└── .github/workflows/        # CI/CD
```

## 🎮 Comandos Disponibles

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Prueba conexión con Google AI |
| `npm run chat` | Inicia chat interactivo |
| `npm run build` | Compila TypeScript |
| `npm start` | Ejecuta proyecto compilado |

## 💬 Funcionalidades

- ✅ Chat en tiempo real con Gemini
- ✅ Resumen automático de textos
- ✅ Traducción de idiomas
- ✅ Utilidades de IA extensibles

## 🧪 Chat Interactivo

```bash
npm run chat
```

Ejemplo:
```
🤖 Litera - Chat con Google AI
Escribe 'exit' para salir

Tú: ¿Cuál es la capital de Francia?
🤖 AI: La capital de Francia es París...
```

## 📚 Documentación

- [Google AI Studio](https://aistudio.google.com/)
- [Generative AI SDK](https://github.com/google/generative-ai-js)

## ⚙️ GitHub Actions

Workflow automático en `.github/workflows/google-ai-test.yml`

Para habilitar, añade secreto en **Settings → Secrets → Actions**:
- Secreto: `GOOGLE_AI_API_KEY` = tu clave

## ⚠️ Importante

- Nunca hagas commit de `.env.local`
- Mantén tu API Key privada
- Usa `.env.example` como referencia

---

**¡Litera lista para usar! 🎉**