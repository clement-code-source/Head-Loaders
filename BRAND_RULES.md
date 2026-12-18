# Headloaders brand rules

Source: `Headloaders Brand Identity.pdf` (18 pages). Page numbers refer to the PDF's actual pages.

- **[PDF p.N]**: stated or shown in the PDF. Do not break it.
- **[Web]**: the PDF doesn't cover it. This is our rule for applying the brand to a website, and it can be changed with the owner's approval.

If a design request conflicts with a [PDF] rule, stop and ask before going ahead.

## 1. Colour

### Allowed colours [PDF p.9]

| Name | Hex | Token | Role |
|---|---|---|---|
| Headloader Orange | `#FF8A00` | `--hl-orange` | Primary: accent |
| Headloader Black | `#000000` | `--hl-black` | Primary: base |
| Headloader White | `#FFFFFF` | `--hl-white` | Primary: support |
| Charcoal | `#1A1A1A` | `--hl-charcoal` | Secondary |
| Grey | `#6B6B6B` | `--hl-grey` | Secondary |
| Light Grey | `#E5E5E5` | `--hl-light-grey` | Secondary |
| Cream | `#FFF3E0` | `--hl-cream` | Secondary |

### Rules

- **C1.** Use only these seven colours. No other hues, tints or near-matches. [PDF p.9]
- **C2.** Use the written hex codes. Never pick colours from the PDF's pictures, because they are slightly off (its orange samples as `#FE8902`). [Web]
- **C3.** Aim for 60% black, 30% orange, 10% white across a page. Black is always the base. [PDF p.9]
- **C4.** Secondary colours support layouts and highlights. They never replace the primary three. [PDF p.9]
- **C5.** Write each hex code once, as a token. Everywhere else, use the token. [Web]
- **C6.** Transparency is allowed only on palette colours, for glows, patterns, borders and overlays. [Web]
- **C7.** Gradients may only fade orange into black, as a soft corner glow. [PDF p.11]
- **C8.** Use flat `#FF8A00` for call-to-action panels. The yellow-orange blend on p.17 uses a colour that isn't in the palette. [Web]

### Readable colour pairs [Web]

Normal text needs a contrast of at least 4.5:1. Large text (24px and up, or bold from 18.66px) and icons need 3:1.

| Background | Text allowed | Never use for text |
|---|---|---|
| Black | White (21:1), Cream (19.2:1), Light Grey (16.7:1), Orange (8.9:1) | Charcoal. Grey (3.9:1) is for large text only |
| Charcoal | White (17.4:1), Cream (15.9:1), Light Grey (13.8:1), Orange (7.4:1) | Black. Grey (3.3:1) is for large text only |
| Orange | Black (8.9:1), Charcoal (7.4:1) | **White (2.4:1)**, Grey, Light Grey, Cream |
| White or Cream | Black, Charcoal, Grey | **Orange (2.4:1 or less)**, Light Grey |

- **C9.** Text and icons on orange are black, as on p.17. Never white.
- **C10.** Orange text only goes on black or charcoal. The official logo on white is the one exception.

## 2. Typography

| Use | Font | Weight | Source |
|---|---|---|---|
| Headlines | Montserrat | Bold 700 | [PDF p.10] |
| Subheadlines, highlights | Montserrat | Medium 500 | [PDF p.10] |
| Body, descriptions, long text | Inter | Regular 400 | [PDF p.10] |
| Card titles, step numbers | Montserrat | Bold 700 | [PDF p.15, 16] |
| Buttons, navigation, form labels | Inter | SemiBold 600 | [Web] |

- **T1.** Use only Montserrat and Inter. [PDF p.10]
- **T2.** Montserrat weights: 400, 500, 600, 700, 800. Inter weights: 300, 400, 500, 600, 700. [PDF p.10]
- **T3.** Montserrat is for headlines, titles and key messages. Never set paragraphs in it. [PDF p.10]
- **T4.** Headlines are two-tone: white first, orange for the key words, as in "Build Brands That **Stand Out.**" [PDF p.10]
- **T5.** Section headlines are short and in title case, and usually end in a full stop: "Our Services." [PDF p.4–17]
- **T6.** Put a short, solid orange bar under each section headline, aligned left. [PDF p.1–18]
- **T7.** Wide-spaced capitals are only for small labels, like "BRAND IDENTITY MANUAL". [PDF p.1]
- **T8.** Text is left-aligned by default. Short text in icon cards may be centred. [PDF p.5]
- **T9.** Fallback for both fonts is `sans-serif`. Host the font files with the site. [Web]

Sizes [Web], since the PDF gives none:

| Level | Size | Line height |
|---|---|---|
| H1 | `clamp(2.5rem, 6vw, 5rem)` | 1.05 |
| H2 | `clamp(2rem, 4vw, 3.5rem)` | 1.1 |
| H3 | `1.375rem` | 1.25 |
| Subheadline | `1.25rem` | 1.4 |
| Body | `1.0625rem` | 1.6 |
| Small (minimum) | `0.875rem` | 1.5 |

The owner asked for smaller text in the hero: H1 `clamp(2.125rem, 4.4vw, 3.75rem)`, subheadline `1.125rem`, body and email `0.9375rem`, buttons `0.875rem`.

The owner asked for a very small caption under the character in the contact section ("One of the founders"): `0.6875rem` in wide-spaced capitals, below the usual small minimum.

## 3. Logo

| Background | Version [PDF p.8] |
|---|---|
| Black or charcoal | Primary: white and orange |
| White or cream | Black and orange |
| Orange | All black |

- **L1.** Use only these three versions. [PDF p.8]
- **L2.** On screen, the full logo is never narrower than **120px**. In print, 30mm. [PDF p.8]
- **L3.** Keep clear space "X" on all sides. The PDF doesn't define X; in its drawing, X is a little under half the symbol's height. Use **half the symbol's height**. [PDF p.8, size is Web]
- **L4.** Never stretch, recolour, rotate or fade the logo, or place it where contrast is low. [PDF p.8]
- **L5.** Never retype the logo in a font or redraw it. Use the original artwork file. [Web]
- **L6.** The symbol alone is only for small square spots such as the browser tab icon. [Web]
- **L7.** The name is one word with one capital: **Headloaders**. The full name is **Headloaders Media Productions**. [PDF p.3]

## 4. Shapes, icons and lines

- **S1.** The signature graphic is the concentric arcs from the logo, cropped by a page edge or corner. [PDF p.1–18]
- **S2.** Large arcs run white, orange, orange from outside to centre, with black gaps. At most one large set per screen. [PDF p.2, Web]
- **S3.** The background pattern is the same arcs in charcoal on black. It must stay subtle behind text. [PDF p.11, 15]
- **S4.** Allowed shapes: rounded rectangles, quarter circles and quarter rings, filled or outlined. [PDF p.11]
- **S5.** Cards are black with a thin white or light grey outline and rounded corners. Use a 1px line and `24px` radius (`16px` for icon tiles). [PDF p.15, sizes are Web]
- **S6.** Icons are orange outlines with rounded ends and one consistent line thickness. On orange, they are black. Never mix icon styles or use emoji as icons. [PDF p.11, 17]
  - Exception approved by the owner: icons in the website's Our USP section are white, with cream card titles and labels.
- **S7.** Three line styles only: thick orange bar, thin white line, dashed white line. [PDF p.11]
- **S8.** The headline bar is about 7 times as wide as it is tall: `56px × 8px`, or `32px × 6px` in cards. Square ends. [PDF p.9, 15, sizes are Web]
- **S9.** Processes use numbered steps (01, 02) joined by an orange line, with white-ringed orange dots. [PDF p.14, 17]
- **S10.** Allowed textures: orange corner glow, fine dark grain, dark diagonal bands. One per section. [PDF p.11, Web]

## 5. Photography

The PDF has no written photo rules. These follow the pictures it uses.

- **P1.** Use dark scenes with warm orange light and strong contrast. [PDF p.3, 12]
- **P2.** Show creative work: cameras, editing, studios, teams, finished branding. [PDF p.3, 12, 13]
- **P3.** Photos have rounded corners and a thin orange, white or light grey outline. [PDF p.3, 12, 13]
- **P4.** Colours inside photos are exempt from C1, but cool or pastel images don't fit. [Web]
- **P5.** Put a black overlay behind any text on a photo so it meets the contrast rules. [Web]

## 6. Interaction [Web]

- **I1.** Main button: orange with black text. Second button: white outline with white text on black.
- **I2.** Hover and pressed states use palette colours only.
- **I3.** Keyboard focus is always visible: a 3px orange outline on dark, black on orange or light backgrounds.
- **I4.** Form errors use an icon and clear words, not red. Red isn't in the palette.
- **I5.** Keep motion short and simple, and turn it off for people who ask for reduced motion.

## 7. Voice and approved facts

- **V1.** Write in a clear, confident and friendly way, with short sentences. [PDF p.3–17]
- **V2.** Use British spelling, as in "colour". The PDF is mixed ("Strategize", "analyze"), so leave its step names as they are. [Web]
- **V3.** Never invent clients, results, testimonials, awards or numbers. [Web]

| Fact | Value | Source |
|---|---|---|
| Positioning | A full-service creative agency that brings together strategy, design, media and production to build brands that stand out. | p.5 |
| Promise | Complete Branding — Online & Offline | p.5 |
| Values | Creativity, Collaboration, Consistency, Growth | p.4 |
| Areas | Kerala, India and the UAE | p.4 |
| Process | Discover, Strategize, Create, Review, Execute, Grow | p.14 |
| Phone | +91 95679 47333 | p.18 |
| Email | hello@headloaders.in | p.18 |
| Website | www.headloaders.in | p.18 |
| Instagram | @headloaders.inc | p.18 |

The phone number and email on the p.12 business card are placeholders. Don't use them.

## 8. Tokens

Copy this block as it is. It is the only place hex codes may appear, apart from the logo files.

```css
:root {
  --hl-orange: #FF8A00;
  --hl-black: #000000;
  --hl-white: #FFFFFF;
  --hl-charcoal: #1A1A1A;
  --hl-grey: #6B6B6B;
  --hl-light-grey: #E5E5E5;
  --hl-cream: #FFF3E0;

  --hl-font-heading: "Montserrat", sans-serif;
  --hl-font-body: "Inter", sans-serif;

  --hl-radius-card: 24px;
  --hl-radius-tile: 16px;
  --hl-logo-min-width: 120px;
}
```

## 9. Check before finishing any page

- [ ] Every colour comes from a token, with no stray hex, `rgb()`, `hsl()` or named colours
- [ ] The page reads as mostly black, then orange, then a little white
- [ ] No white text on orange, and no orange text on white or cream
- [ ] Only Montserrat and Inter load, in the allowed weights
- [ ] Headlines are two-tone with the orange bar below
- [ ] The logo is the right version, at least 120px wide, with clear space and no changes
- [ ] Icons share one outline style
- [ ] All facts and contact details match section 7
- [ ] All of this holds on both phone and desktop

## 10. Open questions for the owner

1. **Service list:** p.6 shows eight services and p.15 shows six different ones. Which is right for the website?
2. **Yellow:** p.13 calls the office theme "Yellow, Black & White", but yellow isn't in the palette. These rules leave it out.
3. **Logo files:** the PDF only contains the logo as part of flat page images. The website needs the original SVG or AI files.
4. **Stacked logo:** p.12 shows the symbol above the name on the ID card, uniform and mug, but p.8 doesn't list that layout as approved. These rules don't allow it on the website.
5. **Missing sections:** the contents page lists photography rules and general do's and don'ts, but the PDF doesn't include them. Is there a longer version?
