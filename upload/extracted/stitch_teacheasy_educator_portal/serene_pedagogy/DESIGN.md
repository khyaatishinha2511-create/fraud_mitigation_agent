---
name: Serene Pedagogy
colors:
  surface: '#f8f9ff'
  surface-dim: '#d1dbec'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eef4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dfe9fa'
  surface-container-highest: '#d9e3f4'
  on-surface: '#121c28'
  on-surface-variant: '#3e4945'
  inverse-surface: '#27313e'
  inverse-on-surface: '#eaf1ff'
  outline: '#6e7975'
  outline-variant: '#bec9c4'
  surface-tint: '#006b59'
  primary: '#005344'
  on-primary: '#ffffff'
  primary-container: '#006d5b'
  on-primary-container: '#96ebd5'
  inverse-primary: '#81d6c0'
  secondary: '#1b6b4f'
  on-secondary: '#ffffff'
  secondary-container: '#a6f2cf'
  on-secondary-container: '#247155'
  tertiary: '#3e4b49'
  on-tertiary: '#ffffff'
  tertiary-container: '#566361'
  on-tertiary-container: '#d1dfdc'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#9df3dc'
  primary-fixed-dim: '#81d6c0'
  on-primary-fixed: '#00201a'
  on-primary-fixed-variant: '#005143'
  secondary-fixed: '#a6f2cf'
  secondary-fixed-dim: '#8bd6b4'
  on-secondary-fixed: '#002115'
  on-secondary-fixed-variant: '#00513a'
  tertiary-fixed: '#d7e5e2'
  tertiary-fixed-dim: '#bcc9c7'
  on-tertiary-fixed: '#121e1c'
  on-tertiary-fixed-variant: '#3d4947'
  background: '#f8f9ff'
  on-background: '#121c28'
  surface-variant: '#d9e3f4'
typography:
  headline-lg:
    fontFamily: Manrope
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
  headline-md:
    fontFamily: Manrope
    fontSize: 22px
    fontWeight: '600'
    lineHeight: 28px
  headline-sm:
    fontFamily: Manrope
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
  body-lg:
    fontFamily: Work Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Work Sans
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Work Sans
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.05em
  pin-key:
    fontFamily: Manrope
    fontSize: 24px
    fontWeight: '400'
    lineHeight: 32px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  margin-page: 1.25rem
  gutter-grid: 1rem
  stack-sm: 0.5rem
  stack-md: 1rem
  stack-lg: 1.5rem
---

## Brand & Style
The design system is built to reduce the cognitive load on educators. It leverages a **Corporate / Modern** style infused with **Minimalism** to create a focused, high-utility environment. The brand personality is dependable, nurturing, and organized, aiming to evoke a sense of "calm control" amidst the typical chaos of a classroom setting. 

Visual clarity is prioritized through generous whitespace, a strictly governed color palette, and subtle depth indicators that distinguish interactive layers from static content.

## Colors
The palette is derived from nature-inspired tones to promote focus.
- **Primary (Teal):** Used for key actions, brand identity, and active states. It provides high contrast against light backgrounds.
- **Secondary (Soft Mint):** Used for highlight containers, success states, and large-format decorative elements.
- **Tertiary (Ice Mint):** The primary background and surface color, providing a softer alternative to pure white.
- **Neutral (Slate):** Used for body text and secondary icons to maintain legibility without the harshness of pure black.

Success, Error, and Warning states should use semantically adjusted versions of these tones (e.g., a muted red for errors) to maintain the "soft" visual profile.

## Typography
The system uses **Manrope** for headings to provide a modern, geometric structure that feels professional. **Work Sans** is utilized for body text and labels due to its exceptional legibility at small sizes, which is critical for dense student lists and data entry.

On mobile devices, headlines scale down to ensure they do not consume excessive vertical space, maintaining the "content-first" hierarchy.

## Layout & Spacing
This design system employs a **Fluid Grid** model optimized for mobile-first interaction. 
- **Margins:** A consistent 20px (1.25rem) side margin is applied to all main screens.
- **Grid:** A 4-column layout for mobile is used, where cards and buttons typically span the full width or 2 columns for "Quick Action" buttons.
- **Rhythm:** Spacing follows an 8px (0.5rem) base unit. Elements are grouped using tight spacing (8px) for related items and wider spacing (16-24px) for distinct sections.

## Elevation & Depth
Depth is expressed through **Tonal Layers** and **Low-contrast outlines**. 
- **Backgrounds:** Use the Tertiary color (#E6F4F1) for the page base.
- **Surface Level 1 (Cards):** Pure white backgrounds with a subtle 1px border (#D1FAE5) to define boundaries without heavy shadows.
- **Surface Level 2 (Modals/Pop-ups):** Use a soft ambient shadow (Blur 20px, 10% opacity of Primary color) to lift the element above the interface.
- **Active States:** Subtle inner shadows or a slight darkening of the mint secondary color indicate "pressed" states.

## Shapes
The shape language is consistently "Rounded" to soften the professional tone. 
- **Standard UI (Inputs, Cards):** Use a 0.5rem (8px) radius.
- **Primary Buttons & PIN Keys:** Use a 0.75rem (12px) radius for a friendlier, more tactile feel.
- **Avatar/Icons:** Use circular (pill) clipping for student profiles to differentiate people from data.

## Components
- **PIN Pad:** Keys should be 1:1 aspect ratio tiles with `headline-md` centered. Use the white surface with a thin mint border. The "Delete" and "Submit" icons use the Primary Teal.
- **Card-Based Navigation:** Use the secondary mint background for top-level navigation cards. Icons are centered in a darker teal circle for high contrast.
- **Search Bars:** Full-width containers with `0.5rem` roundedness. Include a leading search icon and a trailing "Filter" icon for class management.
- **Modal Pop-ups:** Anchored to the bottom of the screen on mobile. Top handle for dismissal. Inputs inside modals use the "floating label" style to save vertical space.
- **List Items (Students/Classes):** High-density rows. Left-aligned avatar or class icon, followed by primary name (`body-lg`) and secondary status label (`label-md`). Include a trailing chevron or "More" icon.
- **Action Buttons:** Primary buttons use a solid Teal background with white text. Secondary buttons use a mint background with teal text.