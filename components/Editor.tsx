import React from 'react';
import { ClinicalStudy, Arm, ArmStyle, StudyDesignType } from '../types';
import { X, Plus, Trash2, Save, Palette, Layout } from 'lucide-react';

interface EditorProps {
  study: ClinicalStudy;
  onChange: (study: ClinicalStudy) => void;
  onClose: () => void;
}

const THEMES: Record<string, string[]> = {
  'Clinical': ['#3b82f6', '#64748b', '#6366f1', '#94a3b8'],
  'Vibrant': ['#ec4899', '#f97316', '#8b5cf6', '#06b6d4'],
  'Nature': ['#10b981', '#14b8a6', '#84cc16', '#22c55e'],
  'Ocean': ['#0ea5e9', '#06b6d4', '#3b82f6', '#6366f1'],
  'Warm': ['#ef4444', '#f59e0b', '#f43f5e', '#d946ef'],
  'Dark': ['#1e293b', '#334155', '#475569', '#64748b']
};

const getLabels = (type: string) => {
  if (type === 'Delphi') return { arm: 'Round', intervention: 'Round Activities', dosage: 'Voting Method', schedule: 'Threshold' };
  if (type === 'RWE' || type === 'Retrospective' || type === 'Observational') return { arm: 'Cohort', intervention: 'Description/Criteria', dosage: 'Data Source', schedule: 'Timeframe' };
  return { arm: 'Arm', intervention: 'Intervention', dosage: 'Dosage', schedule: 'Schedule' };
};

export const Editor: React.FC<EditorProps> = ({ study, onChange, onClose }) => {
  const labels = getLabels(study.designType);

  const updateField = (field: keyof ClinicalStudy, value: any) => {
    onChange({ ...study, [field]: value });
  };

  const updateNestedField = (parent: 'objectives' | 'endpoints', type: 'primary' | 'secondary', value: string[]) => {
    onChange({
      ...study,
      [parent]: {
        ...study[parent],
        [type]: value
      }
    });
  };

  const updateArm = (index: number, field: keyof Arm, value: string) => {
    const newArms = [...study.arms];
    newArms[index] = { ...newArms[index], [field]: value };
    onChange({ ...study, arms: newArms });
  };

  const addArm = () => {
    // Pick a random color for the new arm
    const colors = ["#3b82f6", "#10b981", "#8b5cf6", "#f59e0b", "#ef4444", "#ec4899"];
    const randomColor = colors[study.arms.length % colors.length];

    onChange({
      ...study,
      arms: [...study.arms, { name: `${labels.arm} ${study.arms.length + 1}`, intervention: '', dosage: '', schedule: '', color: randomColor, cardStyle: 'soft' }]
    });
  };

  const removeArm = (index: number) => {
    const newArms = study.arms.filter((_, i) => i !== index);
    onChange({ ...study, arms: newArms });
  };

  const applyTheme = (colors: string[]) => {
    const newArms = study.arms.map((arm, i) => ({
        ...arm,
        color: colors[i % colors.length]
    }));
    onChange({ ...study, arms: newArms });
  };

  const applyGlobalStyle = (style: ArmStyle) => {
    const newArms = study.arms.map(arm => ({ ...arm, cardStyle: style }));
    onChange({ ...study, arms: newArms });
  };

  return (
    <div className="fixed inset-y-0 right-0 w-full sm:w-[480px] bg-white shadow-2xl z-50 flex flex-col border-l border-slate-200">
      
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50/50 backdrop-blur">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Edit Study Design</h2>
          <p className="text-xs text-slate-500">Modify extracted parameters</p>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-500">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-8">
        
        {/* General Info */}
        <section className="space-y-4">
          <h3 className="text-sm font-bold text-indigo-600 uppercase tracking-wider mb-2">General Information</h3>
          <div className="grid grid-cols-1 gap-4">
            <div>
               <label className="label-text">Study Title</label>
               <input 
                 type="text" 
                 value={study.title} 
                 onChange={(e) => updateField('title', e.target.value)}
                 className="input-field" 
               />
            </div>
            <div className="grid grid-cols-2 gap-4">
               <div>
                  <label className="label-text">Phase / Type</label>
                  <input 
                    type="text"
                    value={study.phase} 
                    onChange={(e) => updateField('phase', e.target.value)}
                    className="input-field"
                    placeholder="e.g. Phase III or Retrospective"
                  />
               </div>
               <div>
                  <label className="label-text">Design Type</label>
                  <select 
                    value={study.designType} 
                    onChange={(e) => updateField('designType', e.target.value)}
                    className="input-field"
                  >
                    <option value="Parallel">Clinical: Parallel</option>
                    <option value="Crossover">Clinical: Crossover</option>
                    <option value="SingleGroup">Clinical: Single Group</option>
                    <option value="RWE">RWE (Real World)</option>
                    <option value="Retrospective">Retrospective</option>
                    <option value="Observational">Observational</option>
                    <option value="Delphi">Delphi Consensus</option>
                    <option value="SystematicReview">Systematic Review</option>
                  </select>
               </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
               <div>
                  <label className="label-text">Sample Size</label>
                  <input 
                    type="text" 
                    value={study.sampleSize} 
                    onChange={(e) => updateField('sampleSize', e.target.value)}
                    className="input-field" 
                  />
               </div>
               <div>
                  <label className="label-text">Duration</label>
                  <input 
                    type="text" 
                    value={study.duration} 
                    onChange={(e) => updateField('duration', e.target.value)}
                    className="input-field" 
                  />
               </div>
            </div>
             <div>
               <label className="label-text">Population / Data Source</label>
               <input 
                 type="text" 
                 value={study.population} 
                 onChange={(e) => updateField('population', e.target.value)}
                 className="input-field" 
               />
            </div>
          </div>
        </section>

        {/* Appearance */}
        <section className="space-y-4">
            <h3 className="text-sm font-bold text-indigo-600 uppercase tracking-wider flex items-center gap-2">
                Appearance
            </h3>
            
            <div className="space-y-2">
                 <label className="label-text flex items-center gap-1"><Layout className="w-3 h-3" /> Card Style</label>
                 <div className="grid grid-cols-3 gap-2">
                    {(['soft', 'solid', 'minimal'] as ArmStyle[]).map(style => (
                         <button
                            key={style}
                            onClick={() => applyGlobalStyle(style)}
                            className={`
                                py-2 px-3 rounded-lg text-xs font-medium border transition-all capitalize
                                ${study.arms[0]?.cardStyle === style 
                                    ? 'bg-indigo-50 border-indigo-200 text-indigo-700 ring-1 ring-indigo-200 shadow-sm' 
                                    : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                                }
                            `}
                         >
                            {style}
                         </button>
                    ))}
                 </div>
            </div>

            <div className="space-y-2">
                <label className="label-text flex items-center gap-1"><Palette className="w-3 h-3" /> Color Palette</label>
                <div className="grid grid-cols-2 gap-2">
                    {Object.entries(THEMES).map(([name, colors]) => (
                        <button
                            key={name}
                            onClick={() => applyTheme(colors)}
                            className="flex items-center gap-3 p-2 rounded-lg border border-slate-200 bg-white hover:border-indigo-300 hover:shadow-md hover:-translate-y-0.5 transition-all group"
                        >
                            <div className="flex -space-x-1.5 pl-1">
                                {colors.slice(0, 3).map((c, i) => (
                                    <div key={i} className="w-5 h-5 rounded-full border-2 border-white shadow-sm" style={{ backgroundColor: c }} />
                                ))}
                            </div>
                            <span className="text-xs text-slate-600 font-medium group-hover:text-slate-900">{name}</span>
                        </button>
                    ))}
                </div>
            </div>
        </section>

        {/* Arms / Groups / Rounds */}
        <section className="space-y-4 pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-indigo-600 uppercase tracking-wider">
               {study.designType === 'Delphi' ? 'Rounds' : (study.designType === 'RWE' || study.designType === 'Retrospective') ? 'Cohorts' : 'Arms'}
            </h3>
            <button 
              onClick={addArm}
              className="text-xs flex items-center gap-1 text-indigo-600 hover:text-indigo-800 font-medium"
            >
              <Plus className="w-3 h-3" /> Add {labels.arm}
            </button>
          </div>
          
          <div className="space-y-4">
            {study.arms.map((arm, idx) => (
              <div key={idx} className="p-4 bg-slate-50 rounded-lg border border-slate-200 relative group transition-all">
                <button 
                  onClick={() => removeArm(idx)}
                  className="absolute top-2 right-2 p-1 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <div className="grid grid-cols-1 gap-3">
                  <div className="flex items-center gap-3">
                    <div className="relative w-8 h-9 flex-shrink-0 group/color">
                      <input 
                        type="color" 
                        value={arm.color || '#3b82f6'} 
                        onChange={(e) => updateArm(idx, 'color', e.target.value)}
                        className="w-full h-full p-0 border-0 rounded overflow-hidden cursor-pointer shadow-sm"
                        title="Color"
                      />
                    </div>
                    <select
                        value={arm.cardStyle || 'soft'}
                        onChange={(e) => updateArm(idx, 'cardStyle', e.target.value)}
                        className="input-field w-24 text-xs"
                    >
                        <option value="soft">Soft</option>
                        <option value="solid">Solid</option>
                        <option value="minimal">Minimal</option>
                    </select>
                    
                    <input 
                      type="text" 
                      value={arm.name} 
                      onChange={(e) => updateArm(idx, 'name', e.target.value)}
                      className="input-field font-semibold text-slate-900 bg-white flex-1" 
                      placeholder={`${labels.arm} Name`}
                    />
                  </div>
                   <input 
                    type="text" 
                    value={arm.intervention} 
                    onChange={(e) => updateArm(idx, 'intervention', e.target.value)}
                    className="input-field text-sm" 
                    placeholder={labels.intervention}
                  />
                  {study.designType === 'Crossover' && (
                     <p className="text-[10px] text-slate-400 italic">Separate periods with " then " or " -> "</p>
                  )}
                  <div className="grid grid-cols-2 gap-2">
                     <input 
                      type="text" 
                      value={arm.dosage} 
                      onChange={(e) => updateArm(idx, 'dosage', e.target.value)}
                      className="input-field text-xs" 
                      placeholder={labels.dosage}
                    />
                     <input 
                      type="text" 
                      value={arm.schedule} 
                      onChange={(e) => updateArm(idx, 'schedule', e.target.value)}
                      className="input-field text-xs" 
                      placeholder={labels.schedule}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Objectives & Endpoints */}
        <section className="space-y-4 pt-4 border-t border-slate-100">
           <h3 className="text-sm font-bold text-indigo-600 uppercase tracking-wider">Objectives & {study.designType === 'Delphi' ? 'Consensus' : 'Endpoints'}</h3>
           <div>
              <label className="label-text">Primary</label>
              <textarea 
                value={study.objectives.primary.join('\n')}
                onChange={(e) => updateNestedField('objectives', 'primary', e.target.value.split('\n'))}
                className="input-field h-20"
              />
           </div>
            <div>
              <label className="label-text">{study.designType === 'Delphi' ? 'Consensus Criteria' : 'Primary Outcome'}</label>
              <textarea 
                value={study.endpoints.primary.join('\n')}
                onChange={(e) => updateNestedField('endpoints', 'primary', e.target.value.split('\n'))}
                className="input-field h-20"
              />
           </div>
        </section>

      </div>

      {/* Footer */}
      <div className="p-4 border-t border-slate-200 bg-slate-50">
        <button 
          onClick={onClose}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all shadow-md"
        >
          <Save className="w-4 h-4" />
          Apply Changes
        </button>
      </div>

       <style>{`
        .label-text {
          display: block;
          font-size: 0.75rem;
          font-weight: 600;
          color: #64748b;
          margin-bottom: 0.25rem;
          text-transform: uppercase;
        }
        .input-field {
          width: 100%;
          padding: 0.5rem 0.75rem;
          border-radius: 0.5rem;
          border: 1px solid #e2e8f0;
          font-size: 0.875rem;
          color: #334155;
          outline: none;
          transition: border-color 0.2s;
        }
        .input-field:focus {
          border-color: #6366f1;
          box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.1);
        }
      `}</style>
    </div>
  );
};