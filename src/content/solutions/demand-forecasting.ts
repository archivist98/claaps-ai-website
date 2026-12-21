import type { SolutionRecord } from '@/types/solution';

export const demandForecasting: SolutionRecord = {
  slug: 'demand-forecasting',
  name: 'Demand forecasting',
  visibility: 'public',
  kind: 'example',
  order: 6,
  audience: 'Operations, supply and workforce planning teams',
  problem: 'Plans rely on last year’s numbers and experience.',
  summary:
    'Forecasts demand from your operational data and shows the likely range, so plans allow for uncertainty.',
  problemDetail: [
    'Staffing, stock and capacity plans are often built from last year’s figures adjusted by experience. Seasonal shifts, promotions and local events are hard to account for consistently.',
    'When plans miss, the result is idle capacity, or overstretched teams and empty shelves.',
  ],
  solution: [
    'The forecasting model learns patterns from your history, such as orders, calls or visits, together with factors you know matter, like holidays or promotions. It forecasts at the level you plan, for example by site and week.',
    'Each forecast comes with a likely range, and the model is checked against what actually happened so its accuracy stays visible.',
  ],
  categories: ['predictive-analytics', 'custom-ai'],
  teams: ['planning'],
  features: [
    {
      title: 'At your planning level',
      detail: 'Forecasts by site, product, channel or team, on the cycle you plan.',
    },
    {
      title: 'Ranges, not single numbers',
      detail: 'Each forecast shows a likely range so plans can allow for uncertainty.',
    },
    {
      title: 'Known drivers included',
      detail: 'Holidays, promotions and events can be added as inputs.',
    },
    {
      title: 'Accuracy tracked',
      detail: 'Forecasts are compared with actual results and accuracy is reported openly.',
    },
    {
      title: 'Delivered where you plan',
      detail: 'Results flow into the spreadsheets, dashboards or planning tools you already use.',
    },
  ],
  workflow: [
    {
      title: 'Gather data',
      detail: 'Historical activity and known drivers are collected and cleaned.',
    },
    { title: 'Model', detail: 'Forecasting models are trained and tested against past periods.' },
    { title: 'Forecast', detail: 'Forecasts and ranges are produced for each planning period.' },
    {
      title: 'Review and adjust',
      detail: 'Planners review forecasts, add context and track accuracy over time.',
    },
  ],
  handover: [
    'Planners approve forecasts before they drive staffing or orders.',
    'Unusual events the data cannot anticipate are added by planners.',
    'Large gaps between forecast and actual results trigger a review.',
  ],
  limits: [
    'Forecasts need enough history; new products or sites start with wider ranges.',
    'Sudden changes, such as a new competitor, are not predictable from past data.',
    'Data quality problems must be fixed at the source for lasting accuracy.',
  ],
  demoAsks: [
    'Use a sample of your own historical data.',
    'Compare forecasts with a period whose outcome you already know.',
    'Show how a planned promotion changes the forecast.',
  ],
  buildingBlocks: [
    'Data pipelines',
    'Time-series forecasting models',
    'Accuracy monitoring',
    'Dashboard or planning tool integration',
  ],
  visual: {
    image: 'solution-demand-forecast',
    description:
      'Example screen: a demand line that continues as a forecast inside a shaded range of likely values.',
  },
};
