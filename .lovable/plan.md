

# Dukaan — Minimal E-Commerce UI

## 1. Splash Screen / Loader Animation
- Full-screen white background with the Dukaan shop logo centered
- The logo's shop doors animate open (left door slides left, right door slides right) using CSS keyframes
- After ~2 seconds, the splash screen fades out to reveal the home page
- Only plays on initial load (controlled via React state)

## 2. Dukaan Logo as SVG
- Recreate the Dukaan storefront logo as an inline SVG component (shop sign, awning, doors, windows, "Dukaan" text)
- This allows animating the door elements independently for the splash screen
- The uploaded image will also be copied into the project for use in the footer

## 3. Home Page Layout
- **Header**: Minimal bar with a centered search input (placeholder text, no functionality). No nav links, no icons — just the search bar
- **Main Content**: Empty spacious area acting as a placeholder for future product grids. Subtle dashed border or light background to indicate the content zone
- **Color theme**: Black, white, and grays only — derived from the logo

## 4. Footer
- Dark/black background footer with the Dukaan logo centered (white version)
- Three flat monochrome buttons below: **Home**, **Wishlist**, **Cart**
- Buttons are UI-only, no routing or functionality
- Responsive — stacks nicely on mobile

## 5. Responsive Design
- Mobile-first layout that works on all screen sizes
- Search bar and footer buttons adapt to smaller screens

