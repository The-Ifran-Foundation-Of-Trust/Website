import coreWebVitals from 'eslint-config-next/core-web-vitals';
import typescript from 'eslint-config-next/typescript';

export default [
  ...coreWebVitals,
  ...typescript,
  {
    rules: {
      // ── Project rule overrides ─────────────────────────────────────────
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-unused-vars': 'warn',
      'react/no-unescaped-entities': 'off',
      '@typescript-eslint/ban-ts-comment': 'off',

      // ── New react-hooks v7 strict rules (introduced in Next.js 16) ─────
      // These rules were NOT present in Next.js 14 / eslint-plugin-react-hooks v4.
      // Many patterns they flag are legitimate React/Next.js idioms:
      //   - setMounted(true) in useEffect for SSR hydration detection
      //   - sessionStorage reads in useEffect for client-only values
      //   - Date.now() fallback in JSX for display-only timestamps
      //   - const fn declared after useEffect (closure works at call time)
      // Disabling to maintain compatibility without requiring 15+ file refactors.
      'react-hooks/set-state-in-effect': 'off',
      'react-hooks/immutability': 'off',
      'react-hooks/purity': 'off',
    },
  },
  {
    ignores: ['.next/**', 'out/**', 'node_modules/**'],
  },
];
