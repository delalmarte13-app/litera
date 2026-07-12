# 🎯 Litera - Google AI Studio Integration

Repositorio configurado para trabajar con **Google AI Studio** y modelos **Gemini**.

## 🚀 Instalación y Configuración

### 1️⃣ Instalar dependencias
```bash
npm install
```

### 2️⃣ Variables de entorno
El archivo `.env.local` ya está configurado con tu API Key.

### 3️⃣ Ejecutar

**Prueba de conexión:**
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
│   ├── index.ts                # Prueba inicial
│   ├── cli.ts                  # Chat interactivo
│   ├── utils/
│   │   └── aiClient.ts         # Cliente de Google AI
│   └── services/
│       └── chatService.ts      # Servicios de IA
├── .env.local                  # API Key (protegida)
├── .env.example                # Plantilla
├── package.json                # Dependencias
└── tsconfig.json               # Config TypeScript
```

## 📚 Comandos Disponibles

| Comando | Descripción |
|---------|----------|
| `npm run dev` | Prueba conexión con IA |
| `npm run chat` | Inicia chat interactivo |
| `npm run build` | Compila TypeScript |
| `npm start` | Ejecuta proyecto compilado |

## 🎮 Usar Chat Interactivo

```bash
npm run chat
```

**Ejemplo:**
```
🤖 Litera - Chat con Google AI Studio
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Escribe 'salir' para terminar

Tú: ¿Cuál es la capital de Francia?

⏳ Pensando...

🤖 IA: La capital de Francia es París, una ciudad ...

Tú: salir

👋 ¡Hasta luego!
```

## 🧠 Funcionalidades

- ✅ Chat en tiempo real con Gemini
- ✅ Resumen automático de textos
- ✅ Traducción a múltiples idiomas
- ✅ Modelo Gemini 1.5 Flash (rápido y eficiente)

## 📖 Documentación Oficial

- [Google AI Studio](https://aistudio.google.com/)
- [Google Generative AI SDK](https://github.com/google/generative-ai-js)
- [Documentación de Gemini](https://ai.google.dev/docs)

## ⚙️ GitHub Actions

El workflow está configurado en `.github/workflows/google-ai-test.yml`

Para habilitar pruebas automáticas:
1. Ve a **Settings** → **Secrets and variables** → **Actions**
2. Añade nuevo secreto: `GOOGLE_AI_API_KEY`

## ⚠️ Importante

- ❌ **NUNCA** hagas commit del `.env.local`
- 🔐 Mantén tu API Key privada
- 📋 Usa `.env.example` como referencia

## 🔧 Actualizado

✅ Usando SDK oficial de Google  
✅ Modelo Gemini 1.5 Flash  
✅ Todo en español  

---

**¡Litera lista para usar! 🎉**