import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { projects, energyTypeColors } from '../constants';
import type { TranslationFunction, Language, EnergyType } from '../types';

const productionTrendData = [
  { year: '2018', MW: 15200 },
  { year: '2019', MW: 18800 },
  { year: '2020', MW: 22500 },
  { year: '2021', MW: 25200 },
  { year: '2022', MW: 28900 },
  { year: '2023', MW: 32700 },
];

const ChartContainer: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="bg-dark-secondary/80 backdrop-blur-sm rounded-lg border border-gray-700/50 shadow-lg p-4 h-80">
    <h3 className="text-xl font-bold text-emerald-glow mb-4">{title}</h3>
    <ResponsiveContainer width="100%" height="100%">
      {children}
    </ResponsiveContainer>
  </div>
);


const Dashboard: React.FC<{ t: TranslationFunction, language: Language }> = ({ t, language }) => {
    
    const capacityData = (['solar', 'wind', 'hydro', 'thermal', 'nuclear'] as EnergyType[]).map(type => ({
        name: t(type),
        [t('capacity')]: projects
            .filter(p => p.type === type && p.status === 'operational')
            .reduce((sum, p) => sum + p.capacity, 0),
    }));

    const shareData = (['solar', 'wind', 'hydro', 'thermal', 'nuclear'] as EnergyType[]).map(type => ({
        name: t(type),
        value: projects
            .filter(p => p.type === type && p.status === 'operational')
            .reduce((sum, p) => sum + p.capacity, 0),
    })).filter(d => d.value > 0);

    const COLORS = [energyTypeColors.solar, energyTypeColors.wind, energyTypeColors.hydro, energyTypeColors.thermal, energyTypeColors.nuclear];
  
    const CustomTooltip = ({ active, payload, label }: any) => {
        if (active && payload && payload.length) {
          return (
            <div className="bg-dark-primary/90 p-2 border border-gray-600 rounded-md shadow-lg">
              <p className="label text-emerald-text">{`${label}`}</p>
              <p className="intro text-light-gray">{`${payload[0].name} : ${payload[0].value.toLocaleString()}`}</p>
            </div>
          );
        }
        return null;
    };


    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="lg:col-span-2">
                <ChartContainer title={t('productionTrends')}>
                    <LineChart data={productionTrendData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis dataKey="year" stroke="#9CA3AF" />
                        <YAxis stroke="#9CA3AF" />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend />
                        <Line type="monotone" dataKey="MW" stroke="#00F5A0" strokeWidth={3} dot={{ r: 5 }} activeDot={{ r: 8 }} />
                    </LineChart>
                </ChartContainer>
            </div>
            <div>
                <ChartContainer title={t('capacityComparison')}>
                    <BarChart data={capacityData} layout="vertical" margin={{ top: 5, right: 20, left: 60, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis type="number" stroke="#9CA3AF" />
                        <YAxis type="category" dataKey="name" stroke="#9CA3AF" width={80} />
                        <Tooltip content={<CustomTooltip />} cursor={{fill: '#ffffff10'}}/>
                        <Bar dataKey={t('capacity')} fill="#34D399" barSize={20} />
                    </BarChart>
                </ChartContainer>
            </div>
            <div>
                <ChartContainer title={t('renewableEnergyShare')}>
                    <PieChart>
                        <Pie
                            data={shareData}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            outerRadius={100}
                            fill="#8884d8"
                            dataKey="value"
                            // Fix: Add 'any' type to props to resolve errors with arithmetic operations.
                            label={({ cx, cy, midAngle, innerRadius, outerRadius, percent, index }: any) => {
                                const RADIAN = Math.PI / 180;
                                const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                                const x = cx + radius * Math.cos(-midAngle * RADIAN);
                                const y = cy + radius * Math.sin(-midAngle * RADIAN);
                                return (
                                    <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central">
                                    {`${(percent * 100).toFixed(0)}%`}
                                    </text>
                                );
                            }}
                        >
                            {shareData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                        <Legend />
                    </PieChart>
                </ChartContainer>
            </div>
        </div>
    );
};

export default Dashboard;