const { app } = require('@azure/functions');
const pokemon = require('../../data/pokemon.json');

app.http('reto', {
  methods: ['GET'], authLevel: 'anonymous', route: 'reto',
  handler: async () => {
    const p = pokemon[Math.floor(Math.random() * pokemon.length)];
    return { jsonBody: { id: p.id, pista: p.pista, imagen_silueta: p.imagen_silueta } };
  }
});

app.http('validar', {
  methods: ['POST'], authLevel: 'anonymous', route: 'validar',
  handler: async (request) => {
    let input;
    try { input = await request.json(); } catch (_) {
      return { status: 400, jsonBody: { error: 'JSON invalido' } };
    }
    if (!input || !Number.isInteger(input.id_pokemon) || typeof input.respuesta !== 'string' || input.respuesta.length > 100) {
      return { status: 400, jsonBody: { error: 'Datos invalidos' } };
    }
    const p = pokemon.find(x => x.id === input.id_pokemon);
    if (!p) return { status: 404, jsonBody: { error: 'Pokemon no encontrado' } };
    const correcto = p.nombre.toLowerCase() === input.respuesta.trim().toLowerCase();
    return { jsonBody: { correcto, nombre_correcto: p.nombre, tipo: p.tipo, imagen_revelada: p.imagen_revelada } };
  }
});
