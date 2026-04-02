import { useProjectStore } from "../../stores/projectStore"
import { calculateCostEstimate } from "../../lib/costEstimator"

interface Props {
  onClose: () => void
}

export default function CostEstimatorView({ onClose }: Props) {
  const projectSpec = useProjectStore(s => s.specJson as any)
  
  if (!projectSpec || !projectSpec.execution_blocks) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
        <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-xl w-[600px] flex flex-col items-center">
          <h2 className="text-xl font-bold mb-4">No Specification Found</h2>
          <p className="text-gray-500 mb-6 font-medium text-center">You need to run the AI Interview first so we have the backend logic blocks mapped out.</p>
          <button onClick={onClose} className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded shadow-md">Close</button>
        </div>
      </div>
    )
  }

  const estimate = calculateCostEstimate(projectSpec)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-8">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-2xl w-full max-w-5xl h-full max-h-[90vh] flex flex-col overflow-hidden border border-gray-300 dark:border-gray-600">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 flex items-center space-x-2">
              <span>Cost Estimate & Logic Flow</span>
              <span className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full uppercase tracking-wider font-bold">AI Draft</span>
            </h2>
            <p className="text-sm text-gray-500 mt-1 font-medium">{projectSpec.title}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 font-bold text-xl leading-none">&times;</button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col lg:flex-row gap-8">
          
          {/* Left: Logic Blocks Diagram */}
          <div className="flex-1">
            <h3 className="text-lg font-bold mb-4 text-gray-700 dark:text-gray-300 border-b pb-2">Execution Flow</h3>
            <div className="flex flex-col space-y-4 relative">
              {/* Vertical line connecting blocks */}
              <div className="absolute top-4 bottom-4 left-6 w-0.5 bg-blue-200 dark:bg-blue-900 z-0 hidden sm:block"></div>
              
              {estimate.blocks.map((block, i) => (
                <div key={i} className="relative z-10 flex flex-col sm:flex-row gap-4 sm:items-center">
                  
                  {/* Status Node */}
                  <div className={`shrink-0 w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg shadow-md border-4 border-white dark:border-gray-800
                    ${block.standard ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700"}`}>
                    {i + 1}
                  </div>
                  
                  {/* Card */}
                  <div className="flex-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 shadow-sm hover:shadow-md transition">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-bold text-gray-800 dark:text-gray-100">{block.step}</h4>
                      <span className={`text-xs px-2 py-1 rounded font-bold uppercase ${block.standard ? "bg-green-100 text-green-800" : "bg-orange-100 text-orange-800"}`}>
                        {block.standard ? "Standard SAP" : "Custom Dev"}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">{block.description}</p>
                    
                    {block.functionModule && (
                      <div className="inline-flex items-center space-x-2 bg-gray-100 dark:bg-gray-700 px-3 py-1.5 rounded text-xs font-mono text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-600">
                        <span className="text-gray-500">Method/FM:</span>
                        <span className="font-bold">{block.functionModule}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Cost Summary */}
          <div className="w-full lg:w-80 shrink-0 flex flex-col gap-6">
            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-6 rounded-xl shadow-lg text-white">
              <h3 className="text-blue-100 font-medium mb-1 uppercase tracking-wider text-sm">Internal Build Estimate</h3>
              <div className="text-5xl font-bold mb-2">{estimate.totalHours}<span className="text-2xl font-normal text-blue-200 ml-1">hrs</span></div>
              <p className="text-blue-100 text-sm mb-4">Approx ${estimate.totalCost.toLocaleString()} internally</p>
              
              <div className="border-t border-white/20 pt-4 mt-4">
                 <h3 className="text-blue-200 font-medium mb-1 text-xs uppercase tracking-wider">Vendor Quote Benchmark</h3>
                 <div className="text-3xl font-bold">{estimate.vendorMarkupHours}<span className="text-xl font-normal text-blue-200 ml-1">hrs</span></div>
                 <p className="text-xs text-blue-200 mt-1 opacity-80">Expect 2x–3x markup on custom ABAP steps.</p>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-5 shadow-sm">
               <h3 className="font-bold text-gray-800 dark:text-gray-200 mb-4 border-b border-gray-100 dark:border-gray-700 pb-2">Hours Breakdown</h3>
               <div className="space-y-3">
                 {estimate.blocks.map((b, i) => (
                   <div key={i} className="flex justify-between items-center text-sm">
                     <span className="text-gray-600 dark:text-gray-400 truncate pr-4">{b.step}</span>
                     <span className="font-bold text-gray-800 dark:text-gray-200">{b.internalEstimateHours}h</span>
                   </div>
                 ))}
               </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
