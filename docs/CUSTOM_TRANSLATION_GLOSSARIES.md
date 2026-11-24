# Motor de Glosarios Personalizados y Protección de Términos

## 1. Funcionamiento del Token Masking Inviolable
Para evitar que términos protegidos como *"Valentina Luxe"* o *"LiveLuxury"* sean traducidos indebidamente:
1. El motor escanea el texto buscando coincidencias del glosario global y del creador.
2. Reemplaza el término por un marcador opaco: `__GLOSS_PROTECT_0__`.
3. El motor neuronal traduce el texto circundante ignorando el marcador.
4. El post-procesador reemplaza `__GLOSS_PROTECT_0__` por el término original o su traducción aprobada.
5. Resultado: 100% de preservación de nombres artísticos, apodos y marcas registradas.
