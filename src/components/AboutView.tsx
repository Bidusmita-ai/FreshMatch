import { useState } from 'react';
import { Sprout } from 'lucide-react';
import { Translations } from '../i18n/translations';

interface AboutViewProps {
  t: Translations;
}

const ABOUT_IMAGE = '/src/assets/images/kirana_tomato_crates_1798485298483.jpg';

export function AboutView({ t }: AboutViewProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <section className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch bg-[#FFFFFF] border border-[#E2DFD7] rounded-2xl overflow-hidden">
        <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center gap-3">
          <h1 className="font-display text-3xl font-bold text-[#1C1B18]">{t.about.title}</h1>
          <p className="text-base text-[#57554E] leading-relaxed">{t.about.subtitle}</p>
        </div>
        <div className="md:col-span-5 min-h-[200px] bg-[#EFEBE2]">
          {!imgFailed ? (
            <img
              src={ABOUT_IMAGE}
              alt="Sorted Grade A and Grade B fresh tomatoes in bamboo baskets at a neighborhood stall"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-6 text-[#57554E]">
              <Sprout className="w-10 h-10 text-[#C83226]" aria-hidden="true" />
            </div>
          )}
        </div>
      </section>

      <section className="bg-[#FFFFFF] border border-[#E2DFD7] rounded-2xl p-6 sm:p-8 space-y-5">
        <h2 className="font-display text-xl font-bold text-[#1C1B18]">{t.about.howTitle}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {t.about.howSteps.map((step) => (
            <div key={step.title} className="space-y-1.5">
              <h3 className="font-display text-base font-bold text-[#1C1B18]">{step.title}</h3>
              <p className="text-sm text-[#57554E] leading-relaxed">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-[#FFFFFF] border border-[#E2DFD7] rounded-2xl p-6 sm:p-8 space-y-4">
        <h2 className="font-display text-xl font-bold text-[#1C1B18]">{t.about.modelsTitle}</h2>
        <dl className="divide-y divide-[#ECE9E2] text-sm">
          {t.about.modelsItems.map((item) => (
            <div key={item.label} className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4">
              <dt className="font-semibold text-[#1C1B18]">{item.label}</dt>
              <dd className="sm:col-span-2 text-[#57554E] leading-relaxed">{item.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-[#FFFFFF] border border-[#E2DFD7] rounded-2xl p-6 space-y-2.5">
          <h2 className="font-display text-lg font-bold text-[#1C1B18]">{t.about.dataTitle}</h2>
          <p className="text-sm text-[#57554E] leading-relaxed">{t.about.dataBody}</p>
        </section>

        <section className="bg-[#FFFFFF] border border-[#E2DFD7] rounded-2xl p-6 space-y-2.5">
          <h2 className="font-display text-lg font-bold text-[#1C1B18]">{t.about.limitsTitle}</h2>
          <ul className="space-y-2 text-sm text-[#57554E] list-disc pl-5 leading-relaxed">
            {t.about.limitsItems.map((lim) => (
              <li key={lim}>{lim}</li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
