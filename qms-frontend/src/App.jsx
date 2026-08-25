import axios from 'axios';
import { useSelector, useDispatch } from 'react-redux';
import { setFormData, setExtractionStatus, setDuplicateWarning, resetForm } from './store/complaintSlice'; 
import ComplaintForm from './components/ComplaintForm';
import AIAssistant from './components/AIAssistant';

function App() {
  // Connect to Redux Global State (Added duplicateWarning here!)
  const dispatch = useDispatch();
  const { formData, extractionStatus, duplicateWarning } = useSelector((state) => state.complaint);

  // 1. EXTRACT DATA FUNCTION
  const handleExtract = async (rawText) => {
    if (!rawText.trim()) return;
    
    dispatch(setExtractionStatus('loading'));
    const isUpdate = Object.values(formData).some(val => val !== '' && val !== 'Not Provided');

    try {
      const response = await axios.post('http://localhost:8000/api/extract', {
        raw_text: rawText,
        current_data: isUpdate ? formData : null
      });
      
      const extractedData = response.data;
      dispatch(setFormData(extractedData));
      dispatch(setExtractionStatus('success'));

      // --- NEW: DUPLICATE CHECK ---
      if (extractedData.customerName && extractedData.batchNumber) {
        const dupRes = await axios.post('http://localhost:8000/api/check-duplicate', {
          customerName: extractedData.customerName,
          productName: extractedData.productName,
          batchNumber: extractedData.batchNumber
        });
        
        if (dupRes.data.isDuplicate) {
          dispatch(setDuplicateWarning(dupRes.data.existingId));
        } else {
          dispatch(setDuplicateWarning(null));
        }
      }
      
    } catch (error) {
      // Fixed syntax error here!
      console.error("Extraction failed:", error);
      dispatch(setExtractionStatus('error'));
    }
  };

  // 2. UPLOAD FILE FUNCTION
  const handleFileUpload = async (file) => {
    if (!file) return;
    dispatch(setExtractionStatus('loading'));
    
    const uploadData = new FormData();
    uploadData.append('file', file);
    
    try {
      const response = await axios.post('http://localhost:8000/api/upload', uploadData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      dispatch(setFormData(response.data));
      dispatch(setExtractionStatus('success'));
    } catch (error) {
      console.error("File upload failed:", error);
      dispatch(setExtractionStatus('error'));
    }
  };

  // 3. SAVE TO DATABASE FUNCTION
  const handleSaveComplaint = async () => {
    if (!formData.customerName) {
      alert("Please extract a complaint first before saving!");
      return;
    }

    // --- NEW: HARD BLOCK FOR DUPLICATES ---
    if (duplicateWarning) {
      alert(`⚠️ SAVE BLOCKED: This complaint already exists in the system as Record #${duplicateWarning}.`);
      return; 
    }

    try {
      const response = await axios.post('http://localhost:8000/api/save', formData);
      alert(`Success: ${response.data.message} (Record ID: ${response.data.id})`);
      dispatch(resetForm()); // Clear the form after a successful save!
    } catch (error) {
      console.error("Failed to save complaint:", error);
      alert("Failed to save the complaint to the database.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Enterprise.AI QMS</h1>
          <p className="text-sm text-gray-500 mt-1">API & FDF Quality Assurance Module</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex justify-between items-center border-b pb-4 mb-6">
              <h2 className="text-2xl font-semibold">Log Customer Complaint</h2>
              <span className="bg-yellow-50 text-yellow-700 text-xs font-medium px-3 py-1 rounded-full border border-yellow-200">Pending Triage</span>
            </div>
            
            <ComplaintForm 
              formData={formData} 
              onSave={handleSaveComplaint} 
            />
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <AIAssistant 
              extractionStatus={extractionStatus} 
              onExtract={handleExtract} 
              onFileUpload={handleFileUpload}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;