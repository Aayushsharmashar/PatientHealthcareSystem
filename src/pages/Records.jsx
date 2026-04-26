import { useState, useEffect, useContext } from "react";
import axios from "axios";
import MainLayout from "../layout/MainLayout";
import { AuthContext } from "../context/AuthContext";
import { User, FileText, Download, X, Plus, Edit } from "lucide-react";
import jsPDF from "jspdf";
import "jspdf-autotable";

export default function Records() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [patientReports, setPatientReports] = useState([]);
  const [loadingReports, setLoadingReports] = useState(false);
  const [showPrescriptionModal, setShowPrescriptionModal] = useState(false);
  const [prescriptionData, setPrescriptionData] = useState({
    diagnosis: "",
    medicines: [{ name: "", dosage: "", frequency: "", duration: "" }],
    notes: ""
  });
  const { user } = useContext(AuthContext);

  useEffect(() => {
    if (user?.role === "Doctor" || user?.role === "Admin") {
      fetchPatients();
    }
  }, [user]);

  const fetchPatients = async () => {
    try {
      // Fetch all appointments for the doctor to get their patients
      const { data } = await axios.get("/appointments");
      
      // Extract unique patients
      const uniquePatientsMap = new Map();
      data.forEach(app => {
        if (app.patient && !uniquePatientsMap.has(app.patient._id)) {
          uniquePatientsMap.set(app.patient._id, app.patient);
        }
      });
      
      setPatients(Array.from(uniquePatientsMap.values()));
    } catch (error) {
      console.error("Error fetching patients:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewReports = async (patient) => {
    setSelectedPatient(patient);
    setLoadingReports(true);
    try {
      const { data } = await axios.get(`/upload/patient/${patient._id}`);
      setPatientReports(data);
    } catch (error) {
      console.error("Error fetching patient reports:", error);
    } finally {
      setLoadingReports(false);
    }
  };

  const handleOpenPrescription = (patient) => {
    setSelectedPatient(patient);
    setPrescriptionData({
      diagnosis: "",
      medicines: [{ name: "", dosage: "", frequency: "", duration: "" }],
      notes: ""
    });
    setShowPrescriptionModal(true);
  };

  const addMedicineRow = () => {
    setPrescriptionData(prev => ({
      ...prev,
      medicines: [...prev.medicines, { name: "", dosage: "", frequency: "", duration: "" }]
    }));
  };

  const updateMedicine = (index, field, value) => {
    const newMedicines = [...prescriptionData.medicines];
    newMedicines[index][field] = value;
    setPrescriptionData(prev => ({ ...prev, medicines: newMedicines }));
  };

  const generatePDF = () => {
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(22);
    doc.setTextColor(37, 99, 235); // Brand color
    doc.text("HealthCarePro", 14, 20);
    
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 14, 28);
    doc.text(`Doctor: Dr. ${user?.name || 'Doctor'}`, 14, 34);
    
    // Patient Info
    doc.setFontSize(14);
    doc.setTextColor(30);
    doc.text("Patient Information", 14, 45);
    doc.setFontSize(10);
    doc.text(`Name: ${selectedPatient.name}`, 14, 52);
    doc.text(`Email: ${selectedPatient.email}`, 14, 58);
    
    // Diagnosis
    doc.setFontSize(12);
    doc.text("Diagnosis:", 14, 70);
    doc.setFontSize(10);
    doc.text(prescriptionData.diagnosis || "N/A", 14, 76);
    
    // Table
    const tableColumn = ["Medication Name", "Dosage", "Frequency", "Duration"];
    const tableRows = [];
    
    prescriptionData.medicines.forEach(med => {
      if(med.name) {
        tableRows.push([med.name, med.dosage, med.frequency, med.duration]);
      }
    });
    
    doc.autoTable({
      startY: 85,
      head: [tableColumn],
      body: tableRows,
      theme: 'striped',
      headStyles: { fillColor: [37, 99, 235] }
    });
    
    // Notes
    const finalY = doc.lastAutoTable.finalY || 85;
    doc.setFontSize(12);
    doc.text("Additional Notes:", 14, finalY + 15);
    doc.setFontSize(10);
    const splitNotes = doc.splitTextToSize(prescriptionData.notes || "None", 180);
    doc.text(splitNotes, 14, finalY + 22);
    
    // Signature line
    doc.line(140, finalY + 50, 190, finalY + 50);
    doc.text("Doctor's Signature", 145, finalY + 56);
    
    doc.save(`Prescription_${selectedPatient.name}_${new Date().toISOString().split('T')[0]}.pdf`);
    setShowPrescriptionModal(false);
  };

  if (user?.role === "Patient") {
    return (
      <MainLayout>
        <div className="p-6 text-center text-slate-500">
          Patients should use the "Upload Reports" page to view their records.
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="p-6 space-y-6 max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-navy-900 dark:text-white tracking-tight">Patient Records</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">View medical reports and records of your patients.</p>

        {loading ? (
          <div className="flex justify-center p-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-600 dark:border-brand-400"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-8">
            {patients.map((patient) => (
              <div
                key={patient._id}
                className="bg-white dark:bg-navy-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-navy-700 hover:shadow-md transition-all flex flex-col items-center text-center space-y-4"
              >
                <div className="w-16 h-16 rounded-full bg-brand-50 dark:bg-brand-500/20 text-brand-600 dark:text-brand-400 flex items-center justify-center text-2xl font-bold">
                  {patient.name?.charAt(0) || <User />}
                </div>
                <div>
                  <h2 className="font-bold text-lg text-navy-900 dark:text-white">{patient.name}</h2>
                  <p className="text-slate-500 dark:text-slate-400 text-sm">{patient.email}</p>
                </div>
                
                <div className="w-full flex gap-2 mt-auto">
                  <button 
                    onClick={() => handleViewReports(patient)}
                    className="flex-1 bg-slate-50 dark:bg-navy-900 text-brand-600 dark:text-brand-400 py-2.5 rounded-xl font-medium border border-slate-200 dark:border-navy-600 hover:bg-brand-50 dark:hover:bg-navy-700 transition-colors"
                  >
                    Reports
                  </button>
                  <button 
                    onClick={() => handleOpenPrescription(patient)}
                    className="flex-1 bg-brand-600 text-white py-2.5 rounded-xl font-medium hover:bg-brand-700 transition-colors"
                  >
                    Prescribe
                  </button>
                </div>
              </div>
            ))}

            {patients.length === 0 && (
              <div className="col-span-full py-12 text-center bg-white dark:bg-navy-800 rounded-2xl border border-dashed border-slate-300 dark:border-navy-600">
                <p className="text-slate-500 dark:text-slate-400 font-medium">You don't have any patients yet.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Reports Modal */}
      {selectedPatient && !showPrescriptionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-navy-800 rounded-3xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col shadow-2xl">
            
            <div className="p-6 border-b border-slate-100 dark:border-navy-700 flex justify-between items-center bg-slate-50 dark:bg-navy-900/50">
              <div>
                <h2 className="text-xl font-bold text-navy-900 dark:text-white flex items-center gap-2">
                  <FileText className="text-brand-500" />
                  Reports for {selectedPatient.name}
                </h2>
              </div>
              <button 
                onClick={() => setSelectedPatient(null)}
                className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 bg-white dark:bg-navy-800 rounded-full shadow-sm"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1">
              {loadingReports ? (
                <div className="flex justify-center p-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600 dark:border-brand-400"></div>
                </div>
              ) : patientReports.length > 0 ? (
                <div className="space-y-4">
                  {patientReports.map((report) => (
                    <div key={report._id} className="flex items-center justify-between p-4 rounded-xl border border-slate-100 dark:border-navy-700 hover:bg-slate-50 dark:hover:bg-navy-900/50 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="p-3 bg-brand-50 dark:bg-brand-500/20 text-brand-600 dark:text-brand-400 rounded-xl">
                          <FileText size={20} />
                        </div>
                        <div>
                          <p className="font-semibold text-navy-900 dark:text-white">{report.originalName}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Uploaded on {new Date(report.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <a 
                        href={`http://localhost:5000/uploads/${report.fileName}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-2 px-4 py-2 bg-slate-900 dark:bg-brand-600 text-white rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
                      >
                        <Download size={16} /> Open
                      </a>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-slate-100 dark:bg-navy-900 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FileText className="text-slate-400" size={24} />
                  </div>
                  <p className="text-slate-500 dark:text-slate-400">This patient has not uploaded any reports.</p>
                </div>
              )}
            </div>
            
          </div>
        </div>
      )}

      {/* Prescription Modal */}
      {showPrescriptionModal && selectedPatient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-navy-800 rounded-3xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
            
            <div className="p-6 border-b border-slate-100 dark:border-navy-700 flex justify-between items-center bg-slate-50 dark:bg-navy-900/50">
              <div>
                <h2 className="text-xl font-bold text-navy-900 dark:text-white flex items-center gap-2">
                  <Edit className="text-brand-500" />
                  Write Prescription for {selectedPatient.name}
                </h2>
              </div>
              <button 
                onClick={() => setShowPrescriptionModal(false)}
                className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 bg-white dark:bg-navy-800 rounded-full shadow-sm"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1 space-y-6">
              
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Diagnosis</label>
                <input
                  type="text"
                  placeholder="e.g. Viral Fever"
                  className="w-full bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-navy-700 text-slate-700 dark:text-slate-300 rounded-xl px-4 py-3 outline-none focus:border-brand-500 transition-all"
                  value={prescriptionData.diagnosis}
                  onChange={(e) => setPrescriptionData({...prescriptionData, diagnosis: e.target.value})}
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Medications</label>
                  <button onClick={addMedicineRow} className="text-brand-600 dark:text-brand-400 text-sm font-medium flex items-center gap-1 hover:underline">
                    <Plus size={16} /> Add Medicine
                  </button>
                </div>
                
                <div className="space-y-3">
                  {prescriptionData.medicines.map((med, index) => (
                    <div key={index} className="grid grid-cols-12 gap-3 bg-slate-50 dark:bg-navy-900 p-3 rounded-xl border border-slate-100 dark:border-navy-700">
                      <div className="col-span-4">
                        <input type="text" placeholder="Medicine Name" className="w-full bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700 rounded-lg px-3 py-2 text-sm outline-none dark:text-white" value={med.name} onChange={(e) => updateMedicine(index, 'name', e.target.value)} />
                      </div>
                      <div className="col-span-3">
                        <input type="text" placeholder="Dosage (e.g. 500mg)" className="w-full bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700 rounded-lg px-3 py-2 text-sm outline-none dark:text-white" value={med.dosage} onChange={(e) => updateMedicine(index, 'dosage', e.target.value)} />
                      </div>
                      <div className="col-span-3">
                        <input type="text" placeholder="Freq (e.g. 1-0-1)" className="w-full bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700 rounded-lg px-3 py-2 text-sm outline-none dark:text-white" value={med.frequency} onChange={(e) => updateMedicine(index, 'frequency', e.target.value)} />
                      </div>
                      <div className="col-span-2">
                        <input type="text" placeholder="Days" className="w-full bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700 rounded-lg px-3 py-2 text-sm outline-none dark:text-white" value={med.duration} onChange={(e) => updateMedicine(index, 'duration', e.target.value)} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Additional Notes</label>
                <textarea
                  placeholder="Drink plenty of water..."
                  className="w-full bg-slate-50 dark:bg-navy-900 border border-slate-200 dark:border-navy-700 text-slate-700 dark:text-slate-300 rounded-xl px-4 py-3 outline-none focus:border-brand-500 transition-all h-24"
                  value={prescriptionData.notes}
                  onChange={(e) => setPrescriptionData({...prescriptionData, notes: e.target.value})}
                ></textarea>
              </div>

            </div>
            
            <div className="p-6 border-t border-slate-100 dark:border-navy-700 bg-slate-50 dark:bg-navy-900/50 flex justify-end gap-3">
              <button 
                onClick={() => setShowPrescriptionModal(false)}
                className="px-6 py-2.5 rounded-xl font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-navy-700 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={generatePDF}
                className="px-6 py-2.5 rounded-xl font-medium bg-brand-600 text-white hover:bg-brand-700 transition-colors flex items-center gap-2 shadow-md shadow-brand-500/20"
              >
                <Download size={18} /> Download PDF
              </button>
            </div>

          </div>
        </div>
      )}
    </MainLayout>
  );
}