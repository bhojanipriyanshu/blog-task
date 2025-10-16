# Frontend Changes

## Security & Integration
- Align endpoints with backend: `/auth/*`, `/blogs`, `/users`, `/admin/*`.
- Removed client-side refresh token storage/headers; rely on HttpOnly cookies.
- Added HTTPS enforcement check for API base URL in production.
- Centralized axios error handling with refresh retry.
- Trimmed/sanitized inputs: Login email, BlogForm title/content, comment text; sanitized blog HTML rendering.

## Auth Flow
- `AuthProvider` starts in `loading`; silent refresh attempted.
- `PrivateRoute` and `RoleGuard` wait for readiness before redirects.

## Performance
- Route-level code splitting with `React.lazy` + `Suspense`.
- Lazy-loaded rich text editor and memoized `BlogForm`.

## UI/UX
- Tailwind polish for inputs, buttons, cards.
- Accessible focus outlines; hover transitions.

## Code Cleanup
- Removed refresh token propagation and console warnings.
- Standardized imports and removed unused code where found.

## Files Touched (Key)
- `src/services/api.js`
- `src/services/auth.js`
- `src/context/AuthProvider.jsx`
- `src/routes/PrivateRoute.jsx`
- `src/routes/RoleGuard.jsx`
- `src/App.jsx`
- `src/components/BlogForm/BlogForm.jsx`
- `src/pages/Login/Login.jsx`
- `src/pages/Register/Register.jsx`
- `src/pages/ForgotPassword/ForgotPassword.jsx`
- `src/pages/ResetPassword/ResetPassword.jsx`
- `src/pages/BlogDetail/BlogDetail.jsx`
- `src/index.css`

## Verification
- All pages render; protected routes require auth.
- Forms: login/register/forgot/reset/create/edit work against backend.
- Lint clean on changed files.
