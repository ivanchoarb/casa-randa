# 026 — Check-in agrega al huésped a la lista de marketing

Objetivo: al guardar un check-in (con remarketing aceptado), crear el contacto en `contactos_marketing` si el correo no existe.

Criterios:
- Correo nuevo → fila con consentimiento true, fuente formulario_web, país, llegada/salida de la reserva.
- Correo ya existente (incluido dado de baja) → no se toca.
- Un fallo al crear el contacto no pierde el check-in.

Verificación: `pnpm --filter web exec tsc --noEmit` y eslint del archivo.
Fuera de alcance: migraciones, intranet.
