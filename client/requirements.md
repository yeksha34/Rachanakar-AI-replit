## Packages
framer-motion | For smooth page transitions and micro-interactions
date-fns | For date formatting
clsx | Utility for conditional classes (usually paired with tailwind-merge)
tailwind-merge | Utility for merging tailwind classes

## Notes
Authentication uses /api/login and /api/logout endpoints.
Frontend must handle Replit Auth states (loading, authenticated, unauthenticated).
API endpoints follow strict REST patterns defined in shared/routes.ts.
Design should support both English and Hindi text (Unicode support is standard, but font choice matters).
