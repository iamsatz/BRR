# Sketch Workflow with Claude Code

**Author:** Arjun Phlox
**Last updated:** April 2026

A complete guide to programmatically reading, editing, and generating Sketch design files through Claude Code. Covers the file format internals, proven techniques, creative generation strategies, and known limitations.

---

## How Sketch Files Work

Sketch files (`.sketch`) are ZIP archives containing JSON. Claude can unzip, parse, modify, and repack them without Sketch running.

```
file.sketch (ZIP)
├── document.json      # Font refs, page index, shared styles, asset collection
├── meta.json          # Page/artboard name mapping, Sketch version info
├── user.json          # Per-page scroll/zoom state
├── pages/
│   ├── <UUID>.json    # Each page is one JSON file, contains all artboards + layers
│   └── ...
├── images/            # Embedded bitmaps (referenced by SHA hash)
└── fonts/             # Embedded font files (optional)
```

### Key JSON structures

**Layers** — Everything is a layer. Common `_class` values:

| Class | Purpose |
|---|---|
| `artboard` | Top-level frame on a page |
| `group` | Container for child layers (with optional auto-layout) |
| `rectangle` | Vector shape with fills, borders, corner radius |
| `text` | Text layer with attributed string (font, color, line height) |
| `symbolInstance` | Reference to a reusable symbol |
| `shapeGroup` | Compound boolean shape |

**Text layers** use `attributedString` with runs:

```json
{
  "_class": "text",
  "attributedString": {
    "_class": "attributedString",
    "string": "Hello World",
    "attributes": [{
      "_class": "stringAttribute",
      "location": 0,
      "length": 11,
      "attributes": {
        "MSAttributedStringFontAttribute": {
          "_class": "fontDescriptor",
          "attributes": { "name": "AribauGrotesk-Regular", "size": 16 }
        },
        "MSAttributedStringColorAttribute": {
          "_class": "color", "red": 0.04, "green": 0.04, "blue": 0.04, "alpha": 1
        },
        "paragraphStyle": {
          "_class": "paragraphStyle",
          "alignment": 0,
          "maximumLineHeight": 24,
          "minimumLineHeight": 24
        }
      }
    }]
  },
  "textBehaviour": 1
}
```

`textBehaviour`: 0 = auto width, 1 = fixed width (wraps), 2 = auto height.

`alignment`: 0 = left, 1 = center, 2 = right, 3 = justified.

**Auto-layout** (Sketch stacks) lives in `groupLayout`:

```json
{
  "groupLayout": {
    "_class": "MSImmutableFlexGroupLayout",
    "flexDirection": 1,      // 0 = row, 1 = column
    "justifyContent": 0,     // 0 = start, 1 = center, 2 = end, 3 = space-between
    "alignItems": 0,         // 0 = start, 1 = center, 2 = end, 3 = stretch
    "allGuttersGap": 16,     // gap between children
    "paddingTop": 0,
    "paddingRight": 0,
    "paddingBottom": 0,
    "paddingLeft": 0
  }
}
```

Child sizing is set via `layoutInGroup`:

```json
{
  "layoutInGroup": {
    "_class": "MSImmutableLayoutInGroup",
    "horizontalSizing": 2,   // 0 = fixed, 1 = hug contents, 2 = fill container
    "verticalSizing": 0
  }
}
```

Freeform groups (no auto-layout) use `{"_class": "MSImmutableFreeformGroupLayout"}`.

---

## What Claude Can Do

### Read and analyze

- Unzip and parse all JSON files
- Extract the complete type scale (font names, sizes, line heights, letter spacing)
- Extract the color palette from fills, borders, and text colors
- Map artboard dimensions, positions, and names
- Analyze layout structure: nesting, spacing, alignment
- List all fonts referenced in `document.json`
- Cross-reference artboards by name or index with visual screenshots

### Edit existing content

- **Font swapping** — Find-and-replace font families across all text layers in a page or entire file. Handles the `MSAttributedStringFontAttribute` → `attributes.name` path.
- **Spacing standardization** — Modify padding, gaps, and vertical offsets to enforce consistent rhythm.
- **Color changes** — Remap fills, text colors, or border colors globally or selectively.
- **Text content updates** — Change strings in `attributedString` (must update `length` in the attribute run).
- **Layer renaming** — Batch-rename layers for better organization.
- **Adding/removing pages** — Create new page JSON files, register them in `document.json`, `meta.json`, and `user.json`, or remove them.

### Generate new layouts

- Create full artboards from scratch using Python
- Build structured compositions using design tokens (type scale, colors, spacing)
- Generate multiple variations exploring different compositional strategies
- Position layers with freeform absolute coordinates (pixel-precise)
- Create stacked/flex layouts using Sketch's auto-layout JSON

---

## Generation Strategy: What Works vs. What Doesn't

### Generation from tokens works well

Claude's strength is **generating layouts from a defined set of design tokens** — not replicating external designs. The approach:

1. **Extract or define the token set** — type scale, color palette, spacing values, fonts available in the file
2. **Apply compositional principles** — hierarchy, rhythm, contrast, alignment, density
3. **Use absolute positioning** — freeform layout gives pixel-precise control without depending on auto-layout rendering

This works because Claude operates on structural logic (typographic hierarchy, grid math, proportional relationships) rather than visual comparison.

### Replication from reference sites doesn't work well

Attempting to recreate an external website's layout by extracting CSS measurements produces inaccurate results. The reasons:

- **No visual feedback loop** — Claude can extract CSS numbers but cannot see the rendered output to compare and correct
- **CSS values don't capture design intent** — A layout is the product of hundreds of interacting rules, responsive breakpoints, and content-driven decisions. Isolated computed values lose the gestalt.
- **Font substitution changes character** — Swapping typefaces destroys the rhythm and proportions of the original
- **Content dimensions are guesses** — Image aspect ratios, text reflow, and element interactions can't be derived from CSS alone

### The effective creative workflow

Instead of "copy this site," describe intent with words:

| Instead of | Say |
|---|---|
| "Copy maxbatt.com" | "Asymmetric 2-column, generous whitespace, editorial feel" |
| "Match that Figma Blog layout" | "Single column, large display title, dark background, centered content at 800px" |
| "Replicate ItsNiceThat" | "Full-bleed hero, serif body text, colored accent sections" |

**Vary along one axis at a time** to generate meaningfully different options:

| Axis | Range |
|---|---|
| Grid structure | Single column ↔ asymmetric 2-col ↔ strict modular grid ↔ full-bleed sections |
| Type contrast | Oversized display + small body ↔ uniform type scale |
| Density | Airy / generous whitespace ↔ compact / information-rich |
| Alignment | Centered ↔ left-anchored ↔ mixed |
| Tone | Light + open ↔ dark + moody ↔ colored sections |
| Rhythm | Uniform spacing ↔ varied section heights ↔ alternating full/narrow |

**Iterate from what works** — take a successful layout and ask for 3-5 variations that change one or two compositional axes.

---

## Practical Reference

### Minimum viable layer

Every layer needs these properties:

```python
{
    "_class": "rectangle",  # or text, group, artboard, etc.
    "do_objectID": str(uuid.uuid4()).upper(),
    "booleanOperation": -1,
    "isFixedToViewport": False,
    "isFlippedHorizontal": False,
    "isFlippedVertical": False,
    "isLocked": False,
    "isVisible": True,
    "layerListExpandedType": 0,
    "name": "Layer Name",
    "nameIsFixed": True,
    "resizingConstraint": 63,
    "resizingType": 0,
    "rotation": 0,
    "shouldBreakMaskChain": False,
    "exportOptions": {
        "_class": "exportOptions",
        "exportFormats": [],
        "includedLayerIds": [],
        "layerOptions": 0,
        "shouldTrim": False
    },
    "frame": {
        "_class": "rect",
        "constrainProportions": False,
        "x": 0, "y": 0, "width": 100, "height": 100
    },
    "clippingMaskMode": 0,
    "hasClippingMask": False,
    "style": { ... }
}
```

### Registering a new page

Three files must be updated:

1. **`pages/<UUID>.json`** — The page content itself
2. **`document.json`** — Add to the `pages` array:
   ```json
   {"_class": "MSJSONFileReference", "_ref_class": "MSImmutablePage", "_ref": "pages/<UUID>"}
   ```
3. **`meta.json`** — Add to `pagesAndArtboards`:
   ```json
   { "<UUID>": { "name": "Page Name", "artboards": { "<artboard-UUID>": { "name": "Artboard" } } } }
   ```
4. **`user.json`** (optional) — Set initial scroll/zoom:
   ```json
   { "<UUID>": { "scrollOrigin": "{0, 0}", "zoomValue": 0.5 } }
   ```

### Removing a page

Remove the page's entry from all three files (`document.json` pages array, `meta.json` pagesAndArtboards, `user.json`) and delete the page JSON file.

### Repacking the Sketch file

```python
import zipfile, os

with zipfile.ZipFile("output.sketch", 'w', zipfile.ZIP_DEFLATED) as zf:
    for root, dirs, files in os.walk(sketch_dir):
        for file in files:
            file_path = os.path.join(root, file)
            arcname = os.path.relpath(file_path, sketch_dir)
            zf.write(file_path, arcname)
```

### Unicode filename gotcha

Sketch filenames with special characters (smart quotes like `'`) cause shell escaping issues. Workaround: copy the file using a glob pattern first.

```bash
cp ~/Downloads/Arjun*Website*2026.sketch /tmp/sketch-file.sketch
```

---

## Compositional Archetypes

Proven layout strategies that produce good results when generated from tokens:

### Broadsheet
Asymmetric 2-column split (roughly 2:1). Left column carries main content. Right column holds navigation, metadata, dates. All left-aligned. Horizontal rules separate sections. Newspaper editorial feel.

### Gallery Minimal
Single column, everything centered. Maximum whitespace between sections. Full-bleed images break the text rhythm. Sparse text, large display type. Museum/gallery aesthetic.

### Swiss Grid
Strict modular grid (e.g. 6-column with gutters). Everything snaps to column boundaries. Uppercase section labels with wide letter-spacing. Numbered items. Systematic metadata tables with key-value pairs. Structured, rational, information-clear.

### Magazine
Mixed widths throughout. Dark hero section, then alternating wide image + narrow text features and full-width colored accent sections. Centered pull quotes break the rhythm. Editorial magazine feel.

### Dense Dark
Dark background throughout. Compact 4-column card grid. Small type, tight spacing. Numbered project items. Red or accent color used for section labels and status indicators. Data-forward, dashboard-adjacent.

---

## Limitations

- **No visual preview** — Claude cannot render or screenshot the Sketch file. The file must be opened in Sketch to verify.
- **No symbol instantiation** — Creating new symbol instances requires understanding the master symbol's override structure, which is complex and brittle.
- **No image generation** — Image layers are referenced by SHA hash in the `images/` directory. Claude uses solid-color rectangles as placeholders.
- **No gradient/blur/shadow rendering** — These can be written into the JSON but the values are hard to get right without visual feedback.
- **Auto-layout rendering uncertainty** — Flex/stack layouts are written correctly into JSON but may render differently than intended in Sketch. Freeform absolute positioning is more reliable.
- **Font availability** — Generated layouts reference fonts by PostScript name. If the font isn't installed on the machine, Sketch will substitute, breaking the intended typography.
