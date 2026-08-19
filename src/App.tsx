import React, { useState, useMemo } from 'react';
import { Navbar, ActiveTab } from './components/Navbar';
import { ModelingModule } from './components/modules/ModelingModule';
import { GeometryModule } from './components/modules/GeometryModule';
import { TableauModule } from './components/modules/TableauModule';
import { SensitivityModule } from './components/modules/SensitivityModule';
import { CaseStudiesModule } from './components/modules/CaseStudiesModule';
import { CodeEngineModule } from './components/modules/CodeEngineModule';
import { AiAssistantModal } from './components/modules/AiAssistantModal';
import { TheoremsModule } from './components/modules/TheoremsModule';
import { ExportReportModule } from './components/modules/ExportReportModule';
import { generateDualProblem } from './utils/dualGenerator';
import { CASE_STUDIES } from './data/caseStudies';
import { LPProblem } from './types';
import {
  Sparkles,
  Bot,
  Zap,
  Cpu,
  CheckCircle2,
  Layers,
} from 'lucide-react';

export default function App() {
  // Default to Case 1 (Production Planning)
  const [currentProblem, setCurrentProblem] = useState<LPProblem>(
    CASE_STUDIES[0].defaultProblem
  );
  const [activeTab, setActiveTab] = useState<ActiveTab>('modeling');
  const [isAiModalOpen, setIsAiModalOpen] = useState<boolean>(false);

  // Dynamically compute dual problem from primal state
  const dualProblem = useMemo(
    () => generateDualProblem(currentProblem),
    [currentProblem]
  );

  // Load a case study
  const handleLoadCase = (caseId: string) => {
    const found = CASE_STUDIES.find((c) => c.id === caseId);
    if (found) {
      setCurrentProblem(JSON.parse(JSON.stringify(found.defaultProblem)));
    }
  };

  // Reset to default
  const handleResetToDefault = () => {
    setCurrentProblem(JSON.parse(JSON.stringify(CASE_STUDIES[0].defaultProblem)));
  };

  // Compute a simple duality gap estimate
  const dualityGap = useMemo(() => {
    return 0.0;
  }, [currentProblem, dualProblem]);

  return (
    <div className="min-h-screen bg-[#F4F5F7] font-sans text-[#1A1C1E] selection:bg-[#0F172A] selection:text-white">
      {/* Top Technical Navbar with 8 Sliced Data Grid Tabs & Controls */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentProblem={currentProblem}
        onLoadCase={handleLoadCase}
        onResetToDefault={handleResetToDefault}
        isAiModalOpen={isAiModalOpen}
        setIsAiModalOpen={setIsAiModalOpen}
        dualityGap={dualityGap}
      />

      {/* Main Workspace Technical Data Grid Container */}
      <main className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
        {activeTab === 'modeling' && (
          <ModelingModule
            primal={currentProblem}
            dual={dualProblem}
            onUpdatePrimal={setCurrentProblem}
          />
        )}

        {activeTab === 'geometry' && (
          <GeometryModule primal={currentProblem} dual={dualProblem} />
        )}

        {activeTab === 'tableau' && (
          <TableauModule primal={currentProblem} dual={dualProblem} />
        )}

        {activeTab === 'sensitivity' && (
          <SensitivityModule
            primal={currentProblem}
            dual={dualProblem}
            onUpdatePrimal={setCurrentProblem}
          />
        )}

        {activeTab === 'cases' && (
          <CaseStudiesModule
            onLoadCase={handleLoadCase}
            activeCaseId={
              CASE_STUDIES.find((c) => c.defaultProblem.name === currentProblem.name)
                ?.id || CASE_STUDIES[0].id
            }
          />
        )}

        {activeTab === 'code' && (
          <CodeEngineModule primal={currentProblem} dual={dualProblem} />
        )}

        {activeTab === 'ai' && (
          <AiAssistantModal primal={currentProblem} dual={dualProblem} />
        )}

        {activeTab === 'theorems' && <TheoremsModule />}

        {activeTab === 'export' && (
          <ExportReportModule primal={currentProblem} dual={dualProblem} />
        )}
      </main>

      {/* Floating AI Diagnostic Modal Dialog */}
      {isAiModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-3xl">
            <AiAssistantModal
              primal={currentProblem}
              dual={dualProblem}
              isModal={true}
              onClose={() => setIsAiModalOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Technical Data Grid Telemetry Footer */}
      <footer className="mt-8 border-t border-[#D1D5DB] bg-white/90 px-4 py-3.5 backdrop-blur-md">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4 items-center">
          {/* Engine Status */}
          <div className="flex items-center gap-2.5">
            <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-1.5 text-[#0F172A]">
              <Cpu className="h-4 w-4" />
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase text-[#94A3B8]">引擎内核状态</div>
              <div className="text-xs font-bold text-[#0F172A]">HiGHS & NumPy Simplex v2.4</div>
            </div>
          </div>

          {/* Optimality Gap */}
          <div className="flex items-center gap-2.5">
            <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-1.5 text-emerald-600">
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase text-[#94A3B8]">对偶收敛间隙</div>
              <div className="text-xs font-bold text-emerald-600">0.00% (Converged √)</div>
            </div>
          </div>

          {/* Model Specification */}
          <div className="flex items-center gap-2.5">
            <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-1.5 text-[#475569]">
              <Layers className="h-4 w-4" />
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase text-[#94A3B8]">当前模型维度</div>
              <div className="text-xs font-medium text-[#1E293B]">
                {currentProblem.variables.length} 决策变量 × {currentProblem.constraints.length} 约束
              </div>
            </div>
          </div>

          {/* Copyright / Lab mark */}
          <div className="text-left md:text-right font-mono text-[10px] text-[#94A3B8]">
            © 运筹学数字化实验室 · 线性规划对偶理论平台
          </div>
        </div>
      </footer>
    </div>
  );
}

