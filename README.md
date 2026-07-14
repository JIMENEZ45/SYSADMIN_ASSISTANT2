# Invitación de matrimonio — Elías y Kaddlyn

## Puesta en marcha

1. Crea un proyecto en Supabase.
2. Abre **SQL Editor** y ejecuta `supabase/schema.sql`.
3. En Supabase Auth crea el usuario administrador con correo y contraseña.
4. Copia `.env.example` como `.env.local` y completa las credenciales.
5. Instala dependencias con `pnpm install` y ejecuta `pnpm dev`.

## WhatsApp

Para pruebas deja `WHATSAPP_MOCK_MODE=true`. Las confirmaciones se guardan y el historial simula los envíos.

Para enviar mensajes reales configura el token de Meta, el Phone Number ID y los dos números destino en formato internacional sin `+`, espacios ni guiones. Luego cambia `WHATSAPP_MOCK_MODE=false`.

## Flujo

Desde `/admin/familias` crea una familia y asigna cupos. El sistema genera un enlace único. Al abrirlo, la familia puede elegir cuántos cupos utilizará. La respuesta se guarda, queda en historial y genera una notificación para cada número administrador.
