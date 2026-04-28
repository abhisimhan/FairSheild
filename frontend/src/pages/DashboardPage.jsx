import React, { useState, useEffect } from 'react';
import { getModels, analyzeBias } from '../api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { TrendingUp, Users, MapPin, AlertTriangle, Loader2 } from 'lucide-react';

const DashboardPage = ({ datasetId, modelId }) => {
  const [biasData, setBiasData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!datasetId || !modelId) return;
      setLoading(true);
      try {
        // Analyze bias by gender as default for dashboard
        const res = await analyzeBias(datasetId, modelId, 'gender');
        setBiasData(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [datasetId, modelId]);

  if (!datasetId || !modelId) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-slate-500 space-y-4">
        <AlertTriangle className="w-12 h-12" />
        <p className="text-xl">Please upload a dataset and train a model first.</p>
      </div>
    );
  }

  const chartData = biasData ? Object.entries(biasData.fpr_per_group).map(([name, value]) => ({
    name,
    fpr: (value * 100).toFixed(2),
  })) : [];

  const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f97316'];

  return (
    <div className="space-y-8 animate-in fade-in duration-1000">
      <div className="flex justify-between items-end">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">Fraud Analytics Dashboard</h1>
          <p className="text-slate-400">Overview of model performance and initial fairness assessment.</p>
        </div>
        <div className="flex gap-4">
           <div className="px-4 py-2 bg-slate-900 border border-slate-800 rounded-lg text-sm">
             <span className="text-slate-500 mr-2">Dataset ID:</span> {datasetId}
           </div>
           <div className="px-4 py-2 bg-slate-900 border border-slate-800 rounded-lg text-sm">
             <span className="text-slate-500 mr-2">Model ID:</span> {modelId}
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 bg-slate-900/50 border border-slate-800 rounded-2xl space-y-4">
          <div className="flex items-center gap-3 text-blue-400">
            <TrendingUp className="w-5 h-5" />
            <span className="text-sm font-semibold uppercase tracking-wider">Detection Rate</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold">12.4%</span>
            <span className="text-xs text-green-400 font-medium">+2.1% vs avg</span>
          </div>
          <p className="text-xs text-slate-500">Percentage of transactions flagged as suspicious</p>
        </div>

        <div className="p-6 bg-slate-900/50 border border-slate-800 rounded-2xl space-y-4">
          <div className="flex items-center gap-3 text-purple-400">
            <Users className="w-5 h-5" />
            <span className="text-sm font-semibold uppercase tracking-wider">Demographic Bias</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold">{biasData ? (biasData.statistical_parity_difference * 100).toFixed(1) : '0.0'}%</span>
          </div>
          <p className="text-xs text-slate-500">Max difference in positive prediction rates</p>
        </div>

        <div className="p-6 bg-slate-900/50 border border-slate-800 rounded-2xl space-y-4">
          <div className="flex items-center gap-3 text-orange-400">
            <MapPin className="w-5 h-5" />
            <span className="text-sm font-semibold uppercase tracking-wider">Top Region</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold">Urban</span>
          </div>
          <p className="text-xs text-slate-500">Location with highest transaction volume</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="p-8 bg-slate-900/50 border border-slate-800 rounded-2xl space-y-6">
          <h2 className="text-xl font-semibold">False Positive Rate by Gender</h2>
          <div className="h-[300px] w-full">
            {loading ? (
              <div className="h-full flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}%`} />
                  <Tooltip 
                    cursor={{fill: '#1e293b'}}
                    contentStyle={{backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px'}}
                  />
                  <Bar dataKey="fpr" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="p-8 bg-slate-900/50 border border-slate-800 rounded-2xl space-y-6 text-center">
           <h2 className="text-xl font-semibold">Fraud vs Legit Distribution</h2>
           <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[
                      { name: 'Legit', value: 90 },
                      { name: 'Fraud', value: 10 }
                    ]}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    <Cell fill="#3b82f6" />
                    <Cell fill="#ef4444" />
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
           </div>
           <div className="flex justify-center gap-8">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span className="text-sm text-slate-400">Legit (90%)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span className="text-sm text-slate-400">Fraud (10%)</span>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};
export default DashboardPage;
