import { useState } from 'react';
import { FileUpload } from './components/FileUpload';
import { Dashboard } from './components/Dashboard';
import { SalesRecord } from './types';
import { motion, AnimatePresence } from 'motion/react';
import { BarChart3, LayoutDashboard, Database } from 'lucide-react';

export default function App() {
  const [salesData, setSalesData] = useState<SalesRecord[] | null>(null);

  const handleDataLoaded = (data: SalesRecord[]) => {
    setSalesData(data);
  };

  const handleReset = () => {
    setSalesData(null);
  };

  return (
    <div className="min-h-screen bg-[#f0f2f5] font-sans text-slate-900 selection:bg-brand-purple/10 selection:text-brand-purple overflow-x-hidden">
      {/* Background Glows */}
      <div className="fixed top-[-10%] left-[-10%] w-[50%] h-[50%] bg-brand-purple/10 blur-[150px] rounded-full pointer-events-none" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-brand-pink/10 blur-[150px] rounded-full pointer-events-none" />

      <AnimatePresence mode="wait">
        {!salesData ? (
          <motion.div
            key="upload"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="min-h-screen flex flex-col items-center justify-center p-6 relative z-10"
          >
            <div className="text-center mb-16">
              <motion.div 
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center justify-center p-4 bg-gradient-to-br from-brand-purple to-brand-blue rounded-[2rem] mb-8 shadow-2xl shadow-brand-purple/30"
              >
                <BarChart3 className="w-10 h-10 text-white" />
              </motion.div>
              <h1 className="text-5xl md:text-6xl font-black tracking-tighter text-slate-900 mb-6 uppercase">
                Análisis de <span className="text-brand-purple">Ventas</span>
              </h1>
              <p className="text-sm font-black text-slate-400 max-w-lg mx-auto uppercase tracking-[0.4em] leading-relaxed">
                Transforma tus datos en decisiones estratégicas con nuestro dashboard interactivo de última generación.
              </p>
            </div>

            <div className="w-full max-w-2xl">
              <FileUpload onDataLoaded={handleDataLoaded} />
            </div>

            <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl w-full">
              <FeatureCard 
                icon={LayoutDashboard} 
                title="Dashboard Dinámico" 
                description="Visualiza KPIs y tendencias en tiempo real con gráficos interactivos de alta precisión."
                delay={0.4}
              />
              <FeatureCard 
                icon={Database} 
                title="Procesamiento Inteligente" 
                description="Soporte para Excel y CSV con detección automática de columnas y limpieza de datos."
                delay={0.5}
              />
              <FeatureCard 
                icon={BarChart3} 
                title="Análisis Profundo" 
                description="Filtra por país, vendedor, producto y más para obtener insights precisos y accionables."
                delay={0.6}
              />
            </div>

            <footer className="mt-24 text-[10px] font-black text-slate-400 uppercase tracking-[0.5em] text-center">
              &copy; 2026 Análisis de Ventas Pro • Creado por: Zulma Victoria Huaman Castillo - Curso de Excel con IA
            </footer>
          </motion.div>
        ) : (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
          >
            <Dashboard data={salesData} onReset={handleReset} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, description, delay }: { icon: any, title: string, description: string, delay: number }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="glass-card p-8 hover:scale-105 transition-all duration-500 cursor-default group"
    >
      <div className="w-14 h-14 bg-brand-purple/10 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-brand-purple/20 transition-colors">
        <Icon className="w-7 h-7 text-brand-purple" />
      </div>
      <h3 className="text-sm font-black text-slate-900 mb-3 uppercase tracking-tight">{title}</h3>
      <p className="text-xs font-bold text-slate-400 leading-relaxed uppercase tracking-widest">{description}</p>
    </motion.div>
  );
}
