import React, { useState, useEffect } from 'react';
import { analyzeBias, mitigateBias, getDatasetColumns } from '../api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Scale, Zap, Info, ShieldCheck, ArrowRight } from 'lucide-react';

const BiasPage = ({ datasetId, modelId }) => {
  const [sensitiveCol, setSensitiveCol] = useState('gender');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [columns, setColumns] = useState([]);

  useEffect(() => {
    const fetchColumns = async () => {
      if (datasetId) {
        try {
          const res = await getDatasetColumns(datasetId);
          setColumns(res.data.columns);
          if (res.data.columns.length > 0) {
            setSensitiveCol(res.data.columns[0]);
          }
        } catch (err) {
          console.error(err);
        }
      }
    };
    fetchColumns();
  }, [datasetId]);

  const handleMitigate = async () => {
    if (!datasetId || !modelId) return;
    setLoading(true);
    try {
      const res = await mitigateBias(datasetId, modelId, sensitiveCol);
      setResults(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getChartData = () => {
    if (!results) return [];
    const groups = Object.keys(results.before.fpr_per_group);
    return groups.map(group => ({
      name: group,
      before: (results.before.fpr_per_group[group] * 100).toFixed(2),
      after: (results.after.fpr_per_group[group] * 100).toFixed(2),
    }));
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">Bias Mitigation Engine</h1>
          <p className="text-slate-400">Identify and reduce disparate impact across sensitive groups.</p>
        </div>

        <div className="flex items-center gap-4 bg-slate-900 p-2 rounded-xl border border-slate-800">
          <select 
            value={sensitiveCol} 
            onChange={(e) => setSensitiveCol(e.target.value)}
            className="bg-transparent border-none focus:ring-0 text-sm font-medium pr-8"
          >
            {columns.map(col => (
              <option key={col} value={col}>{col}</option>
            ))}
            {columns.length > 0 && !columns.some(c => c.toLowerCase() === 'region') && <option value="region">Region</option>}
            {columns.length > 0 && !columns.some(c => c.toLowerCase() === 'device') && <option value="device">Device</option>}
            {columns.length === 0 && (
              <>
                <option value="gender">Gender</option>
                <option value="region">Region</option>
                <option value="device">Device</option>
              </>
            )}
          </select>
          <button 
            onClick={handleMitigate}
            disabled={loading}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold rounded-lg transition-all flex items-center gap-2"
          >
            {loading ? 'Processing...' : <><Zap className="w-4 h-4" /> Apply Mitigation</>}
          </button>
        </div>
      </div>

      {!results ? (
        <div className="p-12 bg-slate-900/50 border border-slate-800 border-dashed rounded-3xl text-center space-y-4">
          <Scale className="w-16 h-16 mx-auto text-slate-700" />
          <h3 className="text-xl font-semibold text-slate-300">Ready for Bias Analysis</h3>
          <p className="text-slate-500 max-w-md mx-auto">Select a sensitive attribute and apply threshold adjustment to equalize False Positive Rates across groups.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 animate-in zoom-in-95 duration-500">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 bg-slate-900/50 border border-slate-800 rounded-2xl">
              <div className="flex items-center gap-2 text-red-400 mb-4">
                <Info className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-widest">Pre-Mitigation</span>
              </div>
              <p className="text-sm text-slate-400 mb-2">Statistical Parity Difference</p>
              <p className="text-3xl font-bold">{(results.before.statistical_parity_difference * 100).toFixed(2)}%</p>
            </div>
            <div className="p-6 bg-blue-600/10 border border-blue-500/20 rounded-2xl border-l-4 border-l-blue-500">
              <div className="flex items-center gap-2 text-blue-400 mb-4">
                <ShieldCheck className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-widest">Post-Mitigation</span>
              </div>
              <p className="text-sm text-slate-400 mb-2">Improved Parity Difference</p>
              <div className="flex items-center gap-3">
                <p className="text-3xl font-bold text-blue-400">{(results.after.statistical_parity_difference * 100).toFixed(2)}%</p>
                <div className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-xs font-bold">
                  -{((results.before.statistical_parity_difference - results.after.statistical_parity_difference) / results.before.statistical_parity_difference * 100).toFixed(0)}% Gap
                </div>
              </div>
            </div>
          </div>

          <div className="p-8 bg-slate-900/50 border border-slate-800 rounded-2xl">
             <h2 className="text-xl font-semibold mb-8 flex items-center gap-2">
                Comparison: Group-wise False Positive Rate
             </h2>
             <div className="h-[400px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={getChartData()}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                    <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}%`} />
                    <Tooltip 
                      contentStyle={{backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px'}}
                    />
                    <Legend iconType="circle" />
                    <Bar dataKey="before" name="Before Mitigation" fill="#ef4444" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="after" name="After Mitigation" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
             </div>
          </div>

          <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 flex items-start gap-4">
            <div className="p-2 bg-slate-900 rounded-lg">
              <Zap className="w-5 h-5 text-yellow-500" />
            </div>
            <div>
              <p className="font-semibold text-sm">How mitigation works</p>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                We apply group-specific decision thresholds to the model's output probability. By lowering the threshold for underserved groups and raising it for groups with high FPR, we achieve equal opportunity and predictive parity without retraining the core model.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BiasPage;
