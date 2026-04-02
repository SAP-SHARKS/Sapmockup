/**
 * Component Registry
 * Single source of truth for all draggable SAP components.
 * Each entry defines the component's metadata, default slots, and default props.
 */

export type UIVersion = "classic" | "fiori3" | "horizon" | "horizon-dark"

export interface ComponentMeta {
  type: string
  label: string                        // Display name in palette
  category: string                     // Palette group
  versions: UIVersion[]                // Which UI versions support this
  defaultSlots: Record<string, string>
  defaultProps: Record<string, unknown>
  defaultSize: { w: number; h: number }
  icon: string                         // emoji or sap-icon name
  description: string
}

export const COMPONENT_REGISTRY: ComponentMeta[] = [
  // ──────────────────────────────────────────────
  // CLASSIC SAP GUI
  // ──────────────────────────────────────────────
  {
    type: "param-input",
    label: "Parameter input",
    category: "Input fields",
    versions: ["classic"],
    defaultSlots: { label: "Field label", placeholder: "", value: "", tooltip: "" },
    defaultProps: { required: false, hasF4: false, disabled: false, width: "100px", labelWidth: "140px" },
    defaultSize: { w: 320, h: 28 },
    icon: "▭",
    description: "PARAMETERS field — single value input",
  },
  {
    type: "select-option",
    label: "Select-option (range)",
    category: "Input fields",
    versions: ["classic"],
    defaultSlots: { label: "Date range", valueFrom: "", valueTo: "", tooltip: "" },
    defaultProps: { required: false, hasArrow: true, labelWidth: "140px" },
    defaultSize: { w: 400, h: 28 },
    icon: "◫",
    description: "SELECT-OPTIONS — from/to range with multi-value support",
  },
  {
    type: "classic-dropdown",
    label: "Dropdown / listbox",
    category: "Input fields",
    versions: ["classic"],
    defaultSlots: { label: "Select option", options: "Option 1,Option 2,Option 3", selected: "Option 1", tooltip: "" },
    defaultProps: { required: false, labelWidth: "140px" },
    defaultSize: { w: 300, h: 28 },
    icon: "▾",
    description: "SAP dropdown / select field",
  },
  {
    type: "classic-checkbox",
    label: "Checkbox",
    category: "Selection",
    versions: ["classic"],
    defaultSlots: { label: "Enable option", tooltip: "" },
    defaultProps: { checked: false, disabled: false },
    defaultSize: { w: 220, h: 22 },
    icon: "☑",
    description: "SAP-style checkbox",
  },
  {
    type: "classic-radio-button",
    label: "Radio button",
    category: "Selection",
    versions: ["classic"],
    defaultSlots: { label: "Option A", groupName: "group1", tooltip: "" },
    defaultProps: { selected: false, disabled: false },
    defaultSize: { w: 160, h: 22 },
    icon: "◉",
    description: "SAP-style radio button",
  },
  {
    type: "classic-pushbutton",
    label: "Pushbutton",
    category: "Actions",
    versions: ["classic"],
    defaultSlots: { label: "Execute", icon: "", tooltip: "" },
    defaultProps: { type: "default", disabled: false, linkTo: "" },
    defaultSize: { w: 100, h: 26 },
    icon: "□",
    description: "SAP 3D-style button",
  },
  {
    type: "alv-grid",
    label: "ALV grid",
    category: "Output",
    versions: ["classic"],
    defaultSlots: {
      title: "Results",
      columns: JSON.stringify([
        { header: "Column 1", width: "120px", align: "left", format: "text" },
        { header: "Column 2", width: "100px", align: "left", format: "text" },
        { header: "Amount",   width: "100px", align: "right", format: "currency" },
        { header: "Status",   width: "80px",  align: "left", format: "status" },
      ]),
      sampleRows: "4",
      totalRow: "false",
      statusCol: "",
    },
    defaultProps: { hasExcel: true, hasPrint: true, hasFilter: true, hasSum: false, striped: true },
    defaultSize: { w: 680, h: 280 },
    icon: "▤",
    description: "ALV grid output table — most common SAP report output",
  },
  {
    type: "classic-tabstrip",
    label: "Tab strip",
    category: "Layout",
    versions: ["classic"],
    defaultSlots: {
      tabs: JSON.stringify([
        { label: "General", active: true },
        { label: "Details" },
        { label: "Address" },
      ]),
    },
    defaultProps: {},
    defaultSize: { w: 500, h: 320 },
    icon: "⊟",
    description: "Tabbed container for grouping fields",
  },
  {
    type: "classic-group-box",
    label: "Group box",
    category: "Layout",
    versions: ["classic"],
    defaultSlots: { label: "Group title" },
    defaultProps: { collapsible: false },
    defaultSize: { w: 400, h: 120 },
    icon: "▭",
    description: "Labelled rectangular frame",
  },
  {
    type: "classic-title-band",
    label: "Title band",
    category: "Layout",
    versions: ["classic"],
    defaultSlots: { title: "Screen title", subtitle: "" },
    defaultProps: {},
    defaultSize: { w: 640, h: 28 },
    icon: "━",
    description: "Full-width blue title header",
  },
  {
    type: "classic-text",
    label: "Text label",
    category: "Display",
    versions: ["classic"],
    defaultSlots: { text: "Label text", color: "#000000" },
    defaultProps: { bold: false, size: "12px" },
    defaultSize: { w: 200, h: 20 },
    icon: "T",
    description: "Display-only text",
  },
  {
    type: "classic-statusbar",
    label: "Status bar",
    category: "Display",
    versions: ["classic"],
    defaultSlots: { message: "", sysInfo: "Program | System" },
    defaultProps: {},
    defaultSize: { w: 640, h: 22 },
    icon: "─",
    description: "Bottom status bar",
  },
  {
    type: "classic-f4-popup",
    label: "F4 value help popup",
    category: "Popups",
    versions: ["classic"],
    defaultSlots: {
      title: "Value help",
      searchLabel: "Search",
      columns: JSON.stringify([
        { header: "Key",  width: "80px" },
        { header: "Description", width: "200px" },
      ]),
      sampleRows: "4",
    },
    defaultProps: { hasSearch: true },
    defaultSize: { w: 380, h: 260 },
    icon: "⊡",
    description: "Matchcode / F4 value help popup",
  },

  // ──────────────────────────────────────────────
  // FIORI 3 + HORIZON (same components, theme differs)
  // ──────────────────────────────────────────────
  {
    type: "ui5-input",
    label: "Input field",
    category: "Input",
    versions: ["fiori3", "horizon"],
    defaultSlots: { label: "Field label", placeholder: "Enter value", value: "", icon: "" },
    defaultProps: { required: false, disabled: false, readonly: false, type: "Text", showClearIcon: false, width: "100%" },
    defaultSize: { w: 240, h: 56 },
    icon: "▭",
    description: "Fiori text input field",
  },
  {
    type: "ui5-select",
    label: "Select / dropdown",
    category: "Input",
    versions: ["fiori3", "horizon"],
    defaultSlots: { label: "Select option", options: "Option 1,Option 2,Option 3", selected: "Option 1" },
    defaultProps: { required: false, disabled: false, width: "100%" },
    defaultSize: { w: 240, h: 56 },
    icon: "▾",
    description: "Fiori dropdown select",
  },
  {
    type: "ui5-date-picker",
    label: "Date picker",
    category: "Input",
    versions: ["fiori3", "horizon"],
    defaultSlots: { label: "Date", value: "", placeholder: "MMM D, YYYY" },
    defaultProps: { required: false, disabled: false },
    defaultSize: { w: 240, h: 56 },
    icon: "📅",
    description: "Fiori date picker with calendar popup",
  },
  {
    type: "ui5-text-area",
    label: "Text area",
    category: "Input",
    versions: ["fiori3", "horizon"],
    defaultSlots: { label: "Notes", placeholder: "Enter text...", value: "" },
    defaultProps: { required: false, disabled: false, rows: "4", growing: false },
    defaultSize: { w: 360, h: 120 },
    icon: "≡",
    description: "Multi-line text input",
  },
  {
    type: "ui5-checkbox",
    label: "Checkbox",
    category: "Selection",
    versions: ["fiori3", "horizon"],
    defaultSlots: { text: "Enable option", tooltip: "" },
    defaultProps: { checked: false, disabled: false, indeterminate: false },
    defaultSize: { w: 220, h: 36 },
    icon: "☑",
    description: "Fiori checkbox",
  },
  {
    type: "ui5-radio-button",
    label: "Radio button",
    category: "Selection",
    versions: ["fiori3", "horizon"],
    defaultSlots: { text: "Option", name: "group1" },
    defaultProps: { checked: false, disabled: false },
    defaultSize: { w: 180, h: 36 },
    icon: "◉",
    description: "Fiori radio button",
  },
  {
    type: "ui5-button",
    label: "Button",
    category: "Actions",
    versions: ["fiori3", "horizon"],
    defaultSlots: { text: "Click me", icon: "", tooltip: "" },
    defaultProps: { design: "Default", disabled: false, iconEnd: false, linkTo: "" },
    defaultSize: { w: 120, h: 36 },
    icon: "⬚",
    description: "Fiori button (Default / Emphasized / Positive / Negative)",
  },
  {
    type: "ui5-table",
    label: "Table",
    category: "Data",
    versions: ["fiori3", "horizon"],
    defaultSlots: {
      title: "Items",
      columns: JSON.stringify([
        { name: "Column 1", minWidth: "100" },
        { name: "Column 2", minWidth: "100" },
        { name: "Amount",   minWidth: "100" },
        { name: "Status",   minWidth: "80"  },
      ]),
      sampleRows: "4",
      noDataText: "No items found",
    },
    defaultProps: { mode: "None", growing: false, stickyHeader: true },
    defaultSize: { w: 680, h: 300 },
    icon: "▤",
    description: "Fiori responsive table",
  },
  {
    type: "ui5-panel",
    label: "Panel",
    category: "Layout",
    versions: ["fiori3", "horizon"],
    defaultSlots: { headerText: "Panel title" },
    defaultProps: { collapsed: false, fixed: false },
    defaultSize: { w: 600, h: 200 },
    icon: "⊟",
    description: "Collapsible content panel",
  },
  {
    type: "ui5-tab-container",
    label: "Tab container",
    category: "Layout",
    versions: ["fiori3", "horizon"],
    defaultSlots: {
      tabs: JSON.stringify([
        { text: "General", icon: "", selected: true },
        { text: "Details" },
        { text: "Notes"   },
      ]),
    },
    defaultProps: { tabLayout: "Standard", showOverflow: true },
    defaultSize: { w: 600, h: 320 },
    icon: "⊟",
    description: "Fiori tab container",
  },
  {
    type: "ui5-dialog",
    label: "Dialog",
    category: "Layout",
    versions: ["fiori3", "horizon"],
    defaultSlots: { headerText: "Dialog title", bodyText: "Dialog content", confirmLabel: "OK", cancelLabel: "Cancel" },
    defaultProps: { state: "None", draggable: false },
    defaultSize: { w: 400, h: 240 },
    icon: "⊡",
    description: "Modal dialog box",
  },
  {
    type: "ui5-badge",
    label: "Badge / status",
    category: "Display",
    versions: ["fiori3", "horizon"],
    defaultSlots: { text: "Active", icon: "" },
    defaultProps: { colorScheme: "8" },
    defaultSize: { w: 80, h: 28 },
    icon: "●",
    description: "Status badge / pill",
  },
  {
    type: "ui5-shellbar",
    label: "Shell bar",
    category: "Navigation",
    versions: ["fiori3", "horizon"],
    defaultSlots: { primaryTitle: "Application", secondaryTitle: "", logoSrc: "" },
    defaultProps: { showNotifications: false, showProductSwitch: false },
    defaultSize: { w: 800, h: 44 },
    icon: "━",
    description: "Top application navigation bar",
  },
  {
    type: "ui5-wizard",
    label: "Wizard",
    category: "Navigation",
    versions: ["fiori3", "horizon"],
    defaultSlots: {
      steps: JSON.stringify([
        { titleText: "Step 1", subtitleText: "Details", selected: true },
        { titleText: "Step 2", subtitleText: "Review" },
        { titleText: "Step 3", subtitleText: "Confirm" },
      ]),
    },
    defaultProps: { contentLayout: "SingleStep" },
    defaultSize: { w: 700, h: 400 },
    icon: "⋯",
    description: "Step-by-step guided wizard",
  },
  {
    type: "ui5-multi-combobox",
    label: "Multi-ComboBox",
    category: "Input",
    versions: ["fiori3", "horizon"],
    defaultSlots: { label: "Select options", options: "Option 1,Option 2,Option 3", selected: "Option 1" },
    defaultProps: { disabled: false, readonly: false, width: "100%" },
    defaultSize: { w: 240, h: 56 },
    icon: "▾",
    description: "Allows selection of multiple predefined items.",
  },
  {
    type: "ui5-switch",
    label: "Switch",
    category: "Selection",
    versions: ["fiori3", "horizon"],
    defaultSlots: { textOn: "ON", textOff: "OFF", label: "Toggle option" },
    defaultProps: { checked: false, disabled: false, design: "Textual" },
    defaultSize: { w: 100, h: 36 },
    icon: "⭙",
    description: "Toggle switch for binary settings.",
  },
  {
    type: "ui5-segmented-button",
    label: "Segmented Button",
    category: "Actions",
    versions: ["fiori3", "horizon"],
    defaultSlots: { segments: JSON.stringify([{ text: "Map", pressed: true }, { text: "Satellite" }, { text: "Terrain" }]) },
    defaultProps: { disabled: false },
    defaultSize: { w: 280, h: 44 },
    icon: "◫",
    description: "A group of mutually exclusive buttons.",
  },
  {
    type: "ui5-message-strip",
    label: "Message Strip",
    category: "Display",
    versions: ["fiori3", "horizon"],
    defaultSlots: { text: "Information message." },
    defaultProps: { design: "Information", hideCloseButton: false, hideIcon: false },
    defaultSize: { w: 500, h: 44 },
    icon: "ℹ",
    description: "An inline message banner (Info/Success/Warning/Error).",
  },
  {
    type: "ui5-busy-indicator",
    label: "Busy Indicator",
    category: "Display",
    versions: ["fiori3", "horizon"],
    defaultSlots: { text: "Loading..." },
    defaultProps: { active: true, size: "Medium", delay: 1000 },
    defaultSize: { w: 100, h: 80 },
    icon: "⌛",
    description: "Visual indicator for ongoing loading processes.",
  },
]

/** Get components filtered by UI version */
export function getComponentsByVersion(version: UIVersion): ComponentMeta[] {
  const checkVersion = version === "horizon-dark" ? "horizon" : version
  return COMPONENT_REGISTRY.filter(c => c.versions.includes(checkVersion as any))
}

/** Get components grouped by category for a given version */
export function getComponentsByCategory(version: UIVersion): Record<string, ComponentMeta[]> {
  const components = getComponentsByVersion(version)
  return components.reduce((acc, c) => {
    if (!acc[c.category]) acc[c.category] = []
    acc[c.category].push(c)
    return acc
  }, {} as Record<string, ComponentMeta[]>)
}

/** Look up a single component by type */
export function getComponentMeta(type: string): ComponentMeta | undefined {
  return COMPONENT_REGISTRY.find(c => c.type === type)
}
