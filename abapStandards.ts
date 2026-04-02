/**
 * ABAP Standards Router
 *
 * Picks the correct ABAP standards document and injects it into
 * every code generation prompt based on the user's selected SAP version.
 *
 * Called by specAgent.ts before any ABAP generation prompt is sent.
 */

export type SAPVersion = "ecc" | "s4hana" | "btp"

// ─────────────────────────────────────────────────────────────────────
// Standards content — embedded directly so no file I/O needed at runtime
// The backend reads the actual .md files; this module provides the
// routing logic and prompt-injection helpers.
// ─────────────────────────────────────────────────────────────────────

export interface ABAPContext {
  sapVersion: SAPVersion
  developmentType: "report" | "transaction" | "enhancement" | "interface" | "form"
  primaryTables: string[]
  hasCustomTables: boolean
  outputFormat: string
}

/**
 * Returns the file path of the correct standards document
 * for injection into the backend prompt.
 */
export function getStandardsDocPath(version: SAPVersion): string {
  switch (version) {
    case "ecc":
      return "docs/ABAP_STANDARDS_ECC.md"
    case "s4hana":
    case "btp":
      return "docs/ABAP_STANDARDS_S4HANA.md"
    default:
      return "docs/ABAP_STANDARDS_ECC.md"
  }
}

/**
 * Returns human-readable label for UI display
 */
export function getVersionLabel(version: SAPVersion): string {
  const labels: Record<SAPVersion, string> = {
    ecc:    "SAP ECC 6.0",
    s4hana: "SAP S/4HANA",
    btp:    "SAP BTP / S/4HANA Cloud",
  }
  return labels[version] ?? version
}

/**
 * Builds the ABAP generation system prompt prefix.
 * This is prepended to every ABAP code generation request.
 * The backend reads the actual standards doc content and inserts it.
 */
export function buildABAPSystemPrompt(version: SAPVersion): string {
  const versionLabel = getVersionLabel(version)
  const docPath = getStandardsDocPath(version)

  return `You are a senior SAP ABAP developer with 15+ years of experience 
writing production-grade code for ${versionLabel} systems.

CRITICAL: Before writing any code, read and internalize the standards 
document at ${docPath}. Every rule in that document is mandatory.
Do not deviate from the naming conventions, performance patterns, 
or structural requirements it defines.

Your code will be reviewed by an experienced ABAP developer before 
transport. Write code that a senior developer would be proud to sign off on.
Do not write tutorial-quality or textbook code. Write production code.

When you are uncertain about a SAP-specific behaviour, mark the section 
with a clear TODO comment rather than guessing.`
}

/**
 * Builds version-specific warnings to append to generation prompts.
 * These catch the most common mistakes for each version.
 */
export function getVersionWarnings(ctx: ABAPContext): string[] {
  const warnings: string[] = []

  if (ctx.sapVersion === "ecc") {
    // ECC-specific warnings
    if (ctx.primaryTables.some(t => ["BSEG", "BSIK", "BSAK"].includes(t))) {
      warnings.push(
        "BSEG is a cluster table — always include BUKRS + GJAHR + BELNR in WHERE clause for performance."
      )
    }
    if (ctx.primaryTables.some(t => ["MSEG", "MKPF"].includes(t))) {
      warnings.push(
        "MSEG is large — always include WERKS or MATNR or BWART in WHERE. Never read without date restriction."
      )
    }
    if (ctx.outputFormat === "alv") {
      warnings.push(
        "Use CL_SALV_TABLE for ALV output. Never use REUSE_ALV_GRID_DISPLAY in new programs."
      )
    }
    warnings.push(
      "Never SELECT inside a LOOP. Use FOR ALL ENTRIES preceded by IS NOT INITIAL check."
    )
    warnings.push(
      "Always include AUTHORITY-CHECK before any data read or modification."
    )
  }

  if (ctx.sapVersion === "s4hana" || ctx.sapVersion === "btp") {
    // S/4HANA-specific warnings
    if (ctx.primaryTables.some(t => ["BSEG", "BKPF", "BSIK", "BSAK"].includes(t))) {
      warnings.push(
        "⚠️  BSEG/BKPF are deprecated for new reports in S/4HANA. Use ACDOCA instead. " +
        "Include RLDNR = '0L' (leading ledger) in all ACDOCA WHERE clauses."
      )
    }
    if (ctx.primaryTables.some(t => ["MSEG", "MKPF"].includes(t))) {
      warnings.push(
        "⚠️  MSEG/MKPF are replaced by MATDOC in S/4HANA. Use MATDOC for material document queries."
      )
    }
    if (ctx.primaryTables.some(t => ["KONV"].includes(t))) {
      warnings.push(
        "⚠️  KONV is replaced by PRCD_ELEMENTS in S/4HANA 1610+. Use PRCD_ELEMENTS for pricing conditions."
      )
    }
    warnings.push(
      "Use new Open SQL syntax: inline @DATA declarations, string templates |{ }|, aggregate functions in SELECT."
    )
    warnings.push(
      "Structure all logic in a local class lcl_main with methods: validate_input, get_data, process_data, display_data."
    )
    warnings.push(
      "Check if a standard SAP CDS view (I_*) exists before writing direct table SELECTs."
    )
    if (ctx.developmentType === "enhancement") {
      warnings.push(
        "Use new kernel BAdI syntax (CLASS ... INTERFACES if_<badi>). Do not use GET_INSTANCE pattern."
      )
    }
  }

  if (ctx.hasCustomTables) {
    warnings.push(
      "Custom Z-tables are referenced. Ensure they exist in the target system before transport. " +
      "Add a TODO comment listing all Z-tables that must be verified."
    )
  }

  return warnings
}

/**
 * Builds the full user-facing prompt for ABAP code generation.
 * This is what gets sent to the Claude API.
 */
export function buildABAPGenerationPrompt(
  specJson: Record<string, unknown>,
  ctx: ABAPContext,
  exampleCode?: string
): string {
  const warnings = getVersionWarnings(ctx)
  const warningBlock = warnings.length > 0
    ? `\n⚠️  SPECIFIC WARNINGS FOR THIS PROGRAM:\n${warnings.map(w => `- ${w}`).join("\n")}\n`
    : ""

  const exampleBlock = exampleCode
    ? `\nREFERENCE EXAMPLE (follow this structure and style):\n\`\`\`abap\n${exampleCode}\n\`\`\`\n`
    : ""

  return `Generate complete, production-ready ABAP code for the following specification.

${warningBlock}
SPECIFICATION:
${JSON.stringify(specJson, null, 2)}

REQUIREMENTS:
1. Follow all rules in the ABAP standards document exactly
2. Use the naming conventions defined in the standards document
3. Include the full program header comment block
4. Include authority check
5. Include proper error handling
6. Generate the COMPLETE program — no placeholders except where 
   business logic requires human input (mark those as TODO)
7. For the ALV output: generate column definitions for every output field
8. Add a comment above each major section explaining what it does
9. At the end, add a section called "DEVELOPER NOTES" listing:
   - Any TODO items that need human review
   - Any performance risks
   - Any Z-tables or objects that must exist before activation
   - Transport dependencies
${exampleBlock}

Generate the complete program now:`
}

/**
 * Picks the most relevant example program from the library
 * based on the requirement context.
 * Returns the file path to read.
 */
export function pickBestExample(ctx: ABAPContext): string | null {
  const base = ctx.sapVersion === "ecc"
    ? "docs/ABAP_EXAMPLES/ecc"
    : "docs/ABAP_EXAMPLES/s4hana"

  // Priority: match development type first, then output format
  if (ctx.developmentType === "enhancement") {
    return `${base}/enhancement_badi_example.abap`
  }

  if (ctx.developmentType === "interface") {
    return `${base}/interface_idoc_outbound.abap`
  }

  if (ctx.developmentType === "transaction") {
    return `${base}/dialog_transaction_tabstrip.abap`
  }

  if (ctx.developmentType === "report") {
    // Pick report example based on tables involved
    const fiTables = ["ACDOCA", "BSEG", "BKPF", "BSIK", "BSAK", "REGUH", "REGUP"]
    const mmTables = ["EKKO", "EKPO", "MARA", "MATDOC", "MSEG"]
    const sdTables = ["VBAK", "VBAP", "VBRK", "VBRP"]

    const hasFI = ctx.primaryTables.some(t => fiTables.includes(t))
    const hasMM = ctx.primaryTables.some(t => mmTables.includes(t))
    const hasSD = ctx.primaryTables.some(t => sdTables.includes(t))

    if (hasFI) return `${base}/fi_payment_report.abap`
    if (hasMM) return `${base}/mm_purchase_order_report.abap`
    if (hasSD) return `${base}/sd_sales_order_report.abap`

    return `${base}/fi_payment_report.abap`  // default
  }

  return null
}

/**
 * Version compatibility check — warns if user is mixing ECC patterns in S/4HANA
 */
export function checkVersionCompatibility(
  code: string,
  version: SAPVersion
): string[] {
  const issues: string[] = []

  if (version === "s4hana" || version === "btp") {
    if (/FROM\s+bseg/i.test(code)) {
      issues.push("BSEG detected — use ACDOCA instead for S/4HANA")
    }
    if (/FROM\s+bkpf/i.test(code)) {
      issues.push("BKPF detected — use ACDOCA instead for S/4HANA")
    }
    if (/FROM\s+mseg/i.test(code)) {
      issues.push("MSEG detected — use MATDOC instead for S/4HANA")
    }
    if (/reuse_alv_grid_display/i.test(code)) {
      issues.push("REUSE_ALV_GRID_DISPLAY detected — use CL_SALV_TABLE instead")
    }
    if (/cl_exithandler=>get_instance/i.test(code)) {
      issues.push("GET_INSTANCE BAdI pattern detected — use new kernel BAdI syntax for S/4HANA")
    }
    if (/concatenate\s/i.test(code)) {
      issues.push("CONCATENATE detected — use string templates |{ }| in S/4HANA")
    }
    if (/perform\s/i.test(code) && !/form\s/i.test(code)) {
      issues.push("PERFORM without FORM detected — S/4HANA programs should use class methods, not FORMs")
    }
    if (/for all entries/i.test(code) && /acdoca/i.test(code)) {
      issues.push("FOR ALL ENTRIES on ACDOCA — use JOINs or subqueries instead on S/4HANA")
    }
  }

  if (version === "ecc") {
    if (/from\s+acdoca/i.test(code)) {
      issues.push("ACDOCA detected — this table does not exist in ECC. Use BSEG/BKPF instead")
    }
    if (/from\s+matdoc/i.test(code)) {
      issues.push("MATDOC detected — this table does not exist in ECC. Use MSEG/MKPF instead")
    }
  }

  return issues
}
