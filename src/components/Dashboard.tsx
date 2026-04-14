import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Shield, 
  Cpu, 
  Zap, 
  Lock, 
  BarChart3, 
  FileCode, 
  Upload, 
  Settings, 
  Play, 
  Download,
  AlertTriangle,
  CheckCircle2,
  Terminal,
  Activity
} from "lucide-react";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from "recharts";
import { cn } from "@/src/lib/utils";

const data = [
  { name: "0s", strength: 0 },
  { name: "1s", strength: 20 },
  { name: "2s", strength: 45 },
  { name: "3s", strength: 70 },
  { name: "4s", strength: 85 },
  { name: "5s", strength: 98 },
];

export default function Dashboard() {
  const [code, setCode] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);
  const [analysis, setAnalysis] = useState<any>(null);
  const [obfuscatedCode, setObfuscatedCode] = useState("");
  const [stats, setStats] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("protect");

  const [settings, setSettings] = useState({
    renameIdentifiers: true,
    stringEncryption: true,
    controlFlowFlattening: false,
    deadCodeInjection: true,
    antiDebug: false,
  });

  const handleAnalyze = async () => {
    if (!code) return;
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = await res.json();
      setAnalysis(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleProtect = async () => {
    if (!code) return;
    setIsProcessing(true);
    setProgress(0);
    setLogs(["Initializing Aegis Engine...", "Analyzing code structure..."]);
    
    // Simulate progress
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) {
          clearInterval(interval);
          return 90;
        }
        return prev + 10;
      });
    }, 500);

    try {
      const res = await fetch("/api/obfuscate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, settings }),
      });
      const data = await res.json();
      
      setTimeout(() => {
        setObfuscatedCode(data.obfuscated);
        setLogs(prev => [...prev, ...data.logs, "Protection complete!"]);
        setStats(data.stats);
        setProgress(100);
        setIsProcessing(false);
      }, 2000);
    } catch (err) {
      console.error(err);
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground p-4 md:p-8">
      {/* Header */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-4">
        <div>
          <h1 className="text-4xl font-black tracking-tighter flex items-center gap-3">
            <Shield className="w-10 h-10 text-primary" />
            AEGIS <span className="text-primary">PROTECT</span>
          </h1>
          <p className="text-muted mt-2">Autonomous Code Protection & Obfuscation Platform</p>
        </div>
        <div className="flex gap-4">
          <button className="glass px-4 py-2 flex items-center gap-2 hover:bg-white/10 transition-colors">
            <Activity className="w-4 h-4" /> System Status: Optimal
          </button>
          <div className="w-10 h-10 rounded-full bg-primary/20 border border-primary/50 flex items-center justify-center">
            <span className="text-xs font-bold">JM</span>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar / Navigation */}
        <div className="lg:col-span-3 space-y-4">
          <nav className="space-y-2">
            {[
              { id: "protect", label: "Protect", icon: Lock },
              { id: "analytics", label: "Analytics", icon: BarChart3 },
              { id: "history", label: "History", icon: Terminal },
              { id: "settings", label: "Settings", icon: Settings },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all",
                  activeTab === item.id 
                    ? "bg-primary text-white shadow-lg shadow-primary/20" 
                    : "hover:bg-white/5 text-muted hover:text-white"
                )}
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </button>
            ))}
          </nav>

          {/* Quick Stats */}
          <div className="glass-card mt-8">
            <h3 className="text-sm font-bold uppercase tracking-widest text-muted mb-4">Protection Strength</h3>
            <div className="h-32">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data}>
                  <defs>
                    <linearGradient id="colorStrength" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="strength" stroke="#3b82f6" fillOpacity={1} fill="url(#colorStrength)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-between mt-4 text-xs font-mono">
              <span>SECURITY: 98%</span>
              <span className="text-primary">LEVEL: ELITE</span>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-9 space-y-8">
          {activeTab === "protect" && (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
              {/* Input Section */}
              <div className="space-y-6">
                <div className="glass-card relative overflow-hidden">
                  <div className="scanline" />
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                      <FileCode className="w-5 h-5 text-primary" />
                      Source Code
                    </h2>
                    <button 
                      onClick={() => setCode("")}
                      className="text-xs text-muted hover:text-white"
                    >
                      Clear
                    </button>
                  </div>
                  <textarea
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Paste your code here or drag and drop a file..."
                    className="w-full h-96 bg-black/40 border border-white/10 rounded-xl p-4 font-mono text-sm focus:outline-none focus:border-primary/50 transition-colors resize-none"
                  />
                  <div className="mt-4 flex gap-4">
                    <button 
                      onClick={handleAnalyze}
                      disabled={!code || isProcessing}
                      className="flex-1 glass py-2 flex items-center justify-center gap-2 hover:bg-white/10 disabled:opacity-50"
                    >
                      <Cpu className="w-4 h-4" /> Analyze
                    </button>
                    <button 
                      onClick={handleProtect}
                      disabled={!code || isProcessing}
                      className="flex-1 cyber-button flex items-center justify-center gap-2"
                    >
                      {isProcessing ? (
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                        >
                          <Zap className="w-4 h-4" />
                        </motion.div>
                      ) : (
                        <Play className="w-4 h-4" />
                      )}
                      Protect Now
                    </button>
                  </div>
                </div>

                {/* AI Analysis Result */}
                <AnimatePresence>
                  {analysis && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 20 }}
                      className="glass-card border-l-4 border-l-primary"
                    >
                      <h3 className="font-bold flex items-center gap-2 mb-2">
                        <Zap className="w-4 h-4 text-primary" />
                        AI Strategy Recommendation
                      </h3>
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div className="bg-white/5 p-3 rounded-lg">
                          <p className="text-xs text-muted uppercase">Risk Level</p>
                          <p className={cn(
                            "font-bold",
                            analysis.riskLevel === "High" ? "text-red-400" : "text-green-400"
                          )}>{analysis.riskLevel}</p>
                        </div>
                        <div className="bg-white/5 p-3 rounded-lg">
                          <p className="text-xs text-muted uppercase">Complexity</p>
                          <p className="font-bold text-primary">{analysis.complexityScore}/100</p>
                        </div>
                      </div>
                      <p className="text-sm text-muted mb-4">{analysis.reasoning}</p>
                      <div className="flex flex-wrap gap-2">
                        {analysis.suggestedTechniques.map((t: string) => (
                          <span key={t} className="text-[10px] bg-primary/10 text-primary px-2 py-1 rounded-full border border-primary/20">
                            {t}
                          </span>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Output & Pipeline Section */}
              <div className="space-y-6">
                <div className="glass-card min-h-[400px] flex flex-col">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                      <Lock className="w-5 h-5 text-primary" />
                      Protected Output
                    </h2>
                    {obfuscatedCode && (
                      <button className="text-primary hover:text-primary/80 flex items-center gap-1 text-sm font-bold">
                        <Download className="w-4 h-4" /> Download
                      </button>
                    )}
                  </div>
                  
                  {isProcessing || obfuscatedCode ? (
                    <div className="flex-1 flex flex-col">
                      <div className="flex-1 bg-black/40 border border-white/10 rounded-xl p-4 font-mono text-xs overflow-auto max-h-96">
                        {isProcessing ? (
                          <div className="space-y-2">
                            {logs.map((log, i) => (
                              <motion.div
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                key={i}
                                className="flex items-center gap-2 text-primary/80"
                              >
                                <span className="text-muted">[{new Date().toLocaleTimeString()}]</span>
                                {log}
                              </motion.div>
                            ))}
                            <div className="w-full bg-white/5 h-1 rounded-full mt-4 overflow-hidden">
                              <motion.div 
                                className="bg-primary h-full"
                                initial={{ width: 0 }}
                                animate={{ width: `${progress}%` }}
                              />
                            </div>
                          </div>
                        ) : (
                          <pre className="text-green-400/80">{obfuscatedCode}</pre>
                        )}
                      </div>
                      
                      {stats && (
                        <div className="mt-4 grid grid-cols-3 gap-4">
                          <div className="text-center">
                            <p className="text-[10px] text-muted uppercase">Size Increase</p>
                            <p className="text-lg font-bold text-primary">+{stats.increase}%</p>
                          </div>
                          <div className="text-center">
                            <p className="text-[10px] text-muted uppercase">Entropy</p>
                            <p className="text-lg font-bold text-accent">High</p>
                          </div>
                          <div className="text-center">
                            <p className="text-[10px] text-muted uppercase">Integrity</p>
                            <p className="text-lg font-bold text-green-400">Verified</p>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-white/5 rounded-xl">
                      <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4">
                        <Upload className="w-8 h-8 text-muted" />
                      </div>
                      <h3 className="font-bold mb-2">No Output Yet</h3>
                      <p className="text-sm text-muted">Upload and protect your code to see the results here.</p>
                    </div>
                  )}
                </div>

                {/* Protection Settings */}
                <div className="glass-card">
                  <h3 className="font-bold mb-4 flex items-center gap-2">
                    <Settings className="w-4 h-4 text-primary" />
                    Protection Parameters
                  </h3>
                  <div className="space-y-3">
                    {Object.entries(settings).map(([key, value]) => (
                      <div key={key} className="flex items-center justify-between p-2 hover:bg-white/5 rounded-lg transition-colors">
                        <div className="flex flex-col">
                          <span className="text-sm font-medium capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                          <span className="text-[10px] text-muted">Advanced static transformation</span>
                        </div>
                        <button
                          onClick={() => setSettings(prev => ({ ...prev, [key]: !value }))}
                          className={cn(
                            "w-10 h-5 rounded-full transition-colors relative",
                            value ? "bg-primary" : "bg-white/10"
                          )}
                        >
                          <motion.div
                            animate={{ x: value ? 20 : 2 }}
                            className="w-4 h-4 bg-white rounded-full absolute top-0.5"
                          />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "analytics" && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="glass-card">
                  <p className="text-xs text-muted uppercase mb-1">Total Protected</p>
                  <p className="text-3xl font-black">1,284 <span className="text-xs text-green-400 font-normal">+12%</span></p>
                </div>
                <div className="glass-card">
                  <p className="text-xs text-muted uppercase mb-1">Avg. Strength</p>
                  <p className="text-3xl font-black">94.2%</p>
                </div>
                <div className="glass-card">
                  <p className="text-xs text-muted uppercase mb-1">Threats Blocked</p>
                  <p className="text-3xl font-black text-red-400">42</p>
                </div>
              </div>
              
              <div className="glass-card h-[400px]">
                <h3 className="font-bold mb-6">Protection Performance (Last 30 Days)</h3>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={[
                    { name: "Mon", val: 400 },
                    { name: "Tue", val: 300 },
                    { name: "Wed", val: 600 },
                    { name: "Thu", val: 800 },
                    { name: "Fri", val: 500 },
                    { name: "Sat", val: 900 },
                    { name: "Sun", val: 1000 },
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                    <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                    <YAxis stroke="#64748b" fontSize={12} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: "#1e293b", border: "none", borderRadius: "12px" }}
                      itemStyle={{ color: "#3b82f6" }}
                    />
                    <Line type="monotone" dataKey="val" stroke="#3b82f6" strokeWidth={3} dot={{ fill: "#3b82f6" }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-20 pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4 text-muted text-sm">
        <p>© 2026 Aegis Cyber Systems. All rights reserved.</p>
        <div className="flex gap-6">
          <a href="#" className="hover:text-white transition-colors">Documentation</a>
          <a href="#" className="hover:text-white transition-colors">API Reference</a>
          <a href="#" className="hover:text-white transition-colors">Enterprise Support</a>
        </div>
      </footer>
    </div>
  );
}
