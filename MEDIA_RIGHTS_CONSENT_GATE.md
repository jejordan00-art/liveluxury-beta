# Compuerta de Derechos Digitales y Consentimiento (Escenario 5)

- `publishAsset()` exige `rightsVerified && age18Verified && consentVerified`. Si falta cualquiera, marca el activo como `BLOQUEADO` y rechaza con `RIGHTS_OR_CONSENT_MISSING` (HTTP `403`).
