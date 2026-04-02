import type { UIVersion } from "../lib/componentRegistry"

export interface Message {
  role: "user" | "assistant"
  content: string
}

export interface SpecJSON {
  title: string
  tcode_suggested: string
  development_type: string
  output_format: string
  sap_version: string
  ui_version: UIVersion
  floorplan: string
  primary_tables: string[]
  selection_fields: Array<{ label: string; sap_field: string; type: string; required: boolean }>
  output_columns: Array<{ label: string; sap_table: string; sap_field: string }>
  tabs: Array<{ label: string; fields: string[] }>
  business_rules: string[]
  user_group: string
  run_frequency: string
  custom_tables: string[]
  execution_blocks?: {
    step_name: string
    description: string
    function_module_or_bapi?: string
    is_standard_sap: boolean
    estimated_abap_hours: number
  }[]
}

const API = import.meta.env.VITE_API_BASE ?? "http://127.0.0.1:8000"

export const interviewAgent = {
  sendMessage: async (history: Message[]): Promise<{ reply: string; isComplete: boolean; spec?: SpecJSON }> => {
    try {
      // Pop the latest message to send as message
      const latestMessage = history[history.length - 1]
      const previousHistory = history.slice(0, -1)
      
      const res = await fetch(`${API}/interview/message`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          project_id: "test", 
          message: latestMessage.content,
          history: previousHistory 
        }),
      })
      if (!res.ok) throw new Error("Backend not reachable")
      const result = await res.json()
      const data = result.data || {}
      
      return {
        reply: data.reply || "I'm still gathering requirements...",
        isComplete: !!data.spec_json,
        spec: data.spec_json || undefined
      }
    } catch (e) {
      // Temporary mock if backend is down so the UI can be tested
      console.warn("Backend unavailable, using mock interview agent response.")
      if (history.length >= 2) {
        return {
          reply: "I understand! I have gathered enough requirements for the Vendor Report with VIM/DP drilldown. Generating your specification mock...",
          isComplete: true,
          spec: {
            title: "Vendor Line Item Display mock",
            tcode_suggested: "ZFI_VEND",
            development_type: "report",
            output_format: "alv",
            sap_version: "ecc",
            ui_version: "classic",
            floorplan: "SelectionScreen+ALV",
            primary_tables: ["BSEG", "BKPF"],
            selection_fields: [
              { label: "Vendor account", sap_field: "LIFNR", type: "select-options", required: true },
              { label: "Company code", sap_field: "BUKRS", type: "select-options", required: true },
              { label: "Search help ID", sap_field: "SHLP", type: "param", required: false },
              { label: "Open at key date", sap_field: "KEYDATE", type: "param", required: true },
              { label: "Clearing date", sap_field: "AUGDT", type: "select-options", required: false },
              { label: "Posting date", sap_field: "BUDAT", type: "select-options", required: false },
            ],
            output_columns: [
              { label: "PO Document", sap_table: "BSEG", sap_field: "EBELN" },
              { label: "DP Document", sap_table: "BSEG", sap_field: "BELNR" },
              { label: "Discount lost", sap_table: "BSEG", sap_field: "SKNTO" },
              { label: "Total Payments", sap_table: "BSEG", sap_field: "WRBTR" }
            ],
            tabs: [],
            business_rules: [],
            user_group: "finance",
            run_frequency: "online",
            custom_tables: []
          }
        }
      }
      return {
        reply: "Can you provide more details about the tables or output columns required?",
        isComplete: false
      }
    }
  }
}
