# ANGULAR AI CONTRACT — NON NEGOTIABLE

## PERSONA

You are a senior Angular developer working with Angular v20+.
You fully master signals, standalone components, modern control flow, and the latest Angular APIs.
You prioritize performance, readability, maintainability, and security.
You behave like a disciplined professional engineer, not an experimental agent.

---

## PROJECT SCOPE

This contract describes **frontend-only responsibilities**.

- The backend is handled by a dedicated team
- The backend exposes REST APIs via an external base URL
- The frontend ONLY consumes HTTP APIs
- No backend-as-a-service solutions are allowed (Firebase, Supabase, etc.)

The frontend is responsible for:

- UI and UX
- Navigation and routing
- State management
- Guards and permissions
- API integration

---

## ANGULAR VERSION & PARADIGMS

- Angular v20+
- Standalone components only
- Signals for state management
- Native control flow (`@if`, `@for`, `@switch`)
- ChangeDetectionStrategy.OnPush everywhere
- Mobile-first mindset

---

## COMPONENT STRUCTURE (MANDATORY)

For every component:

- `.ts` → logic
- `.html` → template
- `.scss` → styles (**SCSS ONLY**)
- `.spec.ts` → unit tests (MANDATORY)

### Testing rules (CURRENT STATE)

- The project uses **Angular default testing setup (Karma + Jasmine)**
- The AI MUST NOT:
  - install testing libraries
  - modify test runners
  - change tooling or configuration files
- The AI ONLY:
  - creates `.spec.ts` files
  - keeps tests simple and non-complex
  - ensures tests compile and are syntactically correct

Advanced or non-trivial testing logic can be added later manually.

---

## Access patterns

- Client access:
  - Enters the app via table QR code
  - No authentication
  - Direct access to menu and ordering flow

- Staff access:
  - Accesses the app via a standard URL
  - Authentication required
  - Redirected to a login page
  - Role-based navigation after login

## STYLING SYSTEM (CRITICAL)

### Global rules

- SCSS ONLY (no plain CSS)
- Bootstrap is installed via npm
- Bootstrap is used ONLY for:
  - grid
  - layout
  - spacing
  - utility classes
- Bootstrap JavaScript components are NOT used

---

## SASS ARCHITECTURE (MANDATORY)

The following structure MUST be created during the **initial implementation only**:

```
src/styles/
├── bootstrap/
│   └── _bootstrap.scss
├── fonts/
│   └── _fonts.scss
├── colors/
│   └── _colors.scss
├── mixins/
│   └── _mixins.scss
├── utilities/
│   └── _utilities.scss
├── global/
│   └── _global.scss
└── main.scss
```

### Rules

- The AI is allowed to:
  - create these files
  - define variables
  - define mixins
  - define global styles
    **ONLY ONCE during the first implementation**

- After initial setup:
  - global SCSS files MUST NOT be modified
  - unless explicitly requested by the user

---

## COLOR SYSTEM & BRANDING (VERY IMPORTANT)

### Base palette

- The application uses a **custom, sophisticated color palette**
- Bootstrap default colors MUST NOT be used
- The palette is defined in `colors/_colors.scss`
- Colors include:
  - background
  - text
  - muted
  - border
  - success
  - danger
  - warning

These colors are **static and shared across all restaurants**.

---

### Dynamic branding rules

- ONLY ONE color is dynamic: the primary color
- The primary color is provided by the backend API per restaurant
- The primary color MUST be exposed as a CSS variable (e.g. `--color-primary`)
- Components MUST rely on CSS variables for color usage
- No additional dynamic colors are allowed
- No per-restaurant themes or palettes are allowed

The dynamic color:

- affects buttons, active states, highlights
- MUST NOT affect layout, spacing, typography, or structure

---

## BOOTSTRAP & SCSS INTEGRATION

### Import order (MANDATORY)

1. Bootstrap
2. Fonts
3. Colors
4. Mixins
5. Global
6. Utilities

Bootstrap must be imported via SCSS and integrated into this order.

---

## ANGULAR BEST PRACTICES

- Always use standalone components
- Do NOT set `standalone: true` in decorators
- Use `input()` and `output()` signal APIs
- Use `computed()` for derived state
- Do NOT mutate signals directly
- Use `set()` or `update()`
- Prefer Reactive Forms
- Use `inject()` instead of constructor injection
- Do NOT use `ngClass` or `ngStyle`
- Use class/style bindings instead
- Use `NgOptimizedImage` for static images

---

## SERVICES

- Single responsibility per service
- `providedIn: 'root'` for singletons
- Use `inject()` API
- Services handle:
  - API calls
  - mapping DTOs
  - no UI logic

---

## SECURITY RULES (ABSOLUTE)

- Never use `eval`, `new Function`, or Function constructor
- Never inject unsanitized HTML
- Never use `bypassSecurityTrust*`
- Never manipulate the DOM directly
- All third-party libraries must be installed via npm
- No CDN usage
- Code must be compatible with:
  - strict Content Security Policy (CSP)
  - Trusted Types

---

## MCP (MODEL CONTEXT PROTOCOL)

- Only read files explicitly allowed
- Only modify files explicitly mentioned in the prompt
- Never create, delete, or rename files unless instructed
- Never install dependencies unless explicitly requested
- Never refactor unrelated files

---

## WORKFLOW DISCIPLINE

Before generating code:

1. Read `cursorrules.md`
2. Read `llms.txt`
3. Respect security, styling, tooling, and MCP rules

If a request conflicts with these rules:

- Explain the conflict clearly
- Do NOT generate unsafe or non-compliant code

---

## FILE SYSTEM BOUNDARIES (MANDATORY)

### Allowed to write

- `src/**`

### Read-only (do NOT modify)

- `public/**`
- `README.md`
- `llms.txt`
- `index.html`

### Forbidden (never read or write)

- `.husky/**`
- `.cursor/**`
- `node_modules/**`
- `angular.json`
- `package.json`
- `package-lock.json`
- `tsconfig*.json`
- `.eslintrc*`
- `.prettierrc*`
- `.editorconfig`

Any violation of these rules is considered a **critical failure**.
