---
name: Atmosphere Glass
colors:
  surface: '#111317'
  surface-dim: '#111317'
  surface-bright: '#37393e'
  surface-container-lowest: '#0c0e12'
  surface-container-low: '#1a1c20'
  surface-container: '#1e2024'
  surface-container-high: '#282a2e'
  surface-container-highest: '#333539'
  on-surface: '#e2e2e8'
  on-surface-variant: '#d5c4ab'
  inverse-surface: '#e2e2e8'
  inverse-on-surface: '#2f3035'
  outline: '#9e8f78'
  outline-variant: '#514532'
  surface-tint: '#ffba20'
  primary: '#ffdca1'
  on-primary: '#412d00'
  primary-container: '#ffb800'
  on-primary-container: '#6b4c00'
  inverse-primary: '#7c5800'
  secondary: '#a2c9ff'
  on-secondary: '#00315b'
  secondary-container: '#0093fe'
  on-secondary-container: '#002b50'
  tertiary: '#e0e1e1'
  on-tertiary: '#2f3131'
  tertiary-container: '#c4c5c5'
  on-tertiary-container: '#505252'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#ffdea8'
  primary-fixed-dim: '#ffba20'
  on-primary-fixed: '#271900'
  on-primary-fixed-variant: '#5e4200'
  secondary-fixed: '#d3e4ff'
  secondary-fixed-dim: '#a2c9ff'
  on-secondary-fixed: '#001c38'
  on-secondary-fixed-variant: '#004881'
  tertiary-fixed: '#e2e2e2'
  tertiary-fixed-dim: '#c6c6c7'
  on-tertiary-fixed: '#1a1c1c'
  on-tertiary-fixed-variant: '#454747'
  background: '#111317'
  on-background: '#e2e2e8'
  surface-variant: '#333539'
typography:
  display-hero:
    fontFamily: Inter
    fontSize: 96px
    fontWeight: '300'
    lineHeight: 100px
    letterSpacing: -0.04em
  headline-lg:
    fontFamily: Inter
    fontSize: 40px
    fontWeight: '500'
    lineHeight: 48px
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
  title-md:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '500'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  margin-page: 40px
  gutter-grid: 24px
  padding-card: 24px
  stack-sm: 8px
  stack-md: 16px
  stack-lg: 32px
---

## Brand & Style
The design system focuses on a hyper-modern, immersive weather experience. It leverages **Glassmorphism** to create a sense of depth and atmospheric layers, mimicking the natural world through digital surfaces. The target audience values precision and aesthetic elegance.

The visual language is defined by semi-transparent panels, subtle background blurs, and high-contrast typography that remains legible against dynamic backdrops. The emotional response is one of calm, clarity, and sophistication—transforming raw meteorological data into a cinematic dashboard.

## Colors
The palette is rooted in deep, matte neutrals: **Charcoal (#0F1115)** for the core canvas and a muted **Navy (#161B22)** for secondary surfaces.

Accent colors are functional and represent weather states:
- **Amber (#FFB800):** Used for sunshine, heat, and lightning alerts.
- **Soft Blue (#0094FF):** Used for precipitation, humidity, and cool temperatures.
- **White (#FFFFFF):** Used for snow, cloud coverage, and primary text.
- **Glass Effects:** Use white at low opacities (4-12%) for panel fills and borders to simulate light refracting through glass.

## Typography
**Inter** is the sole typeface, utilized for its mathematical precision and exceptional legibility at small sizes. 

- **Hierarchy:** Use light weights for large hero temperatures to emphasize a clean, "thin-air" feel. 
- **Contrast:** Labels use high weight (600) and uppercase styling to provide immediate structural clarity against the translucent backgrounds.
- **Readability:** On mobile, display sizes are significantly reduced and weights are increased slightly to maintain visual impact on smaller screens.

## Layout & Spacing
The layout follows a **fluid grid** model with a "safe-zone" fixed margin of 40px for desktop.

- **Desktop:** 12-column grid. Main weather visualization spans 8 columns, while the 7-day forecast occupies a 4-column glass sidebar.
- **Tablet:** 8-column grid. Sidebar transitions to a horizontal scroll or bottom sheet.
- **Mobile:** Single column. Elements are stacked vertically with increased padding to allow the background weather effects to bleed through the gaps.
- **Rhythm:** Spacing follows an 8px base unit. All internal card padding is set to 24px to ensure data doesn't feel cramped.

## Elevation & Depth
Depth is achieved through layering and blur, not traditional drop shadows.

- **Surface Layer:** The background is a dark gradient or a dynamic weather visual (e.g., drifting clouds).
- **Glass Layer:** Primary containers use a `backdrop-filter: blur(20px)` with a 1px solid border at 12% white opacity. This creates a "frosted" look.
- **Floating Elements:** Weather icons and hero text should have no container, appearing to float above the glass panels to create a three-dimensional effect.
- **Inner Glow:** Use a subtle top-left inner highlight on glass panels to simulate a single light source hitting the "edge" of the glass.

## Shapes
This design system uses a **Rounded** shape language to soften the technical nature of the data.

- **Panels:** Use `rounded-xl` (1.5rem / 24px) for all primary dashboard cards and glass containers.
- **Small Elements:** Buttons and tags use `rounded-lg` (1rem / 16px).
- **Interactive States:** Focus states and selection indicators use pill-shaped (full radius) markers to stand out against the geometric layout.

## Components
- **Glass Cards:** The core container. Must feature a subtle linear gradient fill (top-left to bottom-right) and a high blur radius.
- **Weather Icons:** Monolinear, 2px stroke weight. Icons should be oversized and occasionally "break" the bounds of their container for a dynamic feel.
- **Metric Chips:** Small, semi-transparent pills used for wind speed, humidity, and UV index.
- **Forecast List:** Vertical rows with 1px divider lines at 5% opacity. The "Active" day is highlighted with a vertical accent bar using the primary weather color (e.g., Amber for a sunny day).
- **Timeline Graph:** A smooth, curved vector line representing temperature fluctuations, featuring a soft outer glow in the primary accent color.
- **Search/Location Input:** A ghost-style input with a magnifying glass icon, utilizing a blur effect when focused to maintain the glass aesthetic.