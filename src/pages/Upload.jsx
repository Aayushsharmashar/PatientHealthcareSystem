import { useState, useEffect, useContext } from "react";
import axios from "axios";
import MainLayout from "../layout/MainLayout";
import { AuthContext } from "../context/AuthContext";
import { FileText, Download, UploadCloud } from "lucide-react";

export default function Upload() {
  const [file, setFile] = useState(null);
  const [reports, setReports] = useState([]);
  const [uploading, setUploading] = useState(false);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    if (user?.role !== "Patient") return;
    try {
      const { data } = await axios.get("/upload/my-reports", {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      setReports(data);
    } catch (error) {
      console.error("Error fetching reports:", error);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      alert("Select file first");
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      await axios.post("/upload", formData, {
        headers: { 
          Authorization: `Bearer ${user.token}`,
          "Content-Type": "multipart/form-data" 
        },
      });

      alert("Uploaded ✅");
      setFile(null);
      // Reset input file (a bit hacky but works for simple case)
      document.getElementById('file-upload').value = "";
      fetchReports();

    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Upload failed ❌");
    } finally {
      setUploading(false);
    }
  };

  if (user?.role !== "Patient") {
    return (
      <MainLayout>
        <div className="p-6 text-center text-slate-500">Only patients can upload reports here.</div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="p-6 max-w-5xl mx-auto space-y-8">
        
        <div>
          <h1 className="text-3xl font-bold text-navy-900 dark:text-white tracking-tight">
            Medical Records
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Upload and manage your lab reports, prescriptions, and scans.</p>
        </div>

        {/* Upload Section */}
        <div className="bg-white dark:bg-navy-800 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-navy-700">
          <div className="flex flex-col md:flex-row gap-6 items-center">
            <div className="flex-1 w-full relative">
              <input
                id="file-upload"
                type="file"
                onChange={(e) => setFile(e.target.files[0])}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <div className="border-2 border-dashed border-slate-300 dark:border-navy-600 rounded-2xl p-6 text-center hover:bg-slate-50 dark:hover:bg-navy-900 transition-colors">
                <UploadCloud className="mx-auto text-slate-400 dark:text-slate-500 mb-2" size={32} />
                <p className="font-medium text-navy-900 dark:text-white">
                  {file ? file.name : "Click or drag file to upload"}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">PDF, JPG, PNG (Max 10MB)</p>
              </div>
            </div>

            <button 
              onClick={handleUpload}
              disabled={uploading || !file}
              className="w-full md:w-auto bg-slate-900 dark:bg-brand-600 text-white font-medium px-8 py-4 rounded-2xl hover:bg-brand-600 dark:hover:bg-brand-500 transition-colors disabled:opacity-50"
            >
              {uploading ? "Uploading..." : "Upload Document"}
            </button>
          </div>
        </div>

        {/* List Section */}
        <div>
          <h2 className="text-xl font-bold text-navy-900 dark:text-white mb-4">Your Uploaded Reports</h2>
          
          {reports.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {reports.map((report) => (
                <div key={report._id} className="bg-white dark:bg-navy-800 p-5 rounded-2xl shadow-sm border border-slate-100 dark:border-navy-700 flex flex-col">
                  <div className="flex items-start gap-3 mb-4">
                    <div className="p-3 bg-brand-50 dark:bg-brand-500/20 text-brand-600 dark:text-brand-400 rounded-xl">
                      <FileText size={24} />
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <h3 className="font-semibold text-navy-900 dark:text-white truncate" title={report.originalName}>
                        {report.originalName}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {new Date(report.createdAt).toLocaleDateString()} • {(report.size / 1024).toFixed(1)} KB
                      </p>
                    </div>
                  </div>
                  
                  <a 
                    href={`http://localhost:5000/uploads/${report.fileName}`} 
                    target="_blank" 
                    rel="noreferrer"
                    className="mt-auto flex items-center justify-center gap-2 w-full bg-slate-50 dark:bg-navy-900 text-slate-700 dark:text-slate-300 py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-navy-700 transition-colors text-sm font-medium border border-slate-200 dark:border-navy-600"
                  >
                    <Download size={16} /> View / Download
                  </a>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-slate-50 dark:bg-navy-900 border border-dashed border-slate-300 dark:border-navy-700 rounded-2xl p-12 text-center">
              <p className="text-slate-500 dark:text-slate-400">No reports uploaded yet.</p>
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}