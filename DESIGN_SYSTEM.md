# Design System

## Identity and content rules

Brand label: `LET'S KLIK AQIQAH.ID`. It does not confirm a registered institution or website domain. SIDQAVEN is the development agency and must not appear as business owner. Logo, legal identity, contact data, service area, policies, catalog, prices, bank details, and testimonials remain configurable until confirmed.

## Visual foundations

Use the requested palette as restrained tokens: emerald `#123C32`, forest `#172923`, champagne gold `#D1AD70`, ivory `#F6F1E7`, white `#FFFFFF`, and accessible neutrals. Gold is an accent, not small text on ivory/white. Validate WCAG AA contrast and adjust supporting shades as needed.

Use an elegant serif for prominent headings and Plus Jakarta Sans for body/UI. Use optimized local/approved font loading with system fallbacks. Keep admin typography compact and public service pages more editorial.

## CSS and component conventions

- CSS Modules per component/page plus a small global token stylesheet. No Tailwind.
- Shared primitives: button/link, field/select/checkbox, dialog, table, status indicator, toast, skeleton, and empty/error states.
- Use Lucide icons when approved; icon-only actions need accessible labels and tooltips. Do not rely on color alone for order/payment states.
- Use semantic elements, visible `:focus-visible`, disabled/busy states, associated error text, keyboard-operable dialogs, and live-region announcements where useful.
- Components own presentation; pricing/authorization remain in API services.

## Layout and behavior

- Mobile-first breakpoints; verify smartphones, tablets, laptop, and wide desktop for navigation, tables, forms, dialogs, and checkout.
- Public pages prioritize clear service navigation, truthful product data, accessible contact paths, and usable conversion flows without fabricated claims. Admin prioritizes scanning, filters, tables, clear states, and task completion.
- Catalog imagery must depict the configured offering or be identified as illustrative demo content. No unrelated stock imagery or images implying unconfirmed products.
- Motion is subtle and optional; respect `prefers-reduced-motion`. Avoid slowing checkout or operational tasks.
- Include loading, empty, validation, network failure, permission denied, and success states. Ensure text wraps on narrow screens.

## Bilingual content

All interface copy belongs in localized message resources. Indonesian is default; English must be complete before presented as supported. Localize date, number, currency, validation, metadata, and status labels. Product/category translations are content data. Set `<html lang>` correctly and preserve route on language change where a translation exists.

## Design QA

Browser-check public navigation, product detail/options, cart, checkout, payment instructions/upload, tracking, and admin review tables at mobile and desktop widths. Check contrast, keyboard access, focus, reduced motion, locale text expansion, image loading/crops, overflow, and empty/error states. Visual QA is required in addition to compilation.
