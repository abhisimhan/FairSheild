import React, { useState } from 'react';
import { uploadDataset } from '../api';
import { Upload, FileText, CheckCircle2, AlertCircle, Shield, Scale } from 'lucide-react';

const UploadPage = ({ onUploadSuccess }) => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setError(null);
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await uploadDataset(formData);
      setSuccess(true);
      setTimeout(() => {
        onUploadSuccess(response.data.dataset_id);
      }, 1500);
    } catch (err) {
      setError('Upload failed. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-bold tracking-tight">Upload Dataset</h1>
        <p className="text-slate-400">Upload your transaction CSV file to begin bias-aware fraud detection.</p>
      </div>

      <div className={`p-12 border-2 border-dashed rounded-2xl transition-all ${file ? 'border-blue-500 bg-blue-500/5' : 'border-slate-800 hover:border-slate-700'}`}>
        <div className="flex flex-col items-center gap-4">
          <div className={`p-4 rounded-full ${file ? 'bg-blue-600' : 'bg-slate-900'}`}>
            <Upload className={`w-8 h-8 ${file ? 'text-white' : 'text-slate-500'}`} />
          </div>
          
          <div className="text-center">
            {file ? (
              <p className="text-lg font-medium text-blue-400">{file.name}</p>
            ) : (
              <p className="text-lg text-slate-400">Drop your CSV here or <span className="text-blue-500 cursor-pointer">browse</span></p>
            )}
            <p className="text-sm text-slate-500 mt-1">Expected format: amount, time_hour, location, device, gender, region, label</p>
          </div>

          <input 
            type="file" 
            accept=".csv" 
            onChange={handleFileChange} 
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            style={{ display: file ? 'none' : 'block' }}
          />

          {file && !success && (
            <button 
              onClick={handleUpload}
              disabled={loading}
              className="mt-4 px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold shadow-lg shadow-blue-900/20 transition-all disabled:opacity-50"
            >
              {loading ? 'Uploading...' : 'Start Processing'}
            </button>
          )}

          {success && (
            <div className="mt-4 flex items-center gap-2 text-green-400 font-medium animate-bounce">
              <CheckCircle2 className="w-5 h-5" />
              Upload Successful! Redirecting...
            </div>
          )}

          {error && (
            <div className="mt-4 flex items-center gap-2 text-red-400 font-medium">
              <AlertCircle className="w-5 h-5" />
              {error}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 pt-8">
        {[
          { label: 'Security', desc: 'Encrypted storage', icon: Shield },
          { label: 'Analysis', desc: 'Instant validation', icon: FileText },
          { label: 'Privacy', desc: 'Sensitive data masking', icon: Scale },
        ].map((item, i) => (
          <div key={i} className="p-4 bg-slate-900/50 border border-slate-800 rounded-xl space-y-2">
            <item.icon className="w-5 h-5 text-blue-500" />
            <p className="font-medium text-sm">{item.label}</p>
            <p className="text-xs text-slate-500">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UploadPage;
