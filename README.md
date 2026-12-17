# Millán Jiménez Alejandro 2015050539

# REGISTRA-IP

Sistema web para el registro de obras creativas, comparación de similitud entre obras y gestión de casos de posible plagio.

## 🔗 Liga pública

- **Frontend (PWA):** https://registra-ip-0539.vercel.app/
- **Backend (API):** https://registra-ip.onrender.com/

## 🛠 Tecnologías

- **Frontend:** React + Vite + React Router v6 + @hello-pangea/dnd
- **Backend:** Node.js + Express + Multer
- **PWA:** vite-plugin-pwa (Workbox)
- **Despliegue:** Vercel (frontend) + Render (backend)

## ✨ Funcionalidades

- Registro de creadores con roles (Creador, Moderador, Administrador)
- Registro de obras con wizard de 4 pasos (archivo + metadatos)
- Galería de obras con filtro por categoría
- Comparador de similitud entre obras (simulación educativa)
- Reporte de casos de plagio
- Tablero Kanban de casos (Reportado → En revisión → Resuelto)
- Centro de notificaciones con polling cada 10 s
- PWA instalable en celular

## 🚀 Instalación local

### Backend
```bash
cd registra-ip-server
npm install
node server.js

### Frontend

cd registra-ip
npm install
npm run dev

## 📲 Cómo instalar la PWA en tu celular
1. Abre la liga pública del sistema desde tu celular: `[https://registra-ip-0539.vercel.app/`.
2. **En Android (Chrome):** Toca el menú `⋮` en la esquina superior derecha y selecciona **"Instalar aplicación"** o **"Agregar a la pantalla principal"**.
3. **En iOS (Safari):** Toca el botón **Compartir** y selecciona **"Agregar a inicio"**.
4. ¡Listo! La app **REGISTRA-IP** aparecerá con su ícono en tu pantalla de inicio y se abrirá como una aplicación nativa.