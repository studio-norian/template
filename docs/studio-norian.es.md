# Studio Norian · Wiki de la plantilla

## Crear un proyecto

En la carpeta de la plantilla de Studio Norian, comprueba que tienes Git, Node.js 24.15+ (24.x o 26+) y npm. Instala las dependencias.

    npm ci

Sustituye las dos apariciones de my-app por el nombre de tu proyecto. Usa una carpeta nueva fuera de la plantilla. El inicio limpio conserva el idioma y la paleta elegidos y omite el recorrido. Añade --mode example para incluir el ejemplo de Items. La opción quick valida la web. Si tienes Rust instalado, sustituye --validation quick por --validation full para incluir las pruebas nativas.

    npm run project:init -- --name my-app --out ../my-app --validation quick --language es --palette nord

Inicia el proyecto y abre la URL que imprime la terminal. Si el puerto 3000 está ocupado, el servidor prueba otro.

    cd ../my-app && npm run web:dev

## Paletas y tokens

Elige una paleta en el recorrido y alterna entre claro y oscuro para comprobar el contraste. La selección dura mientras mantengas abierta la pestaña. Para fijarla en el proyecto, revisa el cambio con este comando y repítelo sin --dry-run.

    npm run project:configure -- --palette nord --scheme auto --dry-run

Revisa config/brand.json y config/design.json. Las preferencias guardadas tienen prioridad sobre el modo inicial. Usa controles de Mantine y CSS Modules con tokens semánticos de styles/tokens.css como var(--surface-canvas), var(--text-primary) y var(--space-4). Mantén los estilos fuera del JSX.

## Vistas y navegación

Previsualiza una funcionalidad en el proyecto. Revisa la ruta y los cambios de navegación antes de repetir el comando sin --dry-run.

    npm run feature:add -- --name customers --title-en Customers --title-es Clientes --navigation --dry-run

Abre /customers después de generar la vista. Mantén la ruta en app/, la lógica en features/ y los controles reutilizables en components/. Importa desde otras funcionalidades mediante sus puntos de entrada públicos.

## Interfaz e idiomas

Next.js exporta rutas estáticas. Usa componentes cliente de React para la interacción y TypeScript para describir los datos de entrada. Parte de Mantine para formularios y avisos. Acompaña los iconos de Lucide con etiquetas y respeta la preferencia de movimiento reducido si activas Motion.

Añade las mismas claves de i18next en lib/i18n/locales/en y lib/i18n/locales/es. Cambia de idioma con un formulario abierto, comprueba que conserva los cambios y revisa el foco del teclado y el ajuste del texto en pantallas estrechas.

    npm run check:i18n

## Formularios y datos

Gestiona los borradores con React Hook Form. Valida con Zod al enviar y muestra los errores junto a los campos. Deja vacío un campo obligatorio, corrígelo y comprueba que se guarda un único registro.

Usa Zustand para preferencias locales y TanStack Query para consultas remotas, reintentos e invalidación de caché. Prueba la desconexión y la recuperación. Consulta config/capabilities.json antes de usar sesiones de Firebase o SQLite nativo. Configura reglas de acceso o migraciones antes de guardar datos reales.

## Web y aplicaciones nativas

Compila la web y revisa la exportación estática en out/. Abre una ruta interna directamente y recárgala. Tauri 2 integra esos archivos y usa Rust para las operaciones nativas.

    npm run web:build
    npm run web:preview

Instala el SDK de destino y las herramientas de Rust que indica .agents/state/native.md. Comprueba el entorno elegido y ejecuta el comando de desarrollo correspondiente.

    npm run doctor -- --target android

    npm run desktop:dev

    npm run android:dev

    npm run ios:dev

Verifica los permisos y enlaces permitidos en el dispositivo. Evita registrar datos privados. Para las notificaciones push, sigue docs/notifications.md y usa un emisor de confianza.

## Calidad y entrega

Usa Vitest y Testing Library para probar cambios de estado y recuperación ante errores. Revisa tipos, ESLint, tokens CSS y formato durante el desarrollo.

    npm run test:unit
    npm run check:quick

Ejecuta la validación completa antes de entregar. La demo no incluye pruebas E2E. Instala Chromium con npx playwright install chromium para auditar la interfaz o antes de añadir pruebas del producto con la opción --e2e de feature:add.

    npm run check:all

En la plantilla, usa Storybook y MSW para aislar estados de interfaz y simular respuestas. Verifica los hooks de Git en local y revisa GitHub Actions después de publicar.

## Agentes y skills

Empieza por AGENTS.md. Describe la acción del usuario y el resultado esperado para encontrar la skill adecuada y los pasos de verificación.

    npm run agent:context -- --task "Añadir un formulario de clientes bilingüe"

Lee la guía correspondiente de .agents/skills y los archivos relevantes de .agents/state. Consulta los parámetros en .agents/commands.md. Dale al agente una prueba concreta, como conservar un nombre sin guardar al cambiar de idioma.

## Versiones y actualizaciones

En el proyecto generado, consulta ambas versiones. Solo Studio Norian publica la plantilla. Usa patch para una corrección compatible del producto, minor para funcionalidades compatibles y major para cambios incompatibles.

    npm run project:info

    npm run project:version -- --bump patch

Empieza con el árbol de Git limpio. Previsualiza la actualización, compara el plan con template-sync.json y resuelve las personalizaciones antes de aplicar los pasos de docs/template-updates.md. Repite la validación completa después de actualizar.

    npm run template:update
