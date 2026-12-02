import React from 'react';
import { USER_PROFILE } from '../data/mockData';
import { Language, UserPreferences } from '../types/bharatguide';

interface SettingsViewProps {
  preferences: UserPreferences;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  preferences,
  onUpdatePreferences,
}) => {
  const lang: Language = preferences.language;

  return (
    <div className="max-w-[820px] mx-auto px-4 sm:px-8 py-8 space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B162C]">
          {lang === 'hi' ? 'सेटिंग्स' : 'Settings'}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600">
          {lang === 'hi'
            ? 'अपनी भाषा, उत्तर शैली और डेमो प्राथमिकताएँ प्रबंधित करें।'
            : 'Manage your preferred response language, explanation style, and prototype workspace settings.'}
        </p>
      </div>

      {/* Profile Summary */}
      <section className="bg-white rounded-2xl border border-slate-200/90 p-6 flex items-center gap-4">
        <img
          src={USER_PROFILE.avatarPath}
          alt={USER_PROFILE.name}
          referrerPolicy="no-referrer"
          className="w-14 h-14 rounded-full object-cover border border-slate-200 shrink-0"
        />
        <div>
          <h2 className="font-display text-base font-semibold text-[#0B162C]">
            {USER_PROFILE.name}
          </h2>
          <p className="text-sm text-slate-600">{USER_PROFILE.role[lang]}</p>
        </div>
      </section>

      {/* Language & Simplicity Preferences */}
      <section className="bg-white rounded-2xl border border-slate-200/90 divide-y divide-slate-100">
        <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-[15px] font-semibold text-[#0B162C]">
              {lang === 'hi' ? 'इंटरफ़ेस और उत्तर की भाषा' : 'Interface & Answer Language'}
            </h3>
            <p className="text-sm text-slate-600 mt-1">
              {lang === 'hi'
                ? 'अंग्रेज़ी और सरल हिंदी के बीच चुनें।'
                : 'Choose between English and simple Hindi across navigation and responses.'}
            </p>
          </div>
          <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200 self-start shrink-0">
            <button
              type="button"
              onClick={() => onUpdatePreferences({ language: 'en' })}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                preferences.language === 'en'
                  ? 'bg-white text-[#0B162C] shadow-xs'
                  : 'text-slate-600 hover:text-[#0B162C]'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onUpdatePreferences({ language: 'hi' })}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                preferences.language === 'hi'
                  ? 'bg-white text-[#0B162C] shadow-xs'
                  : 'text-slate-600 hover:text-[#0B162C]'
              }`}
            >
              हिन्दी
            </button>
          </div>
        </div>

        <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-[15px] font-semibold text-[#0B162C]">
              {lang === 'hi' ? 'व्याख्या का स्तर' : 'Explanation Style'}
            </h3>
            <p className="text-sm text-slate-600 mt-1">
              {lang === 'hi'
                ? 'सरल दैनिक भाषा या विस्तृत आधिकारिक शब्दावली चुनें।'
                : 'Control whether AI summaries emphasize plain language or official clause wording.'}
            </p>
          </div>
          <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200 self-start shrink-0">
            <button
              type="button"
              onClick={() => onUpdatePreferences({ explanationStyle: 'simple' })}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                preferences.explanationStyle === 'simple'
                  ? 'bg-white text-[#0B162C] shadow-xs'
                  : 'text-slate-600 hover:text-[#0B162C]'
              }`}
            >
              {lang === 'hi' ? 'सरल भाषा' : 'Plain Language'}
            </button>
            <button
              type="button"
              onClick={() => onUpdatePreferences({ explanationStyle: 'detailed' })}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                preferences.explanationStyle === 'detailed'
                  ? 'bg-white text-[#0B162C] shadow-xs'
                  : 'text-slate-600 hover:text-[#0B162C]'
              }`}
            >
              {lang === 'hi' ? 'विस्तृत विवरण' : 'Detailed Terms'}
            </button>
          </div>
        </div>

        <div className="p-6 space-y-2">
          <h3 className="font-display text-[15px] font-semibold text-[#0B162C]">
            {lang === 'hi' ? 'बैकएंड एकीकरण स्थिति' : 'Architecture Readiness'}
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            {lang === 'hi'
              ? 'यह फ्रंटएंड प्रोटोटाइप मॉक RAG सेवा लेयर (`src/services/mockRagService.ts`) का उपयोग करता है, जिसे आसानी से Python FastAPI और वेक्टर सर्च पाइपलाइन से जोड़ा जा सकता है।'
              : 'This frontend prototype uses a clean service adapter (src/services/mockRagService.ts) structured for drop-in connection to a Python FastAPI + RAG retrieval pipeline.'}
          </p>
        </div>
      </section>
    </div>
  );
};
