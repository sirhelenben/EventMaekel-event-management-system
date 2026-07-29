import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getAIInsights } from '../../api/stats';

function AIAnalytics() {
  const { t } = useTranslation();
  const [insights, setInsights] = useState(null);
  const [rawData, setRawData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasRun, setHasRun] = useState(false);

  const runAnalysis = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getAIInsights();
      setInsights(data.insights);
      setRawData(data.rawData);
      setHasRun(true);
    } catch (err) {
      setError(t('admin.insightsFailed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div className="flex items-center gap-2">
          <h1 className="font-display text-2xl text-ink dark:text-paper">{t('admin.aiAnalytics')}</h1>
          <span className="bg-violet text-white text-xs font-medium px-2 py-0.5 rounded">AI</span>
        </div>
        <button
          onClick={runAnalysis}
          disabled={loading}
          className="bg-violet text-white text-base font-medium px-5 py-3 rounded-lg disabled:opacity-60 w-fit"
        >
          {loading ? t('admin.analyzing') : hasRun ? t('admin.refreshInsights') : `${'\u2728'} ${t('admin.generateInsights')}`}
        </button>
      </div>

      {error && <p className="text-red-500 text-base mb-4">{error}</p>}

      {!hasRun && !loading && (
        <div className="bg-white dark:bg-[#211F2D] rounded-xl p-10 text-center">
          <p className="text-ink-70 dark:text-gray-400 text-base">{t('admin.insightsPrompt')}</p>
        </div>
      )}

      {loading && (
        <div className="bg-white dark:bg-[#211F2D] rounded-xl p-10 text-center">
          <p className="text-ink-70 dark:text-gray-400 text-base">{t('admin.analyzingData')}</p>
        </div>
      )}

      {insights && !loading && (
        <div className="bg-white dark:bg-[#211F2D] rounded-xl p-6 mb-6">
          <p className="font-medium text-base text-ink dark:text-paper mb-4">{t('admin.summary')}</p>
          <ul className="flex flex-col gap-3">
            {insights.map((point, i) => (
              <li key={i} className="flex gap-2.5 text-base text-ink-70 dark:text-gray-400">
                <span className="text-violet">•</span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {rawData && !loading && (
        <div className="bg-white dark:bg-[#211F2D] rounded-xl p-6">
          <p className="font-medium text-base text-ink dark:text-paper mb-4">{t('admin.underlyingData')}</p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
            <div>
              <p className="text-ink-70 dark:text-gray-400 text-sm">{t('admin.revenue')}</p>
              <p className="text-ink dark:text-paper text-xl font-medium">{rawData.totalRevenue} ETB</p>
            </div>
            <div>
              <p className="text-ink-70 dark:text-gray-400 text-sm">{t('admin.totalBookings')}</p>
              <p className="text-ink dark:text-paper text-xl font-medium">{rawData.totalBookings}</p>
            </div>
            <div>
              <p className="text-ink-70 dark:text-gray-400 text-sm">{t('admin.soldOutEvents')}</p>
              <p className="text-ink dark:text-paper text-xl font-medium">{rawData.soldOutEventsCount}</p>
            </div>
          </div>

          {rawData.revenueByCategory.length > 0 && (
            <>
              <p className="text-ink-70 dark:text-gray-400 text-sm mb-2">{t('admin.revenueByCategory')}</p>
              <div className="flex flex-col gap-1.5 mb-5">
                {rawData.revenueByCategory.map((c) => (
                  <div key={c.category} className="flex justify-between text-sm">
                    <span className="text-ink dark:text-paper">{c.category}</span>
                    <span className="text-ink-70 dark:text-gray-400">{c.revenue} ETB</span>
                  </div>
                ))}
              </div>
            </>
          )}

          {rawData.nearlySoldOutEvents.length > 0 && (
            <>
              <p className="text-ink-70 dark:text-gray-400 text-sm mb-2">{t('admin.nearlySoldOut')}</p>
              <div className="flex flex-col gap-1.5">
                {rawData.nearlySoldOutEvents.map((e) => (
                  <div key={e.name} className="flex justify-between text-sm">
                    <span className="text-ink dark:text-paper">{e.name}</span>
                    <span className="text-amber font-medium">
                      {e.seatsLeft}/{e.totalSeats} {t('admin.seatsLeft')}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default AIAnalytics;