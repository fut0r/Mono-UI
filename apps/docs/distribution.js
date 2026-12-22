// The downloadable build may be newer than the public registry and CDNs.
// Advance this pin only with node tools/check-registry.mjs --promote.
export const registryVersion = '1.0.1'

export function published(version) {
  return !version || version.includes('-') ? null : distribution(registryVersion)
}

export const hostedAssets = [
  ['css/mono.min.css', 'CSS'],
  ['js/mono.min.js', 'JavaScript'],
  ['fonts/roboto/index.css', 'Roboto'],
  ['fonts/noto-sans-arabic/index.css', 'Noto Sans Arabic'],
]

export function distribution(version) {
  const name = '@arabdev/mono-ui'
  const spec = name + '@' + version
  return {
    version,
    spec,
    command: 'npm install ' + spec,
    npm: 'https://www.npmjs.com/package/' + name,
    cdn: {
      jsDelivr: 'https://cdn.jsdelivr.net/npm/' + spec + '/',
      UNPKG: 'https://unpkg.com/' + spec + '/',
    },
  }
}
