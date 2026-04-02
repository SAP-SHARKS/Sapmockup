# Slot Schema — AI Interview Output & Component Filling

## SpecJSON — Full Schema

This is the contract between interviewAgent (produces) and slotFillerAgent (consumes).

```typescript
interface SpecJSON {
  // Meta
  title: string                    // "Vendor Payment Analysis Report"
  tcode_suggested: string          // "ZFI_VEND_RPT"
  program_name: string             // "ZRFP_VENDOR_PAYMENT"
  version: string                  // schema version "1.0"
  created_at: string               // ISO timestamp

  // Classification
  development_type: "report" | "transaction" | "enhancement" | "interface" | "form"
  output_format: "alv" | "pdf" | "dialog" | "fiori_app" | "background" | "smartform"
  sap_version: "ecc" | "s4hana" | "btp"
  ui_version: "classic" | "fiori3" | "horizon"  // derived from sap_version
  floorplan: string                // derived from output_format + ui_version

  // Data layer
  primary_tables: string[]         // ["REGUH", "REGUP", "LFB1"]
  custom_tables: string[]          // ["ZVENDOR_BANK"]
  joins: JoinDef[]                 // how tables connect

  // Selection screen (classic) or Filter Bar (fiori)
  selection_fields: SelectionField[]

  // Output definition
  output_columns: OutputColumn[]   // for reports/ALV
  tabs: TabDef[]                   // for dialog transactions
  form_sections: FormSection[]     // for object pages

  // Business logic
  business_rules: string[]         // plain English rules
  validations: ValidationDef[]     // field-level validations
  auth_objects: string[]           // ["F_BKPF_BUK", "M_BEST_BSA"]

  // Context
  user_group: string               // "finance" | "logistics" | "hr" | "basis"
  run_frequency: string            // "online" | "batch" | "scheduled"
  requestor: string                // from interview
  raw_requirement: string          // original plain-English requirement
  open_questions: string[]         // things still unclear
}

interface SelectionField {
  label: string                    // "Company code"
  sap_table: string                // "REGUH"
  sap_field: string                // "BUKRS"
  abap_name: string                // "s_bukrs" (selection screen variable)
  type: "param" | "select-option" // PARAMETERS vs SELECT-OPTIONS
  data_type: "char" | "date" | "amount" | "quantity" | "boolean"
  required: boolean
  has_f4: boolean                  // has matchcode / value help
  f4_source: string                // table or search help name
  default_value: string
  length: number                   // field length for input box sizing
}

interface OutputColumn {
  header: string                   // "Vendor name"
  sap_table: string                // "LFB1"
  sap_field: string                // "NAME1"
  abap_field: string               // "wa_output-name1"
  width: string                    // "160px"
  align: "left" | "right" | "center"
  format: "text" | "currency" | "date" | "quantity" | "boolean" | "status"
  has_hotspot: boolean             // clickable cell → navigation
  is_sortable: boolean
  is_filterable: boolean
  total_row: boolean               // include in sum row
}

interface TabDef {
  label: string                    // "General data"
  icon: string                     // sap-icon://doctor (optional)
  fields: SelectionField[]         // fields in this tab
  is_default: boolean
}

interface FormSection {
  title: string                    // "Header Information"
  type: "header" | "section" | "subsection"
  fields: SelectionField[]
  is_editable: boolean
}

interface JoinDef {
  from_table: string               // "REGUH"
  to_table: string                 // "LFB1"
  on_fields: string[]              // ["LIFNR", "BUKRS"]
  join_type: "inner" | "left"
}

interface ValidationDef {
  field: string                    // abap_name of field
  rule: string                     // "must be non-zero"
  error_message: string            // "Please enter a valid amount"
  severity: "error" | "warning" | "information"
}
```

---

## Floorplan Derivation Rules

The slotFillerAgent uses this logic to pick the floorplan:

```typescript
function deriveFloorplan(spec: SpecJSON): string {
  const { development_type, output_format, ui_version } = spec

  if (ui_version === "classic") {
    if (output_format === "alv")       return "SelectionScreen+ALV"
    if (output_format === "dialog")    return "DialogTransaction"
    if (output_format === "pdf")       return "SelectionScreen+PDF"
    return "SelectionScreen+ALV"       // default classic
  }

  if (ui_version === "fiori3" || ui_version === "horizon") {
    if (output_format === "alv")       return "ListReport"
    if (development_type === "transaction") return "ObjectPage"
    if (output_format === "dialog")    return "ObjectPage"
    return "ListReport"                // default fiori
  }
}
```

---

## Component Mapping Rules

How slotFillerAgent maps SpecJSON fields to canvas components:

### Selection fields → Classic components
```typescript
function mapSelectionField(field: SelectionField, version: UIVersion): CanvasComponent {
  if (version === "classic") {
    if (field.type === "select-option") {
      return {
        type: "select-option",
        slots: {
          label: field.label,
          valueFrom: field.default_value || "",
          valueTo: "",
          tooltip: `${field.sap_table}-${field.sap_field}`
        },
        props: {
          required: field.required,
          hasArrow: true,
          labelWidth: "140px"
        }
      }
    } else {
      return {
        type: "param-input",
        slots: {
          label: field.label,
          placeholder: `e.g. ${field.default_value || "..."}`,
          value: field.default_value || "",
          tooltip: `${field.sap_table}-${field.sap_field}`
        },
        props: {
          required: field.required,
          hasF4: field.has_f4,
          width: field.data_type === "date" ? "100px" 
               : field.length <= 4 ? "60px" 
               : field.length <= 10 ? "100px" : "200px",
          labelWidth: "140px"
        }
      }
    }
  }

  if (version === "fiori3" || version === "horizon") {
    if (field.data_type === "date") {
      return {
        type: "ui5-date-picker",
        slots: { label: field.label, value: field.default_value || "" },
        props: { required: field.required }
      }
    }
    if (field.has_f4) {
      // Fiori uses ui5-input with value help icon
      return {
        type: "ui5-input",
        slots: { label: field.label, placeholder: field.label, icon: "sap-icon://value-help" },
        props: { required: field.required }
      }
    }
    return {
      type: "ui5-input",
      slots: { label: field.label, placeholder: `Enter ${field.label.toLowerCase()}` },
      props: { required: field.required }
    }
  }
}
```

### Output columns → ALV grid (classic) or ui5-table (fiori)
```typescript
function mapOutputColumns(columns: OutputColumn[], version: UIVersion): CanvasComponent {
  if (version === "classic") {
    return {
      type: "alv-grid",
      slots: {
        columns: JSON.stringify(columns.map(c => ({
          header: c.header,
          width: c.width,
          align: c.align,
          format: c.format
        }))),
        sampleRows: "4",
        totalRow: columns.some(c => c.total_row) ? "true" : "false",
        statusCol: String(columns.findIndex(c => c.format === "status") + 1 || "")
      },
      props: {
        hasExcel: true,
        hasFilter: true,
        hasSum: columns.some(c => c.total_row),
        striped: true
      }
    }
  }

  if (version === "fiori3" || version === "horizon") {
    return {
      type: "ui5-table",
      slots: {
        title: "Results",
        columns: JSON.stringify(columns.map(c => ({
          name: c.header,
          minWidth: c.width.replace("px","")
        }))),
        sampleRows: "4"
      },
      props: {
        mode: "None",
        stickyHeader: true
      }
    }
  }
}
```

### Tabs → tabstrip
```typescript
function mapTabs(tabs: TabDef[], version: UIVersion): CanvasComponent {
  if (version === "classic") {
    return {
      type: "classic-tabstrip",
      slots: {
        tabs: JSON.stringify(tabs.map((t, i) => ({
          label: t.label,
          active: t.is_default || i === 0
        })))
      },
      props: {}
    }
  } else {
    return {
      type: "ui5-tab-container",
      slots: {
        tabs: JSON.stringify(tabs.map((t, i) => ({
          text: t.label,
          icon: t.icon || "",
          selected: t.is_default || i === 0
        })))
      },
      props: {}
    }
  }
}
```

---

## Layout algorithm

After mapping all components, slotFillerAgent positions them on the canvas:

```typescript
// Classic Selection Screen layout
// Stack fields vertically in content region
// Start at y=10, x=0 (region-relative)
// Increment y by component.size.h + 8 (gap) for each field

// ALV Grid always goes at bottom of canvas below selection screen
// Full width of content region

// Fiori List Report layout
// Filter fields go in FilterBar region (auto-managed by ui5-filter-bar)
// Table goes in content region
// Buttons go in toolbar region

// Fiori Object Page layout  
// Header fields (3-4) go in header section
// Remaining fields distributed across sections (max 4 fields per section)
// Table (if any) gets its own section
```
