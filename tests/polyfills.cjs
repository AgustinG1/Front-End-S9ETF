const { TextDecoder, TextEncoder } = require('node:util');
const { ReadableStream, TransformStream } = require('node:stream/web');
const { BroadcastChannel } = require('node:worker_threads');
const { serialize, deserialize } = require('node:v8');

// Undici necesita estos objetos antes de cargar fetch en jsdom.
Object.assign(globalThis, { TextDecoder, TextEncoder, ReadableStream, TransformStream, BroadcastChannel });
const { fetch, Headers, FormData, Request, Response } = require('undici');
Object.assign(globalThis, {
  fetch, Headers, FormData, Request, Response,
  structuredClone: (value) => deserialize(serialize(value)),
});
