import React, { useMemo, useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, PieChart, Pie, Cell, Legend, AreaChart, Area 
} from 'recharts';
import { 
  TrendingUp, Users, DollarSign, ShoppingCart, 
  Filter, Calendar, MapPin, User, Package, CreditCard,
  ChevronDown, Download, RefreshCw, LayoutDashboard, BarChart3,
  ArrowUpRight, ArrowDownRight, Search, Bell, Settings
} from 'lucide-react';
import { SalesRecord } from '../types';
import { format, startOfMonth, endOfMonth, isWithinInterval, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface DashboardProps {
  data: SalesRecord[];
  onReset: () => void;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export const Dashboard: React.FC<DashboardProps> = ({ data, onReset }) => {
  // Filter States
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [selectedChannels, setSelectedChannels] = useState<string[]>([]);
  const [selectedSellers, setSelectedSellers] = useState<string[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [selectedPaymentMethods, setSelectedPaymentMethods] = useState<string[]>([]);
  const [dateRange, setDateRange] = useState<{ start: string; end: string }>({
    start: '',
    end: ''
  });

  // Unique values for filters
  const filterOptions = useMemo(() => ({
    countries: Array.from(new Set(data.map(d => d.País))).sort(),
    channels: Array.from(new Set(data.map(d => d.Canal))).sort(),
    sellers: Array.from(new Set(data.map(d => d.Vendedor))).sort(),
    products: Array.from(new Set(data.map(d => d.Producto))).sort(),
    paymentMethods: Array.from(new Set(data.map(d => d["Forma de pago"]))).sort(),
  }), [data]);

  // Filtered Data
  const filteredData = useMemo(() => {
    return data.filter(d => {
      const matchCountry = selectedCountries.length === 0 || selectedCountries.includes(d.País);
      const matchChannel = selectedChannels.length === 0 || selectedChannels.includes(d.Canal);
      const matchSeller = selectedSellers.length === 0 || selectedSellers.includes(d.Vendedor);
      const matchProduct = selectedProducts.length === 0 || selectedProducts.includes(d.Producto);
      const matchPayment = selectedPaymentMethods.length === 0 || selectedPaymentMethods.includes(d["Forma de pago"]);
      
      let matchDate = true;
      if (dateRange.start && dateRange.end) {
        matchDate = isWithinInterval(d.Fecha, {
          start: parseISO(dateRange.start),
          end: parseISO(dateRange.end)
        });
      }

      return matchCountry && matchChannel && matchSeller && matchProduct && matchPayment && matchDate;
    });
  }, [data, selectedCountries, selectedChannels, selectedSellers, selectedProducts, selectedPaymentMethods, dateRange]);

  // KPIs
  const formatCurrency = (value: number, decimals = 0) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(value);
  };

  const kpis = useMemo(() => {
    const totalSales = filteredData.reduce((sum, d) => sum + d.Ventas, 0);
    const totalQuantity = filteredData.reduce((sum, d) => sum + d.Cantidad, 0);
    const uniqueClients = new Set(filteredData.map(d => d.Cliente)).size;
    const avgOrderValue = totalSales / (filteredData.length || 1);

    return [
      { label: 'Ingresos', value: formatCurrency(totalSales), icon: DollarSign, color: 'text-brand-blue', bg: 'bg-brand-blue/10', trend: '+12.5%', glow: 'glow-blue' },
      { label: 'Ventas', value: totalQuantity.toLocaleString(), icon: ShoppingCart, color: 'text-brand-pink', bg: 'bg-brand-pink/10', trend: '+5.2%', glow: 'glow-pink' },
      { label: 'Clientes', value: uniqueClients.toLocaleString(), icon: Users, color: 'text-brand-purple', bg: 'bg-brand-purple/10', trend: '+8.1%', glow: 'glow-purple' },
      { label: 'Promedio', value: formatCurrency(avgOrderValue, 0), icon: TrendingUp, color: 'text-brand-cyan', bg: 'bg-brand-cyan/10', trend: '+2.4%', glow: 'glow-blue' },
    ];
  }, [filteredData]);

  // Chart Data
  const salesByDate = useMemo(() => {
    const grouped = filteredData.reduce((acc, d) => {
      const dateKey = format(d.Fecha, 'MMM', { locale: es });
      acc[dateKey] = (acc[dateKey] || 0) + d.Ventas;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(grouped).map(([name, value]) => ({ name, value }));
  }, [filteredData]);

  const salesByCountry = useMemo(() => {
    const grouped = filteredData.reduce((acc, d) => {
      acc[d.País] = (acc[d.País] || 0) + d.Ventas;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(grouped)
      .map(([name, value]) => ({ name, value: value as number }))
      .sort((a, b) => (b.value as number) - (a.value as number))
      .slice(0, 5);
  }, [filteredData]);

  const salesByChannel = useMemo(() => {
    const grouped = filteredData.reduce((acc, d) => {
      acc[d.Canal] = (acc[d.Canal] || 0) + d.Ventas;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(grouped).map(([name, value]) => ({ name, value }));
  }, [filteredData]);

  const topProducts = useMemo(() => {
    const grouped = filteredData.reduce((acc, d) => {
      acc[d.Producto] = (acc[d.Producto] || 0) + d.Ventas;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(grouped)
      .map(([name, value]) => ({ name, value: value as number }))
      .sort((a, b) => (b.value as number) - (a.value as number))
      .slice(0, 5);
  }, [filteredData]);

  const CHART_COLORS = ['#8b5cf6', '#3b82f6', '#ec4899', '#06b6d4', '#6366f1'];

  return (
    <div className="min-h-screen bg-[#f0f2f5] p-4 md:p-6 lg:p-10">
      {/* Background Glows */}
      <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-brand-purple/20 blur-[120px] rounded-full pointer-events-none" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-brand-pink/20 blur-[120px] rounded-full pointer-events-none" />
      
      <div className="max-w-[1600px] mx-auto bg-white/40 backdrop-blur-2xl rounded-[3.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-white/60 flex min-h-[90vh] overflow-hidden relative z-10">
        
        {/* Sidebar */}
        <aside className="w-24 md:w-32 bg-white/40 border-r border-white/40 flex flex-col items-center py-10 gap-10">
          <div className="w-14 h-14 bg-gradient-to-br from-brand-purple via-brand-indigo to-brand-blue rounded-[1.5rem] flex items-center justify-center shadow-xl shadow-brand-purple/20 group cursor-pointer hover:scale-110 transition-transform duration-500">
            <LayoutDashboard className="w-7 h-7 text-white" />
          </div>
          
          <nav className="flex flex-col gap-6">
            <button className="sidebar-item sidebar-item-active">
              <LayoutDashboard className="w-6 h-6" />
              <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Panel</span>
            </button>
            <button className="sidebar-item">
              <TrendingUp className="w-6 h-6" />
              <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Ventas</span>
            </button>
            <button className="sidebar-item">
              <Users className="w-6 h-6" />
              <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Clientes</span>
            </button>
            <button className="sidebar-item">
              <Package className="w-6 h-6" />
              <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Inventario</span>
            </button>
            <button className="sidebar-item group" onClick={onReset}>
              <RefreshCw className="w-6 h-6 group-hover:rotate-180 transition-transform duration-700" />
              <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Reiniciar</span>
            </button>
          </nav>

          <div className="mt-auto flex flex-col gap-6 items-center">
            <button className="w-10 h-10 rounded-2xl bg-white/80 flex items-center justify-center text-slate-400 hover:text-brand-purple hover:bg-white transition-all shadow-sm">
              <Settings className="w-5 h-5" />
            </button>
            <div className="w-12 h-12 rounded-[1.2rem] bg-gradient-to-tr from-slate-200 to-slate-100 border-2 border-white shadow-lg overflow-hidden">
              <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=admin" alt="Avatar" className="w-full h-full object-cover" />
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col overflow-hidden">
          {/* Top Bar */}
          <header className="px-10 py-8 flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="bg-white/80 w-14 h-14 rounded-2xl flex items-center justify-center shadow-sm border border-white">
                <BarChart3 className="w-7 h-7 text-brand-purple" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-slate-900 tracking-tight uppercase leading-none mb-1">Análisis de Ventas</h1>
                <p className="text-xs font-black text-slate-400 uppercase tracking-[0.3em]">Análisis Comercial Pro</p>
              </div>
            </div>

            <div className="flex items-center gap-6">
              {/* Search Bar */}
              <div className="hidden lg:flex items-center bg-white/60 border border-white/80 rounded-2xl px-4 py-2.5 w-64 shadow-sm focus-within:bg-white transition-all">
                <Search className="w-4 h-4 text-slate-400 mr-2" />
                <input type="text" placeholder="Buscar..." className="bg-transparent border-none outline-none text-xs font-bold text-slate-600 placeholder:text-slate-300 w-full" />
              </div>

              <div className="flex items-center gap-3">
                <button className="w-11 h-11 rounded-2xl bg-white/80 flex items-center justify-center text-slate-400 hover:text-brand-purple hover:bg-white transition-all shadow-sm relative">
                  <Bell className="w-5 h-5" />
                  <span className="absolute top-3 right-3 w-2 h-2 bg-brand-pink rounded-full border-2 border-white" />
                </button>
                <button className="bg-gradient-to-r from-brand-purple to-brand-blue text-white px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-brand-purple/20 hover:scale-105 transition-transform">
                  Exportar
                </button>
              </div>
            </div>
          </header>

          {/* Filter Bar */}
          <div className="px-10 mb-8">
            <div className="bg-white/40 backdrop-blur-sm p-2 rounded-[2rem] border border-white/60 shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar px-2">
                {['Hoy', 'Semana', 'Mes', 'Trimestre', 'Año'].map((period, i) => (
                  <button 
                    key={period}
                    className={cn(
                      "px-6 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all duration-500",
                      i === 2 ? "bg-white text-brand-purple shadow-md" : "text-slate-400 hover:text-slate-600"
                    )}
                  >
                    {period}
                  </button>
                ))}
              </div>
              <div className="h-8 w-[1px] bg-slate-200 mx-4 hidden md:block" />
              <div className="flex items-center gap-4 px-4">
                <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  <Calendar className="w-4 h-4" />
                  <span>Mar 2026</span>
                </div>
                <ChevronDown className="w-4 h-4 text-slate-300" />
              </div>
            </div>
          </div>

          {/* Dashboard Content */}
          <div className="flex-1 overflow-y-auto px-10 pb-10 no-scrollbar">
            {filteredData.length === 0 ? (
              <div className="glass-card p-12 text-center flex flex-col items-center justify-center min-h-[400px]">
                <div className="bg-brand-purple/10 w-24 h-24 rounded-full flex items-center justify-center mb-8">
                  <Filter className="w-12 h-12 text-brand-purple" />
                </div>
                <h3 className="text-3xl font-black text-slate-900 mb-3 uppercase tracking-tight">Sin resultados</h3>
                <p className="text-slate-500 max-w-md mx-auto font-bold uppercase text-[10px] tracking-widest">
                  Ajusta los filtros para visualizar los datos de ventas.
                </p>
              </div>
            ) : (
              <div className="space-y-10">
                {/* KPI Grid */}
                <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                  {kpis.map((kpi, idx) => (
                    <motion.div 
                      key={kpi.label}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className={cn("glass-card p-8 flex flex-col gap-6 group hover:scale-[1.05] transition-all duration-500 cursor-pointer", kpi.glow)}
                    >
                      <div className="flex items-center justify-between">
                        <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner", kpi.bg)}>
                          <kpi.icon className={cn("w-7 h-7", kpi.color)} />
                        </div>
                        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-600">
                          <ArrowUpRight className="w-3 h-3" />
                          <span className="text-[10px] font-black">{kpi.trend}</span>
                        </div>
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-2">{kpi.label}</p>
                        <h3 className="text-2xl font-black text-slate-900 tracking-tight">{kpi.value}</h3>
                      </div>
                    </motion.div>
                  ))}
                </section>

                {/* Main Charts Row */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                  {/* Sales Trend - Large Card */}
                  <section className="lg:col-span-2 glass-card p-10">
                    <div className="flex items-center justify-between mb-10">
                      <div>
                        <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight mb-1">Tendencia de Ingresos</h3>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Ventas mensuales consolidadas</p>
                      </div>
                      <div className="flex gap-6">
                        <div className="flex items-center gap-3">
                          <div className="w-3 h-3 rounded-full bg-brand-purple shadow-lg shadow-brand-purple/30" />
                          <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Ingresos</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="w-3 h-3 rounded-full bg-brand-pink shadow-lg shadow-brand-pink/30" />
                          <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Proyección</span>
                        </div>
                      </div>
                    </div>
                    <div className="h-[350px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={salesByDate}>
                          <defs>
                            <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4}/>
                              <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900, fill: '#94a3b8' }} dy={10} />
                          <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900, fill: '#94a3b8' }} tickFormatter={(v) => `$${v/1000}k`} dx={-10} />
                          <Tooltip 
                            contentStyle={{ borderRadius: '2rem', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.15)', background: 'rgba(255,255,255,0.95)', padding: '1.5rem' }}
                            formatter={(v: any) => [formatCurrency(v), 'Ingresos']}
                          />
                          <Area type="monotone" dataKey="value" stroke="#8b5cf6" strokeWidth={5} fillOpacity={1} fill="url(#colorSales)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </section>

                  {/* Ratio Income - Circular Card */}
                  <section className="glass-card p-10 flex flex-col items-center">
                    <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight mb-2">Canales</h3>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-10 text-center">Distribución de ingresos</p>
                    
                    <div className="relative w-64 h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={salesByChannel}
                            cx="50%"
                            cy="50%"
                            innerRadius={75}
                            outerRadius={100}
                            paddingAngle={10}
                            dataKey="value"
                            stroke="none"
                          >
                            {salesByChannel.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                            ))}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-4xl font-black text-slate-900">72%</span>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Efectividad</span>
                      </div>
                    </div>

                    <div className="mt-10 w-full space-y-4">
                      {salesByChannel.slice(0, 3).map((channel, i) => (
                        <div key={channel.name} className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className={cn("w-3 h-3 rounded-full", i === 0 ? "bg-brand-purple" : i === 1 ? "bg-brand-blue" : "bg-brand-pink")} />
                            <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">{channel.name}</span>
                          </div>
                          <span className="text-[10px] font-black text-slate-900">{formatCurrency(channel.value)}</span>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>

                {/* Bottom Row */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                  {/* Top Products - List Style */}
                  <section className="glass-card p-10">
                    <div className="flex items-center justify-between mb-8">
                      <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Top Productos</h3>
                      <button className="text-[10px] font-black text-brand-purple uppercase tracking-widest hover:underline">Ver todos</button>
                    </div>
                    <div className="space-y-5">
                      {topProducts.map((product, idx) => (
                        <div key={product.name} className="flex items-center justify-between p-4 rounded-[1.5rem] bg-white/50 border border-white/80 hover:bg-white transition-all duration-300 group">
                          <div className="flex items-center gap-4">
                            <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center text-white font-black text-sm shadow-lg", 
                              idx === 0 ? "bg-brand-purple shadow-brand-purple/20" : idx === 1 ? "bg-brand-blue shadow-brand-blue/20" : "bg-slate-200 text-slate-500 shadow-none")}>
                              {idx + 1}
                            </div>
                            <div>
                              <span className="block text-xs font-black text-slate-800 uppercase tracking-tight truncate max-w-[150px]">{product.name}</span>
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">SKU: {Math.floor(Math.random() * 10000)}</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="block text-xs font-black text-slate-900">{formatCurrency(product.value)}</span>
                            <span className="text-[10px] font-bold text-emerald-500">+12%</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* Sales by Country - Bar Chart */}
                  <section className="glass-card p-10">
                    <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight mb-2">Ventas por País</h3>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-10">Presencia internacional</p>
                    <div className="h-[300px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={salesByCountry} layout="vertical">
                          <XAxis type="number" hide />
                          <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900, fill: '#94a3b8' }} width={90} />
                          <Tooltip 
                            cursor={{ fill: 'rgba(255,255,255,0.4)', radius: 10 }}
                            contentStyle={{ borderRadius: '1.5rem', border: 'none', boxShadow: '0 15px 30px -5px rgb(0 0 0 / 0.1)', padding: '1rem' }}
                          />
                          <Bar dataKey="value" radius={[0, 15, 15, 0]} barSize={16}>
                            {salesByCountry.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </section>

                  {/* Financial Goals - Radial Bar Style */}
                  <section className="glass-card p-10">
                    <div className="flex items-center justify-between mb-10">
                      <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Metas de Ventas</h3>
                      <div className="bg-brand-blue/10 px-3 py-1.5 rounded-xl">
                        <span className="text-[10px] font-black text-brand-blue uppercase tracking-widest">Q1 2026</span>
                      </div>
                    </div>
                    <div className="flex flex-col items-center justify-center">
                      <div className="relative w-48 h-48 flex items-center justify-center">
                        <svg className="w-full h-full transform -rotate-90">
                          <circle cx="96" cy="96" r="80" stroke="currentColor" strokeWidth="16" fill="transparent" className="text-slate-100" />
                          <circle cx="96" cy="96" r="80" stroke="currentColor" strokeWidth="16" fill="transparent" strokeDasharray="502" strokeDashoffset="150" className="text-brand-blue" strokeLinecap="round" />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="text-4xl font-black text-slate-900">70%</span>
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Logrado</span>
                        </div>
                      </div>
                      <div className="mt-10 w-full space-y-6">
                        <div className="space-y-2">
                          <div className="flex justify-between text-[10px] font-black text-slate-600 uppercase tracking-widest">
                            <span>Ingresos Actuales</span>
                            <span>$1.2M / $1.8M</span>
                          </div>
                          <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden p-0.5">
                            <div className="h-full bg-gradient-to-r from-brand-blue to-brand-cyan rounded-full shadow-sm" style={{ width: '70%' }} />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-center">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Días Restantes</p>
                            <p className="text-lg font-black text-slate-800">12</p>
                          </div>
                          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-center">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Requerido/Día</p>
                            <p className="text-lg font-black text-slate-800">$50k</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </section>
                </div>

                {/* Filters Section */}
                <section className="glass-card p-10">
                  <div className="flex items-center justify-between mb-10">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-brand-purple/10 flex items-center justify-center">
                        <Filter className="w-6 h-6 text-brand-purple" />
                      </div>
                      <div>
                        <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight mb-1">Filtros Inteligentes</h3>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Segmentación avanzada de datos</p>
                      </div>
                    </div>
                    <button className="text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-brand-purple transition-colors">Limpiar todos</button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
                    <FilterSelect label="País" icon={MapPin} options={filterOptions.countries} selected={selectedCountries} onChange={setSelectedCountries} />
                    <FilterSelect label="Canal" icon={TrendingUp} options={filterOptions.channels} selected={selectedChannels} onChange={setSelectedChannels} />
                    <FilterSelect label="Vendedor" icon={User} options={filterOptions.sellers} selected={selectedSellers} onChange={setSelectedSellers} />
                    <FilterSelect label="Producto" icon={Package} options={filterOptions.products} selected={selectedProducts} onChange={setSelectedProducts} />
                    <FilterSelect label="Pago" icon={CreditCard} options={filterOptions.paymentMethods} selected={selectedPaymentMethods} onChange={setSelectedPaymentMethods} />
                  </div>
                </section>
              </div>
            )}

            <footer className="mt-12 py-8 border-t border-slate-100 text-center">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.5em]">
                &copy; 2026 Análisis de Ventas Pro • Creado por: Zulma Victoria Huaman Castillo - Curso de Excel con IA
              </p>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
};


// Helper Component for Filter Selects
const FilterSelect: React.FC<{
  label: string;
  icon: any;
  options: string[];
  selected: string[];
  onChange: (val: string[]) => void;
}> = ({ label, icon: Icon, options, selected, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleOption = (opt: string) => {
    if (selected.includes(opt)) {
      onChange(selected.filter(s => s !== opt));
    } else {
      onChange([...selected, opt]);
    }
  };

  return (
    <div className="space-y-2 relative">
      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
        <Icon className="w-3 h-3" /> {label}
      </label>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-4 py-3 text-xs font-black uppercase tracking-widest bg-white/60 border border-white/80 rounded-2xl hover:bg-white transition-all shadow-sm"
      >
        <span className="truncate">
          {selected.length === 0 ? 'Todos' : `${selected.length} seleccionados`}
        </span>
        <ChevronDown className={cn("w-4 h-4 text-slate-400 transition-transform duration-300", isOpen && "rotate-180")} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
            <motion.div 
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="absolute z-50 mt-2 w-full max-h-60 overflow-y-auto bg-white/95 backdrop-blur-xl border border-white/40 rounded-[2rem] shadow-2xl p-4 no-scrollbar"
            >
              {options.map(opt => (
                <label key={opt} className="flex items-center gap-3 px-3 py-2.5 hover:bg-slate-50 rounded-xl cursor-pointer transition-colors group">
                  <input 
                    type="checkbox" 
                    className="w-4 h-4 rounded border-slate-300 text-brand-purple focus:ring-brand-purple transition-all"
                    checked={selected.includes(opt)}
                    onChange={() => toggleOption(opt)}
                  />
                  <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest group-hover:text-brand-purple truncate">{opt}</span>
                </label>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
