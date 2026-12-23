# SportBook web client

Use npm ci, npm test and npm run dev in this folder. The development API defaults to http://localhost:3003/api. Production uses /api on the same origin. See [project setup](../README.md) for database configuration, the container build and the release checklist.

- src/components contains player screens and the facility editor.
- src/admin contains administrator screens and schedule tools.
- src/features contains Redux Toolkit slices and API session handling.
- src/components/team.json supplies the About page and contributor details.
- src/tests/project.test.jsx contains the seven interaction tests.
