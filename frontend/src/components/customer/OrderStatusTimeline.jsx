import React from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, Clock, PackageCheck, Store, CheckCheck, XCircle } from 'lucide-react';

const OrderStatusTimeline = ({ currentStatus }) => {
  const { t, i18n } = useTranslation();
  const isTa = i18n.language === 'ta';

  if (currentStatus === 'REJECTED') {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3 text-red-800">
        <XCircle className="w-6 h-6 text-red-600 shrink-0" />
        <div>
          <h4 className="font-bold text-sm">{t('status.REJECTED')}</h4>
          <p className="text-xs text-red-600">
            {isTa ? 'மன்னித்துக்கொள்ளுங்கள், இந்த முன்பதிவு நிராகரிக்கப்பட்டது.' : 'Sorry, this pre-order was cancelled or rejected.'}
          </p>
        </div>
      </div>
    );
  }

  const steps = [
    { key: 'PLACED', label: t('status.PLACED'), icon: Clock },
    { key: 'CONFIRMED', label: t('status.CONFIRMED'), icon: CheckCircle2 },
    { key: 'PREPARING', label: t('status.PREPARING'), icon: PackageCheck },
    { key: 'READY', label: t('status.READY'), icon: Store },
    { key: 'COLLECTED', label: t('status.COLLECTED'), icon: CheckCheck }
  ];

  const statusOrder = ['PLACED', 'CONFIRMED', 'PREPARING', 'READY', 'COLLECTED'];
  const currentIndex = statusOrder.indexOf(currentStatus);

  return (
    <div className="py-6 px-2">
      <div className="flex items-center justify-between relative max-w-2xl mx-auto">
        {/* Progress connecting line */}
        <div className="absolute top-5 left-[10%] right-[10%] h-1 bg-gray-200 -z-0">
          <div
            className="h-full bg-emerald-600 transition-all duration-500"
            style={{
              width: `${(Math.max(0, currentIndex) / (steps.length - 1)) * 100}%`
            }}
          />
        </div>

        {steps.map((step, idx) => {
          const Icon = step.icon;
          const isCompleted = idx <= currentIndex;
          const isCurrent = idx === currentIndex;

          return (
            <div key={step.key} className="flex flex-col items-center relative z-10">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                  isCurrent
                    ? 'bg-amber-400 border-amber-500 text-emerald-950 scale-110 shadow-lg ring-4 ring-amber-100'
                    : isCompleted
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : 'bg-white border-gray-300 text-gray-400'
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <span
                className={`text-[11px] sm:text-xs mt-2 font-bold text-center max-w-[70px] ${
                  isCurrent
                    ? 'text-emerald-900 font-extrabold'
                    : isCompleted
                    ? 'text-emerald-700'
                    : 'text-gray-400'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default OrderStatusTimeline;
