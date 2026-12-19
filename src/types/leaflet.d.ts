// Leaflet ships no type declarations and @types/leaflet is not installed.
// This keeps `import L from 'leaflet'` untyped (any) without touching package.json
// or the lockfiles, and declares the few type names the code refers to (L.Map, ...).
declare module 'leaflet' {
  namespace L {
    type Map = any
    type GeoJSON = any
    type Marker = any
    type Path = any
    type PathOptions = any
  }
  const L: any
  export default L
}
