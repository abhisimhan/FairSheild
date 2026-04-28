import React, { useState, useEffect } from 'react';
import { trainModel, getDatasets } from '../api';
import { Cpu, Play, CheckCircle2, Loader2, Database } from 'lucide-react';

const TrainingPage = ({ datasetId, onTrainSuccess }) => {
  const [datasets, setDatasets] = useState([]);
  const [selectedId, setSelectedId] = useState(datasetId);
  const [training, setTraining] = useState(false);
  const [results, setResults] = useState(null);

  useEffect(() => {
    const fetchDatasets = async () => {
      const res = await getDatasets();
      setDatasets(res.data);
      if (!selectedId && res.data.length > 0) {
        setSelectedId(res.data[0].id);
      }
    };
    fetchDatasets();
  }, []);

  const handleTrain = async () => {
    if (!selectedId) return;
    setTraining(true);
    try {
      const res = await trainModel(selectedId);
      setResults(res.data);
      setTimeout(() => {
        onTrainSuccess(res.data.model_id);
      }, 2000);
    } catch (err) {
      console.error(err);
    } finally {
      setTraining(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-bold tracking-tight">Model Training</h1>
        <p className="text-slate-400">Initialize the RandomForest engine with class balancing.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="p-8 bg-slate-900/50 border border-slate-800 rounded-2xl space-y-6">
          <div className="flex items-center gap-3">
            <Database className="w-6 h-6 text-blue-500" />
            <h2 className="text-xl font-semibold">Select Dataset</h2>
          </div>
          
          <div className="space-y-4">
            {datasets.map((ds) => (
              <div 
                key={ds.id}
                onClick={() => setSelectedId(ds.id)}
                className={`p-4 border rounded-xl cursor-pointer transition-all ${selectedId === ds.id ? 'border-blue-500 bg-blue-500/10' : 'border-slate-800 hover:border-slate-700'}`}
              >
                <p className="font-medium">{ds.filename}</p>
                <p className="text-xs text-slate-500">Uploaded on {new Date(ds.created_at).toLocaleDateString()}</p>
              </div>
            ))}
          </div>

          <button 
            onClick={handleTrain}
            disabled={training || !selectedId}
            className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            {training ? <Loader2 className="w-5 h-5 animate-spin" /> : <Play className="w-5 h-5" />}
            {training ? 'Training Model...' : 'Start Training'}
          </button>
        </div>

        <div className="p-8 bg-slate-900/50 border border-slate-800 rounded-2xl flex flex-col justify-center items-center text-center">
          {!results && !training && (
            <div className="space-y-4 opacity-50">
              <Cpu className="w-16 h-16 mx-auto text-slate-700" />
              <p className="text-slate-500">Wait for training results</p>
            </div>
          )}

          {training && (
            <div className="space-y-4">
              <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="text-blue-400 font-medium animate-pulse">Running Random Forest (Balanced Weights)...</p>
            </div>
          )}

          {results && (
            <div className="space-y-6 w-full animate-in zoom-in-95 duration-500">
              <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-full inline-flex items-center gap-2 text-green-400">
                <CheckCircle2 className="w-5 h-5" />
                <span className="font-semibold text-sm">Training Complete</span>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="p-6 bg-slate-950 border border-slate-800 rounded-2xl">
                  <p className="text-3xl font-bold text-blue-500">{(results.accuracy * 100).toFixed(1)}%</p>
                  <p className="text-xs text-slate-500 uppercase mt-1 tracking-wider">Accuracy</p>
                </div>
                <div className="p-6 bg-slate-950 border border-slate-800 rounded-2xl">
                  <p className="text-3xl font-bold text-purple-500">{(results.precision * 100).toFixed(1)}%</p>
                  <p className="text-xs text-slate-500 uppercase mt-1 tracking-wider">Precision</p>
                </div>
              </div>
              
              <div className="p-6 bg-slate-950 border border-slate-800 rounded-2xl w-full">
                <p className="text-3xl font-bold text-orange-500">{(results.recall * 100).toFixed(1)}%</p>
                <p className="text-xs text-slate-500 uppercase mt-1 tracking-wider">Recall</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TrainingPage;
