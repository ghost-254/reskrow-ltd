// Polyfill for Node.js v22+ where Buffer.SlowBuffer was removed.
// This runs before any other modules load when used with --require.
const { Buffer } = require('buffer');
if (!global.SlowBuffer) {
  global.SlowBuffer = Buffer;
}
if (!Buffer.SlowBuffer) {
  Buffer.SlowBuffer = Buffer;
}
