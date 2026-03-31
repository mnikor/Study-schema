import React from 'react';
import { ClinicalStudy, Arm } from '../types';
import { 
  Users, Shuffle, ArrowRight, Activity, Clock, FlaskConical, 
  GitCommitHorizontal, Database, FileText, Vote, ScrollText, Scale, Search, History
} from 'lucide-react';

interface SchemaVisualizerProps {
  study: ClinicalStudy;
}

// Helper to safely stringify values
const safeString = (val: any) => {
  if (val === null || val === undefined) return "";
  return String(val);
};

// Helper to split crossover interventions safely
const splitIntervention = (text: any): string[] => {
  const str = safeString(text);
  if (!str) return ["TBD"];
  const parts = str.split(/ then | -> | followed by | \/ /i);
  return parts.length > 1 ? parts : [str];
};

// --- CONFIGURATION HELPER ---
// Returns labels and icons based on study type
const getStudyConfig = (type: string) => {
  switch (type) {
    case 'Delphi':
      return {
        step1Label: 'Panel Selection',
        step1Icon: Users,
        step2Label: 'Methodology',
        step2Icon: FileText,
        armLabel: 'Round',
        armIcon: Vote, // Voting icon
        analysisLabel: 'Consensus',
        analysisIcon: ScrollText
      };
    case 'RWE':
    case 'Retrospective':
    case 'Observational':
      return {
        step1Label: 'Data Source',
        step1Icon: Database,
        step2Label: 'Cohort Selection',
        step2Icon: Scale, // Balancing/Selection
        armLabel: 'Cohort',
        armIcon: History,
        analysisLabel: 'Outcomes',
        analysisIcon: Activity
      };
    case 'SystematicReview':
      return {
        step1Label: 'Search Strategy',
        step1Icon: Search,
        step2Label: 'Screening',
        step2Icon: FileText,
        armLabel: 'Group',
        armIcon: FileText,
        analysisLabel: 'Synthesis',
        analysisIcon: ScrollText
      };
    default: // Parallel, Crossover, SingleGroup
      return {
        step1Label: 'Screening',
        step1Icon: Users,
        step2Label: 'Randomization',
        step2Icon: Shuffle,
        armLabel: 'Arm',
        armIcon: FlaskConical,
        analysisLabel: 'Analysis',
        analysisIcon: Activity
      };
  }
};

const ArmCard: React.FC<{ arm: Arm; totalArms: number; index: number; designType: string; config: any }> = ({ arm, totalArms, index, designType, config }) => {
  const isCrossover = designType === 'Crossover';
  const interventionParts = isCrossover ? splitIntervention(arm.intervention) : [safeString(arm.intervention) || "TBD"];
  
  const isFirst = index === 0;
  const isLast = index === totalArms - 1;
  
  const customColor = arm.color || '#64748b';
  const cardStyleVariant = arm.cardStyle || 'soft';

  // --- Style Variants ---
  let cardStyle: React.CSSProperties = {};
  let headerStyle: React.CSSProperties = {};
  let bodyStyle: React.CSSProperties = {};
  let textStyle: React.CSSProperties = {};
  let subTextStyle: React.CSSProperties = {};
  let iconColor = customColor;

  if (cardStyleVariant === 'solid') {
    cardStyle = { backgroundColor: customColor, borderColor: customColor, color: 'white' };
    headerStyle = { backgroundColor: 'rgba(255, 255, 255, 0.1)', borderBottomColor: 'rgba(255, 255, 255, 0.2)' };
    bodyStyle = { backgroundColor: 'transparent' };
    textStyle = { color: 'white' };
    subTextStyle = { color: 'rgba(255, 255, 255, 0.8)' };
    iconColor = 'white';
  } else if (cardStyleVariant === 'minimal') {
    cardStyle = { backgroundColor: 'white', borderColor: customColor, borderWidth: '2px' };
    headerStyle = { backgroundColor: 'white', borderBottom: `1px solid ${customColor}30`, color: customColor };
    bodyStyle = { backgroundColor: 'white' };
    textStyle = { color: '#1e293b' };
    subTextStyle = { color: '#64748b' };
  } else {
    cardStyle = { backgroundColor: 'white', borderColor: `${customColor}60` };
    headerStyle = { backgroundColor: `${customColor}15`, borderBottomColor: `${customColor}30`, color: customColor };
    bodyStyle = { backgroundColor: 'white' };
    textStyle = { color: '#1e293b' };
    subTextStyle = { color: '#64748b' };
  }

  const Icon = config.armIcon;

  return (
    <div className="relative flex flex-col items-center group">
      {/* Branching Logic - Only show if > 1 arm */}
      {totalArms > 1 && (
        <>
          <div className="absolute -left-8 top-1/2 w-8 border-t-2 border-slate-300 transform -translate-y-1/2"></div>
          <>
             {!isFirst && (
               <div className="absolute -left-8 top-0 h-1/2 border-l-2 border-slate-300"></div>
             )}
             {!isLast && (
               <div className="absolute -left-8 top-1/2 h-1/2 border-l-2 border-slate-300"></div>
             )}
          </>
        </>
      )}

      {totalArms === 1 && (
         <div className="absolute -left-8 top-1/2 w-8 border-t-2 border-slate-300 transform -translate-y-1/2"></div>
      )}

      <div className="flex items-center gap-3">
        {interventionParts.map((part, partIdx) => (
          <React.Fragment key={partIdx}>
            {partIdx > 0 && (
               <div className="flex flex-col items-center px-1">
                  <ArrowRight className="w-5 h-5 text-slate-400" />
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide mt-1">Washout</span>
               </div>
            )}

            <div 
              className="relative w-80 rounded-xl border-2 shadow-sm transition-all duration-300 hover:shadow-md cursor-default flex flex-col overflow-hidden"
              style={cardStyle}
            >
              <div className="px-4 py-3 border-b flex items-start justify-between gap-3" style={headerStyle}>
                 <span 
                   className="text-[11px] font-bold uppercase tracking-wider leading-snug"
                   style={{ color: cardStyleVariant === 'solid' ? 'white' : customColor }}
                 >
                   {arm.name || `Group ${index + 1}`} {isCrossover && <span className="opacity-80 block mt-1 normal-case font-semibold">- Period {partIdx + 1}</span>}
                 </span>
                 <Icon className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: iconColor }} />
              </div>

              <div className="p-4" style={bodyStyle}>
                <h4 className="font-bold text-sm mb-3 leading-snug break-words" style={textStyle}>{safeString(part).trim() || "TBD"}</h4>
                
                <div className="text-xs flex flex-col gap-1.5" style={subTextStyle}>
                   {arm.dosage && (
                     <div className="flex items-start gap-2">
                       <span className="opacity-50 mt-0.5">•</span>
                       <span className="break-words">{arm.dosage}</span>
                     </div>
                   )}
                   {arm.schedule && (
                     <div className="flex items-start gap-2">
                       <span className="opacity-50 mt-0.5">•</span>
                       <span className="break-words">{arm.schedule}</span>
                     </div>
                   )}
                </div>
              </div>
              
              {partIdx === interventionParts.length - 1 && (
                <div className="absolute -right-2 top-1/2 w-4 h-4 bg-white border-2 border-slate-300 rounded-full transform -translate-y-1/2 translate-x-1/2 z-10 hidden md:block"></div>
              )}
            </div>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

export const SchemaVisualizer: React.FC<SchemaVisualizerProps> = ({ study }) => {
  const isSingleGroup = study.designType === 'SingleGroup' || (study.arms && study.arms.length === 1);
  const config = getStudyConfig(study.designType);
  const Step1Icon = config.step1Icon;
  const Step2Icon = config.step2Icon;
  const AnalysisIcon = config.analysisIcon;
  
  // Safety check for arms
  const safeArms = study.arms || [];

  return (
    <div className="min-w-fit min-h-[500px] flex flex-col items-center p-10 mx-auto bg-white rounded-xl shadow-sm">
      
      {/* --- DIAGRAM SECTION --- */}
      <div className="flex flex-row items-center gap-8 mb-16">
        
        {/* STEP 1: Population / Data Source */}
        <div className="flex flex-col items-center gap-4">
          <div className="bg-slate-900 text-white p-5 rounded-xl w-60 shadow-xl relative group hover:scale-105 transition-transform">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-1.5 bg-slate-800 rounded-lg">
                <Step1Icon className="w-4 h-4 text-blue-400" />
              </div>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Step 1</h3>
                <p className="font-semibold text-sm">{config.step1Label}</p>
              </div>
            </div>
            <div className="space-y-2 text-xs text-slate-300">
               <div className="border-t border-slate-700 pt-2">
                 <span className="block text-[10px] text-slate-500 uppercase mb-1 font-bold">Details</span>
                 <span className="text-white font-medium leading-relaxed block break-words">{study.population || "TBD"}</span>
               </div>
               <div className="pt-1">
                 <span className="block text-[10px] text-slate-500 uppercase mb-1 font-bold">Size</span>
                 <span className="text-white font-medium break-words">{study.sampleSize || "N/A"}</span>
               </div>
            </div>
            <div className="absolute -right-2.5 top-1/2 w-5 h-5 bg-slate-900 rotate-45 transform -translate-y-1/2 border-t border-r border-slate-800"></div>
          </div>
        </div>

        <ArrowRight className="w-6 h-6 text-slate-300 flex-shrink-0" />

        {/* STEP 2: Randomization / Selection / Methodology */}
        {!isSingleGroup ? (
          <>
            <div className="flex flex-col items-center relative">
              <div className="w-20 h-20 rounded-full border-[3px] border-slate-200 bg-white flex flex-col items-center justify-center z-10 shadow-sm hover:border-indigo-300 transition-colors">
                <Step2Icon className="w-6 h-6 text-indigo-500 mb-1" />
                {study.randomization?.ratio && study.randomization.ratio !== 'N/A' && (
                  <span className="text-[9px] font-bold text-slate-500 uppercase">Ratio {study.randomization.ratio}</span>
                )}
              </div>
              <div className="absolute top-20 pt-2 w-32 text-center">
                 <span className="text-[10px] text-slate-400 font-medium bg-white px-2 py-1 rounded border border-slate-100 shadow-sm inline-block break-words">
                   {study.randomization?.method || config.step2Label}
                 </span>
              </div>
            </div>
            <div className="w-8 h-0.5 bg-slate-300 rounded-full flex-shrink-0"></div>
          </>
        ) : (
          /* Single Group / Round Direct Flow */
          <>
            <div className="flex flex-col items-center relative">
               <div className="w-16 h-16 rounded-xl border-[3px] border-slate-200 bg-white flex flex-col items-center justify-center z-10 shadow-sm">
                <GitCommitHorizontal className="w-6 h-6 text-emerald-500 mb-0.5" />
                <span className="text-[9px] font-bold text-slate-500 uppercase">Start</span>
              </div>
            </div>
             <div className="w-8 h-0.5 bg-slate-300 rounded-full flex-shrink-0"></div>
          </>
        )}

        {/* STEP 3: Arms / Cohorts / Rounds */}
        <div className="flex flex-col gap-6 py-4 justify-center">
          {safeArms.map((arm, idx) => (
            <ArmCard 
              key={idx} 
              arm={arm} 
              index={idx} 
              totalArms={safeArms.length} 
              designType={study.designType}
              config={config}
            />
          ))}
        </div>

        <div className="h-full flex items-center">
           <ArrowRight className="w-6 h-6 text-slate-300 flex-shrink-0" />
        </div>

        {/* STEP 4: Analysis / Endpoint */}
        <div className="flex flex-col items-center gap-4">
          <div className="bg-white border-2 border-slate-200 p-5 rounded-xl w-60 shadow-lg relative hover:border-rose-200 transition-colors">
             <div className="flex items-center gap-3 mb-3">
              <div className="p-1.5 bg-slate-50 rounded-lg">
                <AnalysisIcon className="w-4 h-4 text-rose-500" />
              </div>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Step {isSingleGroup ? 3 : 4}</h3>
                <p className="font-semibold text-slate-800 text-sm">{config.analysisLabel}</p>
              </div>
            </div>
            
             <div className="space-y-2">
               <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Primary Outcome</p>
                  <p className="text-xs font-medium text-slate-700 bg-slate-50 p-2.5 rounded border border-slate-100 leading-snug break-words">
                    {(study.endpoints?.primary && safeString(study.endpoints.primary[0])) || "TBD"}
                  </p>
               </div>
               <div className="flex items-center gap-2 text-[10px] text-slate-500 mt-2 bg-slate-50 px-3 py-1.5 rounded-full w-fit">
                 <Clock className="w-3.5 h-3.5 flex-shrink-0" />
                 <span className="font-medium">{study.duration || "N/A"}</span>
               </div>
            </div>
          </div>
        </div>

      </div>

      {/* --- DETAILS SECTION --- */}
      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-12 pt-12 border-t border-slate-200">
        
        {/* Objectives */}
        <div>
          <h3 className="font-bold text-lg text-slate-800 mb-6 flex items-center gap-2">
            <span className="w-1.5 h-6 bg-blue-500 rounded-full"></span>
            Objectives
          </h3>
          <div className="space-y-6">
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Primary</span>
              <ul className="space-y-3">
                {(study.objectives?.primary || []).map((obj, i) => (
                  <li key={i} className="flex gap-3 text-slate-700 text-sm leading-relaxed">
                    <span className="text-blue-500 font-bold mt-0.5">•</span>
                    {safeString(obj)}
                  </li>
                ))}
              </ul>
            </div>
            {(study.objectives?.secondary || []).length > 0 && (
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Secondary</span>
                <ul className="space-y-3">
                  {study.objectives.secondary.map((obj, i) => (
                    <li key={i} className="flex gap-3 text-slate-600 text-sm leading-relaxed">
                      <span className="text-slate-300 font-bold mt-0.5">•</span>
                      {safeString(obj)}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Endpoints */}
        <div>
          <h3 className="font-bold text-lg text-slate-800 mb-6 flex items-center gap-2">
            <span className="w-1.5 h-6 bg-emerald-500 rounded-full"></span>
            {config.analysisLabel}
          </h3>
          <div className="space-y-6">
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Primary</span>
              <ul className="space-y-3">
                {(study.endpoints?.primary || []).map((ep, i) => (
                  <li key={i} className="flex gap-3 text-slate-700 text-sm leading-relaxed">
                    <span className="text-emerald-500 font-bold mt-0.5">•</span>
                    {safeString(ep)}
                  </li>
                ))}
              </ul>
            </div>
            {(study.endpoints?.secondary || []).length > 0 && (
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Secondary</span>
                <ul className="space-y-3">
                  {study.endpoints.secondary.map((ep, i) => (
                    <li key={i} className="flex gap-3 text-slate-600 text-sm leading-relaxed">
                      <span className="text-slate-300 font-bold mt-0.5">•</span>
                      {safeString(ep)}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};