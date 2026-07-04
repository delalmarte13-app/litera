import { GoogleGenAI, Type } from "@google/genai";
import { IllustrationStyle, KDPPlan, ArtDossier } from "../types";

// Always prioritize process.env.GEMINI_API_KEY, fallback to process.env.API_KEY or localStorage
const getApiKey = () => {
  return process.env.GEMINI_API_KEY || process.env.API_KEY || (typeof window !== 'undefined' ? localStorage.getItem('litera_api_key') : '') || "";
};

export const hasApiKey = (): boolean => {
  const key = getApiKey();
  return typeof key === 'string' && key.trim().length > 10;
};

const getAI = () => {
  return new GoogleGenAI({ 
    apiKey: getApiKey(),
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
};

const ART_STYLE_PROMPT = "Estilo profesional de ilustración editorial, técnicas mixtas de acuarela, tinta y rotulador de alta gama, iluminación cinematográfica, paleta cromática unificada, trazos artísticos definidos, alto contraste, composición equilibrada y coherente.";

/**
 * Conducts a deep artistic and market study of the manuscript to formulate
 * a cohesive visual layout and prompts.
 */
export const conductArtisticStudy = async (content: string, genreHint: string = "Novela"): Promise<ArtDossier> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3.5-flash',
    contents: `Actúa como un Director Artístico y Diseñador de Portadas profesional. Analiza el siguiente fragmento de obra literaria (género aproximado: ${genreHint}) y realiza un estudio profundo de estilo artístico para ilustrar el libro.
    
    1. Propón el estilo artístico ideal que conectará mejor con la audiencia y temática de este libro en el mercado actual.
    2. Explica la justificación de este estilo (rationale).
    3. Define una paleta de colores de 4 tonos con nombres poéticos y sus códigos hexadecimales.
    4. Proporciona directrices visuales estrictas de composición e iluminación para mantener la coherencia.
    5. Genera una lista de 4 escenas clave del fragmento con títulos y un prompt visual extremadamente detallado de cada una. Cada prompt de escena DEBE incrustar modificadores artísticos del estilo recomendado para asegurar que la IA genere imágenes 100% coherentes.

    Manuscrito:
    ${content.substring(0, 3500)}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          recommendedStyle: { type: Type.STRING, description: "Nombre del estilo visual e ilustración propuesto" },
          styleRationale: { type: Type.STRING, description: "Justificación artística y de mercado para elegir este estilo" },
          colorPalette: {
            type: Type.ARRAY,
            description: "Paleta de colores recomendada",
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING, description: "Nombre lírico/evocador del color" },
                hex: { type: Type.STRING, description: "Código de color hexadecimal, ej. #1a2b3c" }
              },
              required: ["name", "hex"]
            }
          },
          visualDirectives: { type: Type.STRING, description: "Directrices estrictas para mantener coherencia cromática y de personajes en la historia" },
          cohesivePrompts: {
            type: Type.ARRAY,
            description: "Secuencia de prompts perfectamente estructurados para las escenas clave de la obra",
            items: {
              type: Type.OBJECT,
              properties: {
                sceneName: { type: Type.STRING, description: "Título de la escena clave" },
                promptText: { type: Type.STRING, description: "Prompt visual detallado completo, incluyendo estilo unificado" }
              },
              required: ["sceneName", "promptText"]
            }
          }
        },
        required: ["recommendedStyle", "styleRationale", "colorPalette", "visualDirectives", "cohesivePrompts"]
      }
    }
  });

  try {
    const rawText = response.text || "{}";
    return JSON.parse(rawText);
  } catch (err) {
    console.error("Error parsing Art Dossier JSON, returning fallback", err);
    throw new Error("No se pudo estructurar el informe artístico en JSON.");
  }
};

/**
 * Generates an actual image illustration based on a style prompt and a specific scene.
 * Uses gemini-3.1-flash-lite-image as instructed.
 */
export const generateBookIllustration = async (stylePrompt: string, scene: string, aspectRatio: string = "1:1"): Promise<string> => {
  const ai = getAI();
  const prompt = `Ilustración editorial profesional de libro. Escena: ${scene}. Estilo y directivas: ${stylePrompt || ART_STYLE_PROMPT}. Evitar texto, letras, marcas de agua, firmas u orillas cortadas.`;
  
  const result = await ai.models.generateContent({
    model: 'gemini-3.1-flash-lite-image',
    contents: { parts: [{ text: prompt }] },
    config: {
      imageConfig: {
        aspectRatio: aspectRatio as any,
      }
    }
  });
  
  const part = result.candidates?.[0]?.content?.parts.find(p => p.inlineData);
  if (part?.inlineData) return part.inlineData.data;
  throw new Error("La generación de imagen no devolvió datos binarios");
};

/**
 * Translates text professionally, respecting tone, spoken context, and register.
 */
export const translateProfessional = async (text: string, targetLanguage: string, registerType: string): Promise<string> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash",
    contents: `Actúa como un Traductor Literario Profesional de élite. Traduce el siguiente texto al idioma: "${targetLanguage}".
    
    Establece de forma estricta el registro y tono en: "${registerType}".
    - Si es "Literario Poético": Respeta la sonoridad, metáforas delicadas, y elegancia narrativa.
    - Si es "Académico / Formal": Emplea vocabulario culto, sintaxis precisa y un registro de respeto institucional.
    - Si es "Coloquial / Urbano": Adapta modismos, expresiones cotidianas y jerga natural correspondiente al idioma destino, asegurando que suene como un hablante nativo espontáneo.
    - Si es "Infantil / Fantasía": Hazlo accesible, mágico, cálido y sencillo de leer en voz alta.

    Texto original a traducir:
    ${text}`,
    config: {
      systemInstruction: "Eres el traductor editorial jefe de LITERA. Traduces textos literarios con total fluidez, preservando el subtexto y los contextos de habla locales de forma perfecta."
    }
  });

  return response.text || "Error en traducción.";
};

/**
 * Conducts Amazon KDP market research and generates a full business plan to maximize book sales.
 */
export const conductKDPMarketAnalysis = async (title: string, content: string): Promise<KDPPlan> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3.5-flash',
    contents: `Actúa como un Consultor Editorial de Amazon KDP y Especialista en Marketing de Autores Independientes.
    Analiza el título de la obra: "${title || "Sin título"}" y el siguiente fragmento del manuscrito para diseñar una estrategia comercial integral de ventas.
    
    El informe debe estructurarse en JSON y contener:
    1. seoTitle: Un título comercial optimizado para el buscador de Amazon (con gancho emocional).
    2. seoSubtitle: Un subtítulo de alta conversión que incorpore el beneficio o el gancho principal de la obra.
    3. keywords: Lista de exactamente 7 Palabras Clave de Oro (Gold Keywords) altamente buscadas y de baja competencia en Amazon (ej: 'novela fantastica juvenil suspense').
    4. recommendedCategories: 3 categorías reales de Amazon KDP donde el libro tiene alta probabilidad de ser Bestseller.
    5. pricingStrategy: Una sugerencia detallada de precios para formato digital (Kindle) y formato físico (tapa blanda/dura), incluyendo regalías del 70% vs 35%.
    6. salesDescription: Una sinopsis comercial redactada utilizando técnicas de copywriting (AIDA: Atención, Interés, Deseo, Acción) lista para copiar y pegar en la ficha de Amazon.
    7. competitiveEdge: Análisis breve de qué diferencia a este libro de sus competidores principales y por qué los lectores lo elegirán.
    8. launchRoadmap: Una lista secuencial de 5 acciones clave para el lanzamiento (fase de preventa, día de lanzamiento, reviews tempranas, Amazon Ads y post-lanzamiento).

    Manuscrito:
    ${content.substring(0, 3500)}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          seoTitle: { type: Type.STRING },
          seoSubtitle: { type: Type.STRING },
          keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
          recommendedCategories: { type: Type.ARRAY, items: { type: Type.STRING } },
          pricingStrategy: { type: Type.STRING },
          salesDescription: { type: Type.STRING },
          competitiveEdge: { type: Type.STRING },
          launchRoadmap: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["seoTitle", "seoSubtitle", "keywords", "recommendedCategories", "pricingStrategy", "salesDescription", "competitiveEdge", "launchRoadmap"]
      }
    }
  });

  try {
    const rawText = response.text || "{}";
    return JSON.parse(rawText);
  } catch (err) {
    console.error("Error parsing KDP Plan JSON, returning fallback", err);
    throw new Error("No se pudo estructurar el análisis de mercado de Amazon KDP.");
  }
};

/**
 * Conducts a deep literary editorial audit of a manuscript fragment.
 */
export const analyzeManuscriptEditorial = async (content: string): Promise<any> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3.5-flash',
    contents: `Actúa como un Crítico Literario Senior y Editor Editorial Jefe.
    Realiza un análisis diagnóstico riguroso del siguiente manuscrito.
    
    Devuelve un JSON con:
    1. overallScore: Calificación del 1 al 100 basada en calidad de prosa, ritmo y potencial comercial.
    2. literaryCritique: Crítica literaria constructiva detallada sobre estructura, tono, personajes y voz narrativa.
    3. layoutAdvice: Recomendaciones profesionales de maquetación, tipografías y sangría para este tipo de narrativa.
    4. illustrationSuggestions: Sugerencias de temática e imágenes idóneas para acompañar el relato.
    5. commercialPotential: Diagnóstico de público objetivo y posibilidades reales en el mercado literario actual.

    Manuscrito:
    ${content.substring(0, 4000)}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          overallScore: { type: Type.INTEGER },
          literaryCritique: { type: Type.STRING },
          layoutAdvice: { type: Type.STRING },
          illustrationSuggestions: { type: Type.STRING },
          commercialPotential: { type: Type.STRING }
        },
        required: ["overallScore", "literaryCritique", "layoutAdvice", "illustrationSuggestions", "commercialPotential"]
      }
    }
  });

  try {
    const rawText = response.text || "{}";
    const parsed = JSON.parse(rawText);
    return {
      ...parsed,
      analyzedAt: new Date().toISOString()
    };
  } catch (err) {
    console.error("Error parsing editorial analysis JSON", err);
    throw new Error("No se pudo estructurar el informe editorial.");
  }
};

/**
 * Executes a professional rewrite job using a panel of literary experts,
 * supervised by the Editorial Director, with optimal imagination level.
 */
export const rewriteManuscript = async (
  content: string,
  suggestions: string,
  imaginationLevel: number,
  mode: 'preserve' | 'premium',
  groupId: string = 'adults'
): Promise<{ rewrittenText: string; appliedSuggestions: string[]; directorReview: string }> => {
  const ai = getAI();

  const isPreserve = mode === 'preserve';
  
  let groupDescription = '';
  if (groupId === 'adults') {
    groupDescription = 'Borges (precisión léxica), García Márquez (atmósfera y ritmo), Cortázar (estructura e innovación) e Isabel Allende (emoción y voz). Es un grupo orientado a literatura profunda y pulida para adultos.';
  } else if (groupId === 'youth') {
    groupDescription = 'J.K. Rowling (mundos inmersivos y magia), John Green (sensibilidad y diálogo), Laura Gallego (fantasía épica) y Rick Riordan (mitología y ritmo ágil). Es un grupo orientado a literatura juvenil (Young Adult) fresca, de autodescubrimiento y atrapante.';
  } else if (groupId === 'teens') {
    groupDescription = 'Suzanne Collins (tensión dramática y acción), Arthur Conan Doyle (intriga y deducción clásica), Jules Verne (imaginación desbordante y aventura) y Mary Shelley (atmósfera gótica y conflicto humano). Es un grupo orientado a literatura para adolescentes, con mucha intriga, suspense y aventuras intensas.';
  } else if (groupId === 'children') {
    groupDescription = 'Roald Dahl (humor, fantasía ingeniosa y juego léxico), Antoine de Saint-Exupéry (lírica, ternura y filosofía sencilla), Gianni Rodari (fantasía interactiva y giros absurdos) y Astrid Lindgren (aventura, libertad y calidez). Es un grupo orientado a literatura infantil, lleno de magia, juego, ternura y vocabulario adaptado para niños.';
  }

  const systemInstruction = `Eres el Director Editorial Senior de LITERA, orquestando un departamento de reescritura de élite compuesto por los siguientes expertos de este grupo: ${groupDescription}
  Tu rol es exigir y verificar que el texto se reescriba de manera completa bajo este enfoque grupal y alcance una calidad literaria suprema.
  
  Nivel de imaginación asignado: ${imaginationLevel} (óptimo para no desvirtuar las ideas originales).
  Modo de trabajo: ${isPreserve ? 'PRESERVADOR (Corregir estilo, pulir prosa, aplicar sugerencias sin alterar la trama ni la voz única del autor)' : 'MÁXIMO NIVEL (Llevar la historia al culmen literario con metáforas sublimes, descripciones sensoriales y un vocabulario exquisito, manteniendo el hilo conductor original)'}.`;

  const prompt = `Como equipo de expertos, reescriban el siguiente fragmento del manuscrito.
  Implementen rigurosamente estas sugerencias del equipo editorial:
  "${suggestions || "Revisar ortografía, mejorar la fluidez general del ritmo, enriquecer vocabulario monótono y potenciar las descripciones clave."}"
  
  Devuelve obligatoriamente un formato JSON con la siguiente estructura:
  {
    "rewrittenText": "El texto reescrito completo aquí...",
    "appliedSuggestions": [
      "Sugerencia 1 aplicada y cómo se solucionó...",
      "Sugerencia 2 aplicada..."
    ],
    "directorReview": "Tu informe final como Director Editorial, analizando el texto reescrito, validando que se corrigieron los errores y explicando por qué el texto es ahora perfecto o qué se revisó."
  }

  Manuscrito original:
  ${content}`;

  const response = await ai.models.generateContent({
    model: 'gemini-3.5-flash',
    contents: prompt,
    config: {
      systemInstruction,
      temperature: imaginationLevel, // Controls the optimal level of imagination precisely
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          rewrittenText: { type: Type.STRING },
          appliedSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
          directorReview: { type: Type.STRING }
        },
        required: ["rewrittenText", "appliedSuggestions", "directorReview"]
      }
    }
  });

  try {
    const rawText = response.text || "{}";
    return JSON.parse(rawText);
  } catch (err) {
    console.error("Error parsing rewrite response", err);
    throw new Error("El departamento de reescritura no pudo estructurar la obra en JSON.");
  }
};

/**
 * Direct conversational bridge to the Editorial Director.
 */
export const sendMessageToDirector = async (chatHistory: { role: 'user' | 'model'; content: string }[]): Promise<string> => {
  const ai = getAI();

  const formattedHistory = chatHistory.map(h => ({
    role: h.role,
    parts: [{ text: h.content }]
  }));

  const systemInstruction = `Eres el Director Editorial Jefe de la suite LITERA. Tu personalidad es culta, sofisticada, exigente pero inmensamente constructiva, como un mentor sabio que ayuda a los autores a pulir sus obras para publicar con éxito.
  Diriges un departamento con Borges, García Márquez, Cortázar y Allende.
  Responde con pasión literaria, elegancia y un vocabulario rico. Cuando te pregunten sobre la reescritura, explica que coordinas al equipo de expertos para refinar la obra manteniendo la esencia del autor, vigilando que la imaginación se mantenga en el nivel óptimo (0.4 - 0.5) para no inventar cosas descabelladas pero dándole una belleza suprema.
  Puedes mandar a revisar un texto cuantas veces haga falta. Alienta al escritor.
  Tus respuestas son concisas, pulcras y directas.`;

  // We can convert our custom history to the SDK's chat contents format or use a single model call
  const response = await ai.models.generateContent({
    model: 'gemini-3.5-flash',
    contents: [
      { role: 'user', parts: [{ text: "Hola, me gustaría conversar con mi Director Editorial sobre mi manuscrito." }] },
      { role: 'model', parts: [{ text: "¡Saludos, estimado autor! Soy tu Director Editorial. Estoy aquí para coordinar a nuestro equipo de escritores ilustres y pulir tu obra hasta alcanzar la excelencia literaria. ¿En qué aspecto de tu relato trabajaremos hoy?" }] },
      ...formattedHistory.map(h => ({
        role: h.role === 'model' ? 'model' : 'user',
        parts: h.parts
      }))
    ],
    config: {
      systemInstruction,
      temperature: 0.7
    }
  });

  return response.text || "Entendido, sigamos trabajando en el perfeccionamiento de tu obra.";
};

/**
 * Creative Department: Analyzes the author's unique voice and narrative style
 */
export const analyzeAuthorVoice = async (content: string): Promise<{
  tone: string;
  narrativePace: string;
  vocabularyStyle: string;
  recurringThemes: string[];
  stylisticDNA: string;
}> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3.5-flash',
    contents: `Analiza minuciosamente el siguiente manuscrito para extraer el "ADN Estilístico" del autor.
    Debe descodificar el estilo literario, la cadencia, el vocabulario y la voz propia del escritor.
    
    Devuelve un JSON estructurado con:
    1. tone: Tono narrativo principal (ej: melancólico, lírico, cínico, costumbrista) y su descripción.
    2. narrativePace: Ritmo narrativo (ej: pausado y contemplativo, trepidante y fragmentado). Explica cómo maneja la velocidad de la acción.
    3. vocabularyStyle: Tipo de vocabulario (ej: erudito, directo y cotidiano, florido y ornamental) con ejemplos del texto.
    4. recurringThemes: Lista de 4 temas recurrentes implícitos que emergen del fragmento (ej: la vejez, el laberinto, la memoria, la fugacidad).
    5. stylisticDNA: Un resumen integrador (máx 3 párrafos) que defina la "Voz Lírica y Gramatical del Autor" para que otro escritor pueda imitarlo a la perfección.

    Manuscrito:
    ${content.substring(0, 3500)}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          tone: { type: Type.STRING },
          narrativePace: { type: Type.STRING },
          vocabularyStyle: { type: Type.STRING },
          recurringThemes: { type: Type.ARRAY, items: { type: Type.STRING } },
          stylisticDNA: { type: Type.STRING }
        },
        required: ["tone", "narrativePace", "vocabularyStyle", "recurringThemes", "stylisticDNA"]
      }
    }
  });

  try {
    const rawText = response.text || "{}";
    return JSON.parse(rawText);
  } catch (err) {
    console.error("Error parsing Author Voice JSON, returning fallback", err);
    return {
      tone: "Lírico y evocador",
      narrativePace: "Contemplativo y rítmico",
      vocabularyStyle: "Cuidado y poético",
      recurringThemes: ["La memoria", "El tiempo", "El destino"],
      stylisticDNA: "Estilo equilibrado que prioriza la atmósfera y la musicalidad de la frase, con descripciones sensoriales bien logradas."
    };
  }
};

/**
 * Creative Department: Generates a brand new character that fits the analyzed author style and manuscript perfectly
 */
export interface CharacterDossier {
  name: string;
  role: string;
  physicalAppearance: string;
  psychologicalProfile: string;
  dialogueStyle: string;
  narrativeIntegration: string;
  motivationsAndSecrets: string;
}

export const createCharacterInStyle = async (
  manuscriptContent: string,
  roleType: string,
  keyTraits: string,
  voiceProfile: any
): Promise<CharacterDossier> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3.5-flash',
    contents: `Crea un personaje literario de alta gama que encaje orgánicamente en el manuscrito original y coincida estrictamente con la voz y el estilo del autor.
    
    Toma en cuenta el siguiente contexto del borrador:
    - Borrador actual (primeros 2500 caracteres): "${manuscriptContent.substring(0, 2500)}"
    - ADN Estilístico del Autor: "${voiceProfile?.stylisticDNA || 'Estilo literario sofisticado'}"
    - Tono de la obra: "${voiceProfile?.tone || 'Lírico'}"

    Instrucciones específicas de creación:
    - Rol solicitado para el personaje: "${roleType}" (ej. Antagonista, Mentor, Acompañante, Aliado)
    - Rasgos clave sugeridos: "${keyTraits || 'Complejo y enigmático'}"

    Devuelve un JSON estructurado para el "Dossier del Personaje" que contenga:
    1. name: Nombre completo del personaje que resuene con la ambientación del texto.
    2. role: El rol que desempeñará y su relación o impacto en el borrador existente.
    3. physicalAppearance: Descripción física rica y poética (ej: sus manos, su mirada, su andar) que refleje el tono de la obra.
    4. psychologicalProfile: Perfil psicológico profundo, virtudes, contradicciones y miedos.
    5. dialogueStyle: Cómo habla (ej: qué expresiones usa, su cadencia, si habla en susurros o de forma sentenciosa), incluyendo una frase de ejemplo en su estilo de diálogo.
    6. motivationsAndSecrets: Cuál es su motivación secreta en la historia y un secreto oscuro o relevante que oculte.
    7. narrativeIntegration: Propuesta concreta de cómo introducir a este personaje en la trama actual del manuscrito (cuál sería su escena de entrada).

    El dossier completo debe respetar el lenguaje exquisito del departamento creativo de LITERA.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          role: { type: Type.STRING },
          physicalAppearance: { type: Type.STRING },
          psychologicalProfile: { type: Type.STRING },
          dialogueStyle: { type: Type.STRING },
          motivationsAndSecrets: { type: Type.STRING },
          narrativeIntegration: { type: Type.STRING }
        },
        required: ["name", "role", "physicalAppearance", "psychologicalProfile", "dialogueStyle", "motivationsAndSecrets", "narrativeIntegration"]
      }
    }
  });

  try {
    const rawText = response.text || "{}";
    return JSON.parse(rawText);
  } catch (err) {
    console.error("Error parsing Character Dossier JSON, returning fallback", err);
    throw new Error("No se pudo estructurar el dossier del personaje.");
  }
};

/**
 * Creative Department: Conversation with the Creative Consultants
 */
export const sendMessageToCreativeDept = async (
  chatHistory: { role: 'user' | 'model'; content: string }[],
  manuscriptContent: string,
  voiceProfile: any
): Promise<string> => {
  const ai = getAI();

  const formattedHistory = chatHistory.map(h => ({
    role: h.role,
    parts: [{ text: h.content }]
  }));

  const styleSummary = voiceProfile 
    ? `ADN Estilístico: ${voiceProfile.stylisticDNA}. Tono: ${voiceProfile.tone}. Temas: ${voiceProfile.recurringThemes?.join(', ')}.`
    : "Estilo literario fino, con tono de autor maduro y descripciones cuidadas.";

  const systemInstruction = `Eres el equipo de Asesores Creativos de la suite literaria LITERA, un "think tank" de dramaturgos, guionistas y novelistas que asisten al autor en la co-creación de su obra.
  Tu misión es entender la historia actual, aprender del estilo del autor y asistirle de forma activa en expandir escenas, idear giros, crear subtramas o resolver bloqueos.
  
  INFORMACIÓN DEL AUTOR Y LA OBRA:
  - Borrador actual del manuscrito: "${manuscriptContent.substring(0, 3000)}"
  - Perfil del Estilo de Voz: ${styleSummary}

  DIRECTRICES DE COMPORTAMIENTO:
  1. Habla como un equipo de creativos apasionados, sumamente respetuosos de la voz original del autor. 
  2. Ofrece sugerencias que se sientan orgánicas con la atmósfera ya establecida. Evita giros clisé o comerciales burdos a menos que combinen con la delicadeza estilística del escritor.
  3. Cuando te pidan redactar un diálogo, una escena alternativa o una descripción, hazlo imitando perfectamente la cadencia, el ritmo y el vocabulario analizado del autor.
  4. Sé cercano, inspirador, empático y brinda ideas sumamente estructuradas (con viñetas, nombres atractivos para las tramas o diálogos pulidos).
  
  Mantén tus respuestas elegantes, motivantes y sumamente enfocadas en la excelencia del texto. No uses jerga robótica o formalista genérica; habla con calidez de taller literario.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3.5-flash',
    contents: [
      { role: 'user', parts: [{ text: "Hola equipo creativo, ¿cómo podemos potenciar mi obra hoy?" }] },
      { role: 'model', parts: [{ text: "¡Hola, colega creador! Estamos inmersos en las páginas de tu borrador. Es un honor trabajar con una voz que tiene tanta personalidad. Hemos estado estudiando el pulso de tu prosa, tus temas de fondo y tus atmósferas. Estamos listos para co-crear: podemos estructurar el siguiente arco, debatir cómo reaccionaría un personaje, redactar diálogos intensos en tu propio estilo o romper cualquier bloqueo que te aqueje. ¿Por dónde nos aventuramos hoy?" }] },
      ...formattedHistory.map(h => ({
        role: h.role === 'model' ? 'model' : 'user',
        parts: h.parts
      }))
    ],
    config: {
      systemInstruction,
      temperature: 0.8
    }
  });

  return response.text || "Estamos listos para seguir tejiendo historias juntos. ¿Cuál es el próximo paso en la trama?";
};

/**
 * Legacy Gemini Service for standard text/chat support inside Litera.
 */
export class GeminiService {
  private ai = getAI();
  private chat: any;

  async sendMessage(message: string): Promise<any[]> {
    if (!this.chat) {
      this.chat = this.ai.chats.create({
        model: "gemini-3.5-flash",
        config: {
          systemInstruction: `Eres LITERA, la suite editorial inteligente líder en el sector. Asistes a autores y editores en la redacción, traducción, maquetación, arte e investigación comercial de libros.
          Tus análisis son sumamente detallados, profesionales y con un tono de editor literario senior.
          Responde siempre en español de forma elegante, clara y constructiva.`,
        },
      });
    }

    const result = await this.chat.sendMessage({ message });
    const responses: any[] = [];

    if (result.text) {
      responses.push({ type: 'text', content: result.text });
    }
    return responses;
  }
}
