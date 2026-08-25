import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  formData: {
    customerName: '', complaintSource: '', productName: '', productStrength: '',
    batchNumber: '', manufacturingDate: '', expiryDate: '', quantityAffected: '',
    complaintType: '', complaintDate: '', complaintDescription: '',
    severity: '', priority: '', riskAssessment: '', suggestedCAPA: '',
  },
  extractionStatus: 'idle',
  duplicateWarning: null, // NEW: Holds the ID of the duplicate record
};

const complaintSlice = createSlice({
  name: 'complaint',
  initialState,
  reducers: {
    setFormData: (state, action) => {
      state.formData = { ...state.formData, ...action.payload };
    },
    setExtractionStatus: (state, action) => {
      state.extractionStatus = action.payload;
    },
    setDuplicateWarning: (state, action) => {
      state.duplicateWarning = action.payload; // NEW
    },
    resetForm: (state) => {
      state.formData = initialState.formData;
      state.extractionStatus = 'idle';
      state.duplicateWarning = null; // NEW
    }
  }
});

export const { setFormData, setExtractionStatus, setDuplicateWarning, resetForm } = complaintSlice.actions;
export default complaintSlice.reducer;