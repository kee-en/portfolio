---
name: Developer portfolio
description: A technical field-manual portfolio for software, cloud, and DevOps work
colors:
  paper: "#f3f1e8"
  ink: "#111411"
  blueprint: "#1748d1"
  signal: "#d7ff38"
  line: "rgba(17, 20, 17, 0.24)"
  muted: "#5f625c"
  white: "#ffffff"
  deploy-text: "#e8ebdf"
  portrait-tint: "#b4c3fa"
  contact-copy: "#d8e0ff"
  image-placeholder: "#d8dcdf"
  error: "#b3261e"
  signal-soft: "rgba(215, 255, 56, 0.35)"
  signal-wash: "rgba(215, 255, 56, 0.18)"
  white-quiet: "rgba(255, 255, 255, 0.18)"
  white-rule: "rgba(255, 255, 255, 0.65)"
  ink-shadow: "rgba(17, 20, 17, 0.18)"
---

# Developer portfolio design system

## Direction

The portfolio is a technical field manual rather than a generic dark terminal page. Warm paper, blueprint blue, signal green, black typography, hard rules, and restrained deployment-log details communicate an engineer who spans software and operations.

## Composition

- The first viewport pairs an oversized name and role with a candid portrait and current-status log.
- Content follows a direct evidence path: profile, project dossiers, stack inventory, experience, and contact.
- Project rows expand in place so visitors can inspect screenshots without leaving the page.
- Strong section spacing and one-pixel rules create rhythm without card-heavy layouts.

## Typography

- `DM Sans` carries navigation, body copy, controls, and data.
- `Newsreader` adds a measured editorial voice to introductions, role labels, project descriptions, and job titles.
- Consolas is limited to authentic deployment-log information.

## Colors

- **Paper** is the primary reading surface.
- **Ink** carries text and structural elements.
- **Blueprint** identifies navigation, project media, and contact surfaces.
- **Signal** marks live state and high-emphasis interaction.
- **Muted** supports secondary copy without replacing the ink-led hierarchy.
- **Deploy text**, **portrait tint**, **contact copy**, and **image placeholder** support specific presentation roles.
- **Error** is reserved for failed data states.

## Interaction

- Primary links use direct language and visible arrows.
- Project details expand in place with clear `aria-expanded` state.
- Navigation collapses into an accessible mobile menu.
- Focus indicators remain visible, and motion is disabled for reduced-motion preferences.
