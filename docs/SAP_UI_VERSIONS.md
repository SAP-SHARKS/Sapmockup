# SAP UI Versions — Design Reference

## Version 1: Classic SAP GUI

**Used in:** SAP ECC, SAP R/3, older SAP ERP systems  
**Renderer approach:** Pure HTML/CSS (no UI5 library)  
**Internal key:** `classic`

### Visual specification
```
Background:      #d4d0c8  (Windows classic gray)
Title bar:       #003399  (SAP blue) with white text
Menu bar:        #d4d0c8 background, black text
Input fields:    white background, 1px sunken border (#808080 top/left, #fff bottom/right)
Required inputs: 2px left border #003399 (blue)
Buttons:         #d4d0c8, raised 3D border (1px #fff top/left, #808080 bottom/right)
ALV header:      #003399 background, white text, bold
ALV rows:        alternating white / #eef2ff
Selected row:    #ccddff
Font:            'Courier New', Courier, monospace — 12px
Title band:      #003399 full-width bar, white bold text
Status bar:      #d4d0c8, thin top border #999, 11px font
Group box:       thin border #999, label above in #003399
Tabstrip active: white background, bold, bottom border removed
Tabstrip inactive: #d4d0c8, thin borders
```

### Window chrome structure (top to bottom)
1. Title bar — blue (#003399), program name left, tcode right, min/max/close buttons
2. Menu bar — Program | Edit | Goto | System | Help (context-dependent)
3. Toolbar row — command field (140px wide) + icon buttons (24×22px)
4. [Content area — floorplan-specific]
5. Status bar — left: messages, right: system info

### Classic-specific components
| Component       | HTML approach                     | Key CSS notes                    |
|-----------------|-----------------------------------|----------------------------------|
| param-input     | `<input>` + optional button       | Courier 12px, sunken border      |
| select-option   | Two `<input>` + "to" label + btn  | Identical styling to param-input |
| checkbox        | Custom div (SAP doesn't use HTML checkbox) | 13×13px box, ✓ character  |
| radio-button    | Custom div with circle            | 13×13px circle, filled dot       |
| pushbutton      | `<div>` with 3D border            | NOT `<button>` — SAP styled div  |
| alv-grid        | CSS grid, fixed column widths     | See ALV section below            |
| tabstrip        | Flex row of tab divs + content    | Active tab has bottom gap trick  |
| group-box       | Div with border + positioned label| fieldset alternative             |
| title-band      | Full-width #003399 div            | Bold white text, 12px            |
| dropdown        | Custom div + popup list           | Courier, border-bottom #999      |
| f4-popup        | Absolute positioned mini-window   | Own title bar, search + ALV      |

### ALV Grid specification
```
Column headers:  #003399 bg, white text, bold, 11px, 3px padding
Row height:      22px
Cell padding:    3px 6px
Row separator:   1px solid #ddd
Odd rows:        #ffffff
Even rows:       #eef2ff
Selected:        #ccddff
Total row:       bold, border-top 2px #003399
Font:            Courier New 11px
Sort icon:       ▲ or ▼ in header (text character)
```

---

## Version 2: SAP Fiori 3 / Quartz

**Used in:** SAP S/4HANA 1909–2022, SAP Fiori apps  
**Renderer approach:** UI5 Web Components v2.x, theme `sap_fiori_3`  
**Internal key:** `fiori3`  
**CDN:**
```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@ui5/webcomponents@2.20.0/dist/bundle.js"></script>
<script type="module" src="https://cdn.jsdelivr.net/npm/@ui5/webcomponents-fiori@2.20.0/dist/bundle.js"></script>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@ui5/webcomponents-base@2.20.0/dist/assets/themes/sap_fiori_3/css_variables.css">
```

### Visual specification
```
Primary blue:    #0070F2 (Fiori 3 brand blue)
Background:      #f7f7f7 (page), #ffffff (cards)
Text primary:    #32363a
Text secondary:  #6a6d70
Border:          #d9d9d9
Focus ring:      2px #0070F2
Button height:   36px (cozy), 28px (compact)
Input height:    36px (cozy), 28px (compact)
Border radius:   4px (inputs, buttons), 8px (cards, panels)
Font:            '72', 'SAP72', Arial, Helvetica, sans-serif
Shell bar height: 44px
```

### Fiori 3 floorplans

**List Report**
```
┌─────────────────────────────────────────┐
│ ShellBar (ui5-shellbar)                 │
├─────────────────────────────────────────┤
│ Filter Bar (ui5-filter-bar)             │
│ [field] [field] [field]  [Go] [Filters] │
├─────────────────────────────────────────┤
│ Table Toolbar                           │
│ Title (N items)          [Create][...]  │
├─────────────────────────────────────────┤
│ Table (ui5-table)                       │
│ Col1 | Col2 | Col3 | Col4 | Col5        │
│ ─────────────────────────────────────── │
│ row  | row  | row  | row  | row         │
└─────────────────────────────────────────┘
```

**Object Page**
```
┌─────────────────────────────────────────┐
│ ShellBar                                │
├─────────────────────────────────────────┤
│ Object Page Header                      │
│ [Avatar] Title          [Edit][Delete]  │
│          Subtitle                       │
│ HeaderInfo: [field] [field] [field]     │
├─────────────────────────────────────────┤
│ AnchorBar: [Section1] [Section2] ...    │
├─────────────────────────────────────────┤
│ Section 1                               │
│   SubSection                            │
│   [form fields / table]                 │
│ Section 2                               │
│   [form fields / table]                 │
└─────────────────────────────────────────┘
```

---

## Version 3: SAP Horizon / Morning Horizon

**Used in:** SAP S/4HANA 2022+, SAP BTP current  
**Renderer approach:** UI5 Web Components v2.x, theme `sap_horizon`  
**Internal key:** `horizon`  
**CDN:** Same as Fiori 3, change theme attribute to `sap_horizon`

### Visual specification (differences from Fiori 3)
```
Primary blue:    #0064D9 (slightly deeper)
Background:      #f5f6f7 (page), #ffffff (cards)
Border radius:   8px (inputs, buttons) — MORE rounded than Fiori 3
Shadow:          0 1px 4px rgba(0,0,0,.1) on cards
Shell bar:       Taller, 48px, rounded search field
Button:          More rounded, pill-shaped for some types
Fonts:           72 variable font (supports weight axis)
Focus ring:      Thicker, 3px, with offset
```

### Key differences from Fiori 3 (for renderers)
1. `data-ui5-theme="sap_horizon"` on `<body>` — all UI5 components auto-update
2. More whitespace — increase padding values by ~20%
3. Cards have subtle shadows, not just borders
4. The ShellBar has a different visual weight (thicker, more prominent)
5. Inputs are more rounded (8px radius vs 4px)

---

## SAP Icon Font

### Loading
```html
<!-- Icons are loaded automatically with the UI5 webcomponents bundle -->
<!-- For Classic GUI, use text characters or simple CSS shapes -->
```

### Key icons for SAP mockups
```
sap-icon://save            → floppy disk (F5/save)
sap-icon://back            → back arrow
sap-icon://search          → magnifier
sap-icon://create          → plus
sap-icon://edit            → pencil
sap-icon://delete          → trash
sap-icon://filter          → funnel
sap-icon://download        → download arrow
sap-icon://excel-attachment → Excel
sap-icon://pdf-attachment  → PDF
sap-icon://refresh         → refresh circle
sap-icon://settings        → gear
sap-icon://home            → house
sap-icon://person-placeholder → person silhouette
sap-icon://message-error   → red X circle
sap-icon://message-success → green check circle
sap-icon://message-warning → yellow triangle
sap-icon://message-information → blue i circle
```

---

## Form Factors

| Factor  | Row height | Font size | Padding | Used when       |
|---------|-----------|-----------|---------|-----------------|
| Cozy    | 44px      | 14px      | 12px    | Tablet / touch  |
| Compact | 28px      | 12px      | 4px     | Desktop (common)|

Default for mockup tool: **Compact** (matches what most SAP users see on desktop)
Allow user to toggle per project.
