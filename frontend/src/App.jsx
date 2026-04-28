import React, { useState } from 'react';
import UploadPage from './pages/UploadPage';
import TrainingPage from './pages/TrainingPage';
import DashboardPage from './pages/DashboardPage';
import BiasPage from './pages/BiasPage';
import { Shield, BarChart3, Upload, Cpu, Scale } from 'lucide-react';

function App() {
  const [activeTab, setActiveTab] = useState('upload');
  const [selectedDatasetId, setSelectedDatasetId] = useState(null);
  const [selectedModelId, setSelectedModelId] = useState(null);

  const renderPage = () => {
    switch (activeTab) {
      case 'upload':
        return <UploadPage onUploadSuccess={(id) => { setSelectedDatasetId(id); setActiveTab('train'); }} />;
      case 'train':
        return <TrainingPage datasetId={selectedDatasetId} onTrainSuccess={(id) => { setSelectedModelId(id); setActiveTab('dashboard'); }} />;
      case 'dashboard':
        return <DashboardPage datasetId={selectedDatasetId} modelId={selectedModelId} />;
      case 'bias':
        return <BiasPage datasetId={selectedDatasetId} modelId={selectedModelId} />;
      default:
        return <UploadPage />;
    }
  };

  return (
    <div className="min-h-screen bg-[#020817] text-slate-100">
      <nav className="border-b border-slate-800 bg-slate-950/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-blue-600 rounded-lg">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight">FairShield</span>
          </div>
          
          <div className="flex gap-1 bg-slate-900 p-1 rounded-lg">
            <button 
              onClick={() => setActiveTab('upload')}
              className={`flex items-center gap-2 px-4 py-2 rounded-md transition-all ${activeTab === 'upload' ? 'bg-blue-600 text-white' : 'hover:bg-slate-800 text-slate-400'}`}
            >
              <Upload className="w-4 h-4" /> Upload
            </button>
            <button 
              onClick={() => setActiveTab('train')}
              className={`flex items-center gap-2 px-4 py-2 rounded-md transition-all ${activeTab === 'train' ? 'bg-blue-600 text-white' : 'hover:bg-slate-800 text-slate-400'}`}
            >
              <Cpu className="w-4 h-4" /> Train
            </button>
            <button 
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-2 px-4 py-2 rounded-md transition-all ${activeTab === 'dashboard' ? 'bg-blue-600 text-white' : 'hover:bg-slate-800 text-slate-400'}`}
            >
              <BarChart3 className="w-4 h-4" /> Dashboard
            </button>
            <button 
              onClick={() => setActiveTab('bias')}
              className={`flex items-center gap-2 px-4 py-2 rounded-md transition-all ${activeTab === 'bias' ? 'bg-blue-600 text-white' : 'hover:bg-slate-800 text-slate-400'}`}
            >
              <Scale className="w-4 h-4" /> Bias Analysis
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {renderPage()}
      </main>
    </div>
  );
}

export default App;
