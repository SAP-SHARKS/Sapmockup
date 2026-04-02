import type { SpecJSON } from "../agents/interviewAgent"

export interface CostEstimate {
  totalHours: number
  totalCost: number
  vendorMarkupHours: number
  blocks: {
    step: string
    description: string
    standard: boolean
    functionModule?: string
    internalEstimateHours: number
    vendorEstimateHours: number
  }[]
}

const RATE_PER_HOUR = 85 // Example hourly rate blending onshore/offshore, you can tweak this

export function calculateCostEstimate(spec: SpecJSON): CostEstimate {
  const blocks: CostEstimate['blocks'] = []
  
  let totalHours = 0
  let totalVendorHours = 0

  // Standard documentation & transport overhead
  blocks.push({
    step: "System Design & Architecture",
    description: "Write Functional & Technical Specs, blueprinting",
    standard: true,
    internalEstimateHours: 8,
    vendorEstimateHours: 16
  })
  totalHours += 8
  totalVendorHours += 16

  // Canvas / Screen drawing overhead
  const screenHours = spec.output_format === "fiori_app" ? 16 : 8
  blocks.push({
    step: "UI / Screen Generation",
    description: `Build ${spec.output_format} screen layout with ${spec.selection_fields?.length || 0} fields`,
    standard: true,
    internalEstimateHours: screenHours,
    vendorEstimateHours: screenHours * 2.5
  })
  totalHours += screenHours
  totalVendorHours += screenHours * 2.5

  // Execution Blocks mapped from AI json
  if (spec.execution_blocks && spec.execution_blocks.length > 0) {
    spec.execution_blocks.forEach(block => {
      // Internal hours comes from AI prediction
      const internal = Number(block.estimated_abap_hours || 4)
      
      // If it's standard SAP, vendor shouldn't realistically charge much markup,
      // but if it's custom, vendors tend to multiply by 2-3x padding.
      const vendor = block.is_standard_sap ? internal * 1.2 : internal * 2.5
      
      blocks.push({
        step: block.step_name,
        description: block.description,
        standard: block.is_standard_sap,
        functionModule: block.function_module_or_bapi,
        internalEstimateHours: internal,
        vendorEstimateHours: vendor
      })
      totalHours += internal
      totalVendorHours += vendor
    })
  } else {
    // Fallback if AI didn't generate blocks
    blocks.push({
      step: "Core ABAP Business Logic",
      description: "Data extraction, validation, and processing logic",
      standard: false,
      internalEstimateHours: 16,
      vendorEstimateHours: 40
    })
    totalHours += 16
    totalVendorHours += 40
  }

  // Testing & UAT support
  const uatHours = Math.round(totalHours * 0.25)
  blocks.push({
    step: "Testing & Go-Live Support",
    description: "Unit testing, UAT defect resolution, deployment",
    standard: true,
    internalEstimateHours: uatHours,
    vendorEstimateHours: uatHours * 2
  })
  totalHours += uatHours
  totalVendorHours += uatHours * 2

  // Round up everything
  totalHours = Math.ceil(totalHours)
  totalVendorHours = Math.ceil(totalVendorHours)

  return {
    totalHours,
    totalCost: totalHours * RATE_PER_HOUR,
    vendorMarkupHours: totalVendorHours,
    blocks
  }
}
