
import React, { useState } from 'react';
import { getEnergyAnalysis } from '../services/geminiService';
import type { TranslationFunction, Language, SimulatorResult } from '../types';

const Slider: React.FC<{ label: string; value: number; min: number; max: number; step: number; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; }> = 
({ label, value, min, max, step, onChange }) => (
    <div className="mb-6">
        <label className="block text-emerald-text text-lg font-bold mb-2">{label}: <span className="text-white">{value.toLocaleString()}</span></label>
        <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={onChange}
            className="w-full h-3 bg-gray-700 rounded-lg appearance-none cursor-pointer range-lg accent-emerald-glow"
        />
    </div>
);

const ResultCard: React.FC<{ title: string; value: string; unit: string; icon: React.ReactNode }> = 
({ title, value, unit, icon }) => (
    <div className="bg-dark-secondary p-4 rounded-lg flex items-center space-x-4 border border-gray-700">
        <div className="text-emerald-glow p-3 bg-emerald-glow/10 rounded-full">{icon}</div>
        <div>
            <p className="text-medium-gray">{title}</p>
            <p className="text-2xl font-bold text-white">{value} <span className="text-base font-normal text-emerald-text">{unit}</span></p>
        </div>
    </div>
);

const Simulator: React.FC<{ t: TranslationFunction; language: Language }> = ({ t, language }) => {
    const [solarPanels, setSolarPanels] = useState(50000);
    const [windTurbines, setWindTurbines] = useState(50);
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<SimulatorResult | null>(null);
    const [error, setError] = useState<string | null>(null);
    
    const handleCalculate = async () => {
        setIsLoading(true);
        setError(null);
        setResult(null);
        try {
            const analysisResult = await getEnergyAnalysis(solarPanels, windTurbines);
            if (analysisResult) {
                setResult(analysisResult);
            } else {
                setError("Failed to get analysis. Please try again.");
            }
        } catch (e) {
            setError("An unexpected error occurred.");
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
                <h2 className="text-4xl font-extrabold text-emerald-glow mb-2">{t('energySimulator')}</h2>
                <p className="text-lg text-medium-gray">{t('simulatorDescription')}</p>
            </div>

            <div className="bg-dark-secondary/80 backdrop-blur-sm rounded-lg border border-gray-700/50 shadow-lg p-8 mb-8">
                <Slider label={t('solarPanels')} value={solarPanels} min={0} max={1000000} step={1000} onChange={e => setSolarPanels(Number(e.target.value))} />
                <Slider label={t('windTurbines')} value={windTurbines} min={0} max={500} step={1} onChange={e => setWindTurbines(Number(e.target.value))} />
                
                <div className="text-center mt-8">
                    <button 
                        onClick={handleCalculate}
                        disabled={isLoading}
                        className="bg-emerald-glow text-dark-primary font-bold py-3 px-8 rounded-lg shadow-emerald hover:bg-emerald-text transition-all duration-300 disabled:bg-gray-600 disabled:cursor-not-allowed transform hover:scale-105"
                    >
                        {isLoading ? t('calculating') : t('calculateAnalysis')}
                    </button>
                </div>
            </div>

            {error && <div className="text-center p-4 bg-red-500/20 text-red-400 rounded-lg">{error}</div>}

            {result && (
                <div className="bg-dark-secondary/80 backdrop-blur-sm rounded-lg border border-gray-700/50 shadow-lg p-8 animate-fade-in">
                    <h3 className="text-3xl font-bold text-emerald-glow mb-6 text-center">{t('aiAnalysisReport')}</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                       <ResultCard title={t('annualProduction')} value={result.expectedAnnualProductionMWh.toLocaleString()} unit={t('mwh')} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>} />
                       <ResultCard title={t('co2Avoided')} value={result.co2EmissionsAvoidedTons.toLocaleString()} unit={t('tons')} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7.014A8.003 8.003 0 0117.657 18.657z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.879 16.121A3 3 0 1014.12 11.88a3 3 0 00-4.242 4.242z" /></svg>} />
                       <ResultCard title={t('homesPowered')} value={result.homesPowered.toLocaleString()} unit="" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>} />
                    </div>

                    <div className="mt-6">
                        <h4 className="text-xl font-bold text-emerald-text mb-2">{t('aiInsights')}</h4>
                        <p className="text-light-gray leading-relaxed bg-dark-primary p-4 rounded-md border border-gray-700/50">
                            {result.analysisText[language]}
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Simulator;
