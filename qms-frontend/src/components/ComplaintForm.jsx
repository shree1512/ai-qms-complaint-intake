import { useSelector } from 'react-redux';
export default function ComplaintForm({ formData, onSave }) {
  const duplicateWarning = useSelector((state) => state.complaint.duplicateWarning);
  const renderField = (label, value, isFullWidth = false) => (
    <div className={`mb-4 ${isFullWidth ? 'col-span-2' : ''}`}>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      {isFullWidth ? (
        <textarea
          value={value || ''}
          readOnly
          rows="3"
          placeholder="Awaiting AI extraction..."
          className={`w-full p-2 border rounded-md cursor-not-allowed focus:outline-none ${
            value && value !== 'Not Provided' 
              ? 'bg-blue-50 border-blue-200 text-gray-900 font-medium' 
              : 'bg-gray-50 border-gray-300 text-gray-500'
          }`}
        />
      ) : (
        <input
          type="text"
          value={value || ''}
          readOnly
          placeholder="Awaiting AI extraction..."
          className={`w-full p-2 border rounded-md cursor-not-allowed focus:outline-none ${
            value && value !== 'Not Provided' 
              ? 'bg-blue-50 border-blue-200 text-gray-900 font-medium' 
              : 'bg-gray-50 border-gray-300 text-gray-500'
          }`}
        />
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* NEW: DUPLICATE WARNING BANNER */}
      {duplicateWarning && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-r-md flex items-start gap-3">
          <svg className="w-5 h-5 text-yellow-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
          <div>
            <h3 className="text-sm font-bold text-yellow-800">Potential Duplicate Detected</h3>
            <p className="text-sm text-yellow-700 mt-1">
              A complaint from <strong>{formData.customerName}</strong> regarding Batch <strong>{formData.batchNumber}</strong> already exists in the system (Record ID: #{duplicateWarning}). Please verify before saving.
            </p>
          </div>
        </div>
      )}
      {/* SECTION 1 */}
      <div>
        <h3 className="text-xs font-bold text-gray-500 tracking-wider border-b pb-2 mb-4 uppercase">1. Origin & Customer Details</h3>
        <div className="grid grid-cols-2 gap-4">
          {renderField("Complaint Source", formData.complaintSource)}
          {renderField("Customer Name", formData.customerName)}
        </div>
      </div>

      {/* SECTION 2 */}
      <div>
        <h3 className="text-xs font-bold text-gray-500 tracking-wider border-b pb-2 mb-4 uppercase">2. Product & Batch Identification</h3>
        <div className="grid grid-cols-2 gap-4">
          {renderField("Product Name", formData.productName)}
          {renderField("Product Strength/Grade", formData.productStrength)}
          {renderField("Batch/Lot Number", formData.batchNumber)}
          {renderField("Manufacturing Date", formData.manufacturingDate)}
          {renderField("Expiry Date", formData.expiryDate)}
          {renderField("Quantity Affected", formData.quantityAffected)}
        </div>
      </div>

      {/* SECTION 3 */}
      <div>
        <h3 className="text-xs font-bold text-gray-500 tracking-wider border-b pb-2 mb-4 uppercase">3. Complaint Details</h3>
        <div className="grid grid-cols-2 gap-4">
          {renderField("Complaint Type", formData.complaintType)}
          {renderField("Complaint Date", formData.complaintDate)}
          {renderField("Detailed Complaint Description", formData.complaintDescription, true)}
        </div>
      </div>

      {/* SECTION 4 */}
      <div>
        <h3 className="text-xs font-bold text-gray-500 tracking-wider border-b pb-2 mb-4 uppercase">4. Initial Assessment & Priority</h3>
        <div className="grid grid-cols-2 gap-4">
          {renderField("Initial Severity", formData.severity)}
          {renderField("Priority", formData.priority)}
        </div>
      </div>

      {/* FOOTER BUTTONS */}
      <div className="flex justify-between items-center pt-4 border-t border-gray-200 mt-8">
        <button 
          type="button" 
          className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
          Reset Form
        </button>
        
        <button 
          type="button"
          onClick={onSave}
          className="bg-blue-600 text-white px-6 py-2 rounded-md text-sm font-medium hover:bg-blue-700 flex items-center gap-2 transition-colors shadow-sm"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"></path></svg>
          Save Complaint
        </button>
      </div>
    </div>
  );
}