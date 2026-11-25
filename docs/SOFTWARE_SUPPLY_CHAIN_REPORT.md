# Seguridad de la Cadena de Suministro de Software

- Inventario controlado de dependencias Node.js (runtime nativo `--experimental-strip-types` con mínima superficie de terceros) y Python aislado en `.venv`.
- Pendiente para CI/CD productivo: firma de artefactos SBOM (CycloneDX) y escaneo SCA automatizado en cada PR.
