# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

SISB Backoffice System - A Vue 3 backoffice application for managing school operations including tuition, after-school programs (ECA/EAS), camps, events, trips, invoices, and email notifications.

## Development Commands

```bash
# Start development server (runs on port 3002)
npm run dev

# Type-check and build for production
npm run build

# Preview production build
npm run preview
```

## Technology Stack

- **Framework**: Vue 3 (Composition API with `<script setup>`)
- **Build Tool**: Vite
- **Type System**: TypeScript
- **State Management**: Pinia (Composition Stores)
- **Routing**: Vue Router 4
- **Internationalization**: Vue I18n (default locale: Thai)
- **Styling**: Tailwind CSS with custom HSL-based design tokens
- **UI Components**: Radix Vue (headless components) + custom styled components
- **Icons**: Lucide Vue Next
- **Charts**: Chart.js + Vue ChartJS
- **HTTP Client**: Axios
- **Utilities**:
  - `@vueuse/core` for Vue composables
  - `class-variance-authority` for component variants
  - `clsx` + `tailwind-merge` (via `cn()` utility in `src/lib/utils.ts`)

## Architecture

### State Management

Three Pinia stores provide global state:

1. **Branch Store** (`src/stores/branch.ts`):
   - Manages branch/location selection across the application
   - Initialized in `main.ts` with hardcoded locations: `['PU', 'SV', 'TB', 'CM', 'NB', 'RY']`
   - Provides `selectedBranch` and `branchOptions` for branch filtering

2. **Academic Year Store** (`src/stores/academicYear.ts`):
   - Manages academic years and terms (3 terms per year)
   - Each term has start/end dates and payment deadlines
   - Provides `currentYear` computed property that auto-detects current academic year

3. **Global Store** (`src/stores/global.ts`):
   - Manages `screenLoading` state for full-screen loading indicators

### Routing Structure

Single-page application with lazy-loaded routes organized by feature modules:

- **Tuition**: Dashboard, term settings, payment history, invoices
- **ECA/EAS** (After School Programs): Dashboard, settings, course quota, payments, receipts
- **Camps**: Dashboard, settings, import, management, payment reports, receipts
- **Event/Exam** (Summer Activities): Dashboard, import, management, payment reports, receipts
- **Trip** (Field Trips): Dashboard, management, payment reports, receipts
- **Invoice**: Invoice management, credit notes
- **Email**: Debt reminders, email jobs
- **Users**: User management

All routes are wrapped in `AppLayout` which provides the sidebar navigation and header.

### Layout System

**AppLayout** (`src/layouts/AppLayout.vue`) is the main application shell:
- Collapsible sidebar with grouped navigation menu (8 feature groups)
- All menu groups expanded by default
- Top header with:
  - Sidebar toggle
  - Back button (for sub-pages)
  - Page title (auto-derived from route)
  - Branch selector dropdown
  - Language switcher (TH/EN)
- Menu items use i18n keys for labels (format: `menu.*` or `sidebar.*`)

### Component Organization

- **Views**: Feature-specific pages in `src/views/[feature]/`
- **UI Components**: Reusable components in `src/components/ui/`
- **Layouts**: Application shells in `src/layouts/`

### Internationalization

- **Default locale**: Thai (`th`)
- **Fallback**: English (`en`)
- **Translation files**: `src/locales/[lang]/index.ts`
- Use `t()` function from `vue-i18n` for all user-facing text
- Common patterns:
  - `t('menu.*')` for navigation labels
  - `t('sidebar.*')` for group headers
  - `t('common.*')` for shared UI elements
  - `t('app.*')` for application metadata

### Styling System

Custom design system built on Tailwind CSS with HSL-based CSS variables:

- Theme colors defined in `src/assets/themes/globals.css` as CSS custom properties
- Tailwind config (`tailwind.config.ts`) references these variables
- Custom sidebar color palette for navigation UI
- Use `cn()` utility from `src/lib/utils.ts` for conditional class merging

### Path Aliases

- `@/` maps to `src/` (configured in `vite.config.ts`)
- Use absolute imports: `import Component from '@/components/ui/Component.vue'`

## Development Guidelines

### Adding New Routes

1. Create view component in appropriate `src/views/[feature]/` directory
2. Add lazy import in `src/router/index.ts`
3. Add route definition under `AppLayout` children
4. Update menu definition in `AppLayout.vue` if adding to sidebar
5. Add translation keys for menu labels in both `src/locales/en/` and `src/locales/th/`

### Creating UI Components

- Follow Vue 3 Composition API with `<script setup>` syntax
- Use TypeScript for type safety
- Leverage Radix Vue for accessible headless components
- Style with Tailwind utility classes
- Use `cn()` utility for conditional classes
- Import icons from `lucide-vue-next`

### Working with Stores

- Use Pinia Composition Stores (not Options Stores)
- Define stores in `src/stores/[name].ts`
- Access stores in components: `const store = useStoreName()`
- Call `use()` after creating Pinia instance (see `main.ts`)

### Branch-Specific Features

Many features require branch filtering. Use `useBranchStore()` to:
- Get current selection: `branchStore.selectedBranch`
- Get all branches: `branchStore.locations`
- Filter data based on branch before display

### Academic Year/Term Features

Use `useAcademicYearStore()` for term-based features:
- Access all years: `store.academicYears`
- Get current year: `store.currentYear`
- Year options for dropdowns: `store.yearOptions`
