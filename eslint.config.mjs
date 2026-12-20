// Lint for the game's code: the rules that catch real mistakes (a name that isn't defined, a variable left
// unused, a key given twice). Run: npx eslint (or eslint, installed globally) from the repo's folder.
const browser = Object.fromEntries([
  'window', 'document', 'location', 'navigator', 'localStorage', 'sessionStorage', 'indexedDB', 'performance', 'console',
  'requestAnimationFrame', 'cancelAnimationFrame', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'queueMicrotask',
  'fetch', 'URL', 'URLSearchParams', 'Blob', 'File', 'FileReader', 'Worker', 'self', 'globalThis', 'matchMedia', 'atob', 'btoa',
  'crypto', 'WebSocket', 'Image', 'ImageData', 'ImageBitmap', 'createImageBitmap', 'OffscreenCanvas', 'AudioContext', 'webkitAudioContext',
  'OfflineAudioContext', 'Event', 'CustomEvent', 'KeyboardEvent', 'MouseEvent', 'TextEncoder', 'TextDecoder', 'structuredClone', 'alert',
  'confirm', 'prompt', 'getComputedStyle', 'HTMLElement', 'HTMLCanvasElement', 'DOMParser', 'XMLSerializer', 'ResizeObserver', 'IntersectionObserver',
  'caches', 'screen', 'devicePixelRatio', 'innerWidth', 'innerHeight', 'Path2D', 'GPUBufferUsage', 'GPUTextureUsage', 'GPUShaderStage',
  'GPUMapMode', 'WebGL2RenderingContext', 'Response', 'Request', 'Headers', 'AbortController', 'BroadcastChannel', 'MessageChannel',
  'speechSynthesis', 'SpeechSynthesisUtterance', 'Notification', 'history', 'open', 'close', 'print', 'Intl',
].map((k) => [k, 'readonly']));
const node = Object.fromEntries(['process', 'require', 'module', '__dirname', '__filename', 'Buffer', 'console', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'URL', 'globalThis', 'structuredClone', 'TextEncoder', 'TextDecoder', 'performance', 'queueMicrotask'].map((k) => [k, 'readonly']));
const rules = {
  'no-undef': 'error', 'no-unused-vars': ['warn', { args: 'none', caughtErrors: 'none' }], 'no-dupe-keys': 'error', 'no-redeclare': 'error',
  'no-const-assign': 'error', 'no-unreachable': 'warn', 'no-self-assign': 'warn', 'no-dupe-else-if': 'error', 'no-duplicate-case': 'error',
  'no-func-assign': 'error', 'no-import-assign': 'error', 'use-isnan': 'error', 'valid-typeof': 'error', 'no-unsafe-negation': 'error',
};
export default [
  { ignores: ['js/lib/**', 'undefined/**', 'worlds/**', 'desktop/node_modules/**', 'desktop/dist/**'] },
  { files: ['js/**/*.js', 'mods/**/*.js', 'sw.js'], languageOptions: { ecmaVersion: 2023, sourceType: 'module', globals: browser }, rules },
  { files: ['server/**/*.js'], languageOptions: { ecmaVersion: 2023, sourceType: 'commonjs', globals: node }, rules },
  { files: ['desktop/**/*.js', 'lang/**/*.js'], languageOptions: { ecmaVersion: 2023, sourceType: 'commonjs', globals: { ...node, Response: 'readonly' } }, rules },
  { files: ['tests/**/*.js'], languageOptions: { ecmaVersion: 2023, sourceType: 'commonjs', globals: { ...node, window: 'readonly', document: 'readonly', location: 'readonly', localStorage: 'readonly', sessionStorage: 'readonly', requestAnimationFrame: 'readonly', Worker: 'readonly' } }, rules },
];
