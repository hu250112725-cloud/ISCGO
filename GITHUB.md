# Subir el proyecto desde Windows

La carpeta ya tiene Git inicializado y GitHub CLI instalado. Ejecuta los bloques en PowerShell, uno por uno. Elige una sola ruta de publicación. Esta guía propone un repo privado llamado apuntes-isc. El PDF original se queda en tu computadora y los agentes reciben la transcripción y el enlace institucional.

## 1. Identidad y acceso

```powershell
Set-Location -LiteralPath 'C:\Users\hu250\OneDrive\Documentos\ChatGPT\New project 11'
git status -sb
git remote -v
git config user.name
git config user.email
gh auth status
```

Si falta tu identidad, cambia los ejemplos por tu nombre y el correo verificado o privado de GitHub, disponible en Settings → Emails.

```powershell
git config user.name "Tu nombre"
git config user.email "TU_CORREO_DE_GITHUB"
```

Si falta la sesión o la cuenta es incorrecta, inicia sesión con la cuenta propietaria y sigue el navegador. No compartas códigos ni tokens con los agentes.

```powershell
gh auth login --hostname github.com --git-protocol https --web
gh auth setup-git
gh auth status
```

## 2. Primer commit

Ejecuta una sola vez desde la carpeta original. Si la lista de archivos preparados incluye secretos u otros documentos, detente y revisa antes del commit.

```powershell
git add -- .gitignore README.md ACUERDO.md MALLA.md DOT.md MUSE.md GITHUB.md
git diff --cached --stat
git commit -m "Define la malla ISC y el trabajo de Dot y Muse"
git branch -m main
```

## 3. Publicar

**Ruta A, crear un repo nuevo**. Si no tienes origin y aún no creaste el repo en GitHub, ejecuta esto.

```powershell
gh repo create apuntes-isc --private --source=. --remote=origin --push
git push -u origin main
```

**Ruta B, ya tienes un repo vacío**. En GitHub también puedes crearlo con New repository → apuntes-isc → Private → Create repository, sin README, licencia ni gitignore. Sustituye TU_USUARIO y omite el comando remote add si origin ya apunta a ese repo.

```powershell
git remote add origin https://github.com/TU_USUARIO/apuntes-isc.git
git remote -v
git ls-remote origin
```

Si el último comando termina correctamente y no muestra referencias, ejecuta `git push -u origin main`. Si ya tiene historial, clónalo en otra carpeta con `gh repo clone TU_USUARIO/apuntes-isc apuntes-importacion`, entra al clon, crea una rama con `git switch -c preparar-encargo`, incorpora estos documentos respetando archivos existentes y combina el README y .gitignore manualmente. Haz add y commit de los cambios, publica con `git push -u origin preparar-encargo` y abre `gh pr create --web`. Integra ese PR antes de lanzar a los agentes. Conserva la rama predeterminada existente y sustituye main en las instrucciones si difiere. Nunca uses push --force para resolver un rechazo.

## 4. Verificar y abrir la conversación

En el clon conectado al repositorio correcto, comprueba la URL y la rama. En un repositorio nuevo los dos hashes de main deben coincidir.

```powershell
gh repo view --json url,defaultBranchRef
git rev-parse main
git ls-remote origin refs/heads/main
gh issue create --title "Coordinación Dot y Muse" --body "Dot y Muse, confirmen sus claves aquí. Registren rama, archivos reservados, pruebas, bloqueos, PR y siguiente paso. Mantengan abierto este hilo."
gh repo view --web
```

Si Issues está deshabilitado, actívalo en Settings → General → Features → Issues. Copia la URL del repo para los dos mensajes del README. En GitHub verifica que aparezcan los seis documentos Markdown y el issue.

## 5. Conectar a ambos

- Si son agentes en la nube, en cada producto conecta GitHub, autoriza este repositorio privado y selecciona la rama base main. Cada agente necesita leer contenido, publicar su rama y participar en Issues y PR. Si son cuentas de GitHub separadas, en Settings → Collaborators invita a cada colaborador con acceso de escritura y espera aceptación. Evita conceder administración. Los nombres Dot y Muse por sí solos no son cuentas de GitHub.
- Si trabajan en tu PC y aceptan carpetas locales, usa dos clones hermanos. Desde la carpeta original ejecuta lo siguiente una vez. Abre apuntes-dot para Dot y apuntes-muse para Muse y permite que creen sus ramas allí.

```powershell
$repoUrl = gh repo view --json url --jq .url
gh repo clone $repoUrl ..\apuntes-dot
gh repo clone $repoUrl ..\apuntes-muse
```

Pega los mensajes del README. Comprueba que ambos comenten en el mismo issue y que sus ramas sean diferentes. Si uno no ve los comentarios, comprueba acceso a Issues y al repo privado. Si únicamente puede leer, tendrá que entregar sus cambios como parche o trabajar en un clon con permiso de escritura.

## 6. Flujo de cada lote

Ejemplo para Dot. Muse cambia dot por muse. Sustituyan el número de issue y las rutas por los reales. Antes de cambiar de rama comprueben que no haya cambios locales pendientes.

```powershell
git status -sb
git switch main
git pull --ff-only origin main
git switch -c dot/lote-01
gh issue comment NUMERO --body "Dot inicia lote 01. Reservo estos archivos y claves..."
```

Al terminar, revisen el diff y seleccionen solo archivos propios. Para archivos nuevos usen git add con sus rutas exactas. git add -p permite elegir fragmentos de archivos ya rastreados.

```powershell
git diff
git add -p
git diff --cached --stat
git commit -m "Implementa el piloto de cuentas T con pruebas"
git push -u origin HEAD
gh pr create --draft --base main --title "Dot | Piloto de contabilidad" --body "Incluye fuentes, pruebas y capturas en la descripción. Solicito revisión de Muse."
```

Editar la descripción con resultados reales, ejecutar pruebas y usar `gh pr ready`. Para revisar el PR ajeno, abrir Pull requests → Files changed → Review changes. Fusionar primero la base de Dot y después los cambios que dependan de ella. En la rama de trabajo limpia, usar `git fetch origin` y `git merge origin/main` para integrar lo nuevo. Resolver conflictos con el responsable del archivo y repetir las pruebas. Tras la revisión y comprobaciones, el propietario puede usar Squash and merge. Si se usa ese método, iniciar el siguiente lote en rama nueva desde main actualizado.

## 7. Publicar la web más adelante

Subir los archivos a GitHub guarda el proyecto. El sitio se podrá visitar cuando exista la aplicación y se configure alojamiento. Si el plan admite Pages para ese repositorio y autorizas visibilidad pública, pide a Dot configurar la base de Vite para /apuntes-isc/, usar Settings → Pages → GitHub Actions y un flujo que compile y publique dist únicamente desde main. Verificar el enlace de Pages y recargar una materia directamente. No cambies la privacidad del código para resolver problemas de acceso sin evaluar qué se expondría.

[Guía de GitHub para subir un proyecto](https://docs.github.com/es/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github) · [Comando de creación](https://cli.github.com/manual/gh_repo_create) · [GitHub Pages](https://docs.github.com/es/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
