import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  TrendingUp,
  ArrowRight,
  Database,
  Coins,
  ShieldCheck,
  Search,
  FileSpreadsheet,
  RefreshCw,
  Info,
} from 'lucide-react';
import { fetchCompaniesCatalog } from '../services/api';
import { AddCompanyModal } from '../components/common/AddCompanyModal';
import { DatasetDetailsModal } from '../components/common/DatasetDetailsModal';
import { DataSourceModal } from '../components/common/DataSourceModal';
import { ViewDatasetModal } from '../components/common/ViewDatasetModal';
import { RemoveDatasetDialog } from '../components/common/RemoveDatasetDialog';
import type { CompanyMetadata } from '../types';

type RetailSummary = {
  sourceRows: number;
  includedRows: number;
  from: string;
  through: string;
  orders: number;
  customers: number;
  sha256: string;
  months: { month: string; sales: number; credits: number }[];
};

const onlineRetail: RetailSummary | null = {
  "sourceRows": 541909,
  "includedRows": 539392,
  "from": "2010-12-01",
  "through": "2011-12-09",
  "orders": 19960,
  "customers": 4338,
  "sha256": "a2f79bbdd4463df6db8a3f5a50b9c980ae8f645a370bf5e2c0d6097f9e817b05",
  "months": [
    {
      "month": "2010-12",
      "sales": 82374614,
      "credits": 7478912
    },
    {
      "month": "2011-01",
      "sales": 69136456,
      "credits": 13136430
    },
    {
      "month": "2011-02",
      "sales": 52363189,
      "credits": 2556924
    },
    {
      "month": "2011-03",
      "sales": 71763936,
      "credits": 3437228
    },
    {
      "month": "2011-04",
      "sales": 53780862,
      "credits": 4460150
    },
    {
      "month": "2011-05",
      "sales": 77053602,
      "credits": 4720251
    },
    {
      "month": "2011-06",
      "sales": 76173990,
      "credits": 7061678
    },
    {
      "month": "2011-07",
      "sales": 71922119,
      "credits": 3792108
    },
    {
      "month": "2011-08",
      "sales": 75913838,
      "credits": 5433375
    },
    {
      "month": "2011-09",
      "sales": 105859017,
      "credits": 3890255
    },
    {
      "month": "2011-10",
      "sales": 115497930,
      "credits": 8427463
    },
    {
      "month": "2011-11",
      "sales": 150949633,
      "credits": 4774008
    },
    {
      "month": "2011-12",
      "sales": 63879268,
      "credits": 20512467
    }
  ]
};
// ECB reference rates on 11 December 2026, expressed as units per euro.
const referenceRates = { EUR: 1, INR: 100.004, USD: 1.082, GBP: 0.83505, BRL: 6.2078 };
type ReportCurrency = keyof typeof referenceRates;
type DisplayCurrency = ReportCurrency | 'original';
const currencyLabels: Record<ReportCurrency, string> = {
  EUR: 'Euro', INR: 'Indian rupee', USD: 'US dollar', GBP: 'British pound', BRL: 'Brazilian real',
};
const currencyLocales: Record<ReportCurrency, string> = {
  EUR: 'en-IE', INR: 'en-IN', USD: 'en-US', GBP: 'en-GB', BRL: 'pt-BR',
};

function moneyFormatter(source: ReportCurrency, preference: DisplayCurrency) {
  const target = preference === 'original' ? source : preference;
  const formatter = new Intl.NumberFormat(currencyLocales[target], {
    style: 'currency', currency: target,
  });
  const rate = referenceRates[target] / referenceRates[source];
  return (minorUnits: number) => formatter.format(minorUnits / 100 * rate);
}
const wholeNumber = new Intl.NumberFormat('en-GB');
const monthLabel = new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });

function PublicRetailDashboard({ summary, displayCurrency }: { summary: RetailSummary; displayCurrency: DisplayCurrency }) {
  const format = moneyFormatter('GBP', displayCurrency);
  const sales = summary.months.reduce((total, month) => total + month.sales, 0);
  const credits = summary.months.reduce((total, month) => total + month.credits, 0);
  const maximumSales = Math.max(1, ...summary.months.map((month) => month.sales));
  const metrics = [
    { label: 'Gross sales', value: format(sales) },
    { label: 'Credits and cancellations', value: format(credits) },
    { label: 'Net sales', value: format(sales - credits) },
    { label: 'Sales invoices', value: wholeNumber.format(summary.orders) },
    { label: 'Identified customers', value: wholeNumber.format(summary.customers) },
  ];

  return (
    <section className="space-y-5 py-6" aria-labelledby="retail-title">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-sky-300">UCI Machine Learning Repository</p>
          <h2 id="retail-title" className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">UK Online Retailer</h2>
          <p className="mt-1 text-sm text-slate-300">{summary.from} to {summary.through} · {wholeNumber.format(summary.sourceRows)} source rows · Source currency GBP</p>
        </div>
        <a className="rounded-md border border-slate-600 px-4 py-2 text-sm font-semibold text-sky-200 hover:bg-slate-800" href="https://doi.org/10.24432/C5BW33">View source dataset</a>
      </div>
      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {metrics.map(({ label, value }) => (
          <div key={label} className={label === 'Net sales' ? 'rounded-xl border border-sky-600 bg-sky-950 p-4' : 'rounded-xl border border-slate-700 bg-slate-900 p-4'}>
            <dt className="text-sm text-slate-300">{label}</dt>
            <dd className="mt-2 text-2xl font-semibold tracking-tight text-white tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <TrendAnalysis monthly={summary.months.map(({ month, sales }) => [month, sales])} format={format} sales />
      <div className="rounded-xl border border-slate-700 bg-slate-900 p-4 sm:p-6">
        <h3 className="text-lg font-semibold text-white">Monthly gross sales</h3>
        <p className="mt-1 text-sm text-slate-300">December 2011 covers only the first nine days.</p>
        <ul className="mt-5 space-y-3" aria-label="Monthly gross sales values">
          {summary.months.map(({ month, sales: monthlySales }) => (
            <li key={month} className="grid grid-cols-[5rem_minmax(0,1fr)_auto] items-center gap-3 text-sm">
              <time dateTime={month} className="text-slate-300">{monthLabel.format(new Date(month + '-01T00:00:00Z'))}</time>
              <div className="h-2 rounded-full bg-slate-800" aria-hidden="true">
                <div className="h-2 rounded-full bg-sky-400" style={{ width: `${monthlySales / maximumSales * 100}%` }} />
              </div>
              <span className="min-w-24 text-right font-medium text-white tabular-nums">{format(monthlySales)}</span>
            </li>
          ))}
        </ul>
      </div>
      <details className="rounded-xl border border-slate-700 bg-slate-900 p-4 text-sm text-slate-300 sm:p-5">
        <summary className="cursor-pointer font-semibold text-white">Data source and metric definitions</summary>
        <div className="mt-3 space-y-2">
          <p>Chen, D. (2015). Online Retail. UCI Machine Learning Repository. <a className="text-sky-300 underline" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. The dashboard aggregates the original transaction export.</p>
          <p>{wholeNumber.format(summary.includedRows)} lines have a nonzero quantity and a positive unit price. Gross sales sum quantity × price on positive, noncancelled lines. Credits sum the absolute value of negative-quantity or cancelled lines. Net sales subtract credits from gross sales.</p>
          <p>Invoice and customer counts use distinct IDs on gross sales lines. Blank customer IDs are excluded from the customer count. The source has no cost data, so profit is unavailable.</p>
          <p className="break-all">Source CSV SHA-256: {summary.sha256}</p>
        </div>
      </details>
    </section>
  );
}

type MonthlySeries = [month: string, value: number][];

const additionalRetailers: {
  olist: { from: string; through: string; sourceOrders: number; deliveredOrders: number; buyers: number; deliveredItems: number; months: MonthlySeries };
  apparel: { clicks: number; sessions: number; clothingModels: number; months: MonthlySeries };
} = {"olist":{"from":"2016-09-15","through":"2018-08-29","sourceOrders":99441,"deliveredOrders":96478,"buyers":93358,"deliveredItems":110197,"months":[["2016-09",13497],["2016-10",4032511],["2016-12",1090],["2017-01",11179836],["2017-02",23422340],["2017-03",35919885],["2017-04",34066968],["2017-05",48933825],["2017-06",42192337],["2017-07",48160452],["2017-08",55469970],["2017-09",60739967],["2017-10",64824765],["2017-11",98776537],["2017-12",72603319],["2018-01",92464500],["2018-02",82643713],["2018-03",95335625],["2018-04",97353409],["2018-05",97754469],["2018-06",85607786],["2018-07",86795346],["2018-08",83857664]]},"apparel":{"clicks":165474,"sessions":24026,"clothingModels":217,"months":[["2008-04",48199],["2008-05",35654],["2008-06",32242],["2008-07",35231],["2008-08",14148]]}};

function formatMonth(month: string) {
  return monthLabel.format(new Date(month + '-01T00:00:00Z'));
}

function SeriesChart({ title, monthly, format }: { title: string; monthly: MonthlySeries; format: (value: number) => string }) {
  const maximum = Math.max(1, ...monthly.map(([, value]) => value));
  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900 p-4 sm:p-6">
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      <ul className="mt-5 space-y-3" aria-label={title}>
        {monthly.map(([month, value]) => (
          <li key={month} className="grid grid-cols-[5rem_minmax(0,1fr)_auto] items-center gap-3 text-sm">
            <time dateTime={month} className="text-slate-300">{formatMonth(month)}</time>
            <div className="h-2 rounded-full bg-slate-800" aria-hidden="true">
              <div className="h-2 rounded-full bg-sky-400" style={{ width: `${value / maximum * 100}%` }} />
            </div>
            <span className="text-right font-medium text-white tabular-nums">{format(value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TrendAnalysis({ monthly, format, sales, finalMonthComplete = false }: { monthly: MonthlySeries; format: (value: number) => string; sales: boolean; finalMonthComplete?: boolean }) {
  const highest = monthly.reduce((best, month) => month[1] > best[1] ? month : best);
  const history = (finalMonthComplete ? monthly : monthly.slice(0, -1)).slice(-6);
  const baseline = history.reduce((total, [, value]) => total + value, 0) / history.length;
  const lastObserved = monthly[monthly.length - 1][0];
  const forecastMonth = new Date(lastObserved + '-01T00:00:00Z');
  forecastMonth.setUTCMonth(forecastMonth.getUTCMonth() + 1);
  return (
    <div className={`grid gap-4 ${sales ? 'md:grid-cols-2' : ''}`}>
      <section className="rounded-xl border border-slate-700 bg-slate-900 p-4 sm:p-6" aria-label="Data insights">
        <h3 className="font-semibold text-white">Data insights</h3>
        <p className="mt-2 text-sm text-slate-300">The highest recorded month was <strong className="text-white">{formatMonth(highest[0])}</strong> at <strong className="text-white">{format(highest[1])}</strong>.</p>
        <p className="mt-2 text-sm text-slate-300">{sales ? 'The chart shows recorded sales during the source period.' : 'These observations describe browsing activity.'}</p>
      </section>
      {sales && (
        <section className="rounded-xl border border-slate-700 bg-slate-900 p-4 sm:p-6" aria-label="Revenue forecast">
          <h3 className="font-semibold text-white">Historical forecast</h3>
          <p className="mt-2 text-xl font-semibold text-white">{format(baseline)}</p>
          <p className="mt-1 text-sm text-slate-300">Baseline estimate for {monthLabel.format(forecastMonth)}. It uses the mean of the last six complete months in the dataset. This is a historical model estimate.</p>
        </section>
      )}
    </div>
  );
}

function AdditionalRetailDashboard({ retailer, displayCurrency }: { retailer: 'olist' | 'apparel'; displayCurrency: DisplayCurrency }) {
  const isOlist = retailer === 'olist';
  const { olist, apparel } = additionalRetailers;
  const monthly = isOlist ? olist.months : apparel.months;
  const format = isOlist ? moneyFormatter('BRL', displayCurrency) : (value: number) => wholeNumber.format(value);
  const title = isOlist ? 'Olist Marketplace' : 'Online Maternity Apparel Retailer';
  const sourceUrl = isOlist ? 'https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce' : 'https://doi.org/10.24432/C5QK7X';
  const metrics = isOlist ? [
    ['Merchandise sales', format(monthly.reduce((total, [, value]) => total + value, 0))],
    ['Delivered orders', wholeNumber.format(olist.deliveredOrders)],
    ['Unique buyers', wholeNumber.format(olist.buyers)],
    ['Delivered line items', wholeNumber.format(olist.deliveredItems)],
  ] : [
    ['Recorded clicks', wholeNumber.format(apparel.clicks)],
    ['Unique sessions', wholeNumber.format(apparel.sessions)],
    ['Clothing models viewed', wholeNumber.format(apparel.clothingModels)],
    ['Clicks per session', (apparel.clicks / apparel.sessions).toFixed(2)],
  ];

  return (
    <section className="space-y-5 py-6" aria-labelledby="additional-retailer-title">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-sky-300">{isOlist ? 'Brazilian E-Commerce Public Dataset by Olist' : 'UCI Machine Learning Repository · Anonymized retailer'}</p>
          <h2 id="additional-retailer-title" className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">{title}</h2>
          <p className="mt-1 text-sm text-slate-300">{isOlist ? `${olist.from} to ${olist.through} · ${wholeNumber.format(olist.sourceOrders)} source orders · Source currency BRL` : 'April to August 2008 · Clickstream activity'}</p>
        </div>
        <a className="rounded-md border border-slate-600 px-4 py-2 text-sm font-semibold text-sky-200 hover:bg-slate-800" href={sourceUrl}>View source dataset</a>
      </div>
      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(([label, value], index) => (
          <div key={label} className={index === 0 ? 'rounded-xl border border-sky-600 bg-sky-950 p-4' : 'rounded-xl border border-slate-700 bg-slate-900 p-4'}>
            <dt className="text-sm text-slate-300">{label}</dt>
            <dd className="mt-2 text-2xl font-semibold tracking-tight text-white tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <TrendAnalysis monthly={monthly} format={format} sales={isOlist} />
      <SeriesChart title={isOlist ? 'Monthly merchandise sales' : 'Monthly recorded clicks'} monthly={monthly} format={format} />
      <details className="rounded-xl border border-slate-700 bg-slate-900 p-4 text-sm text-slate-300 sm:p-5">
        <summary className="cursor-pointer font-semibold text-white">Data source and metric definitions</summary>
        <div className="mt-3 space-y-2">
          {isOlist ? <>
            <p>Olist, Brazilian E-Commerce Public Dataset, Kaggle. The dashboard publishes aggregate statistics for this non-commercial portfolio. <a className="text-sky-300 underline" href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a>.</p>
            <p>Merchandise sales sum item prices on delivered orders by purchase month. The figures exclude freight and do not measure platform fees, refunds, or profit. Buyer counts use distinct customer_unique_id values among those orders. The chart omits months with no included orders.</p>
          </> : <>
            <p>Clickstream Data for Online Shopping (2019), UCI Machine Learning Repository. <a className="text-sky-300 underline" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</p>
            <p>Each source row counts as one recorded click. Sessions and clothing models count distinct source IDs. Clicks per session divides total clicks by distinct sessions. Orders, conversion, revenue, and profit are unavailable.</p>
          </>}
        </div>
      </details>
    </section>
  );
}

const cdnow: { transactions: number; buyers: number; units: number; repeatBuyers: number; months: MonthlySeries } = {"transactions":69659,"buyers":23570,"units":167881,"repeatBuyers":11662,"months":[["1997-01",29906017],["1997-02",37959003],["1997-03",39315527],["1997-04",14282449],["1997-05",10793330],["1997-06",10839587],["1997-07",12207888],["1997-08",8836769],["1997-09",8194880],["1997-10",8978077],["1997-11",11544864],["1997-12",9557735],["1998-01",7675678],["1998-02",7709696],["1998-03",10897015],["1998-04",6623152],["1998-05",7098966],["1998-06",7610930]]};
function CdnowDashboard({ displayCurrency }: { displayCurrency: DisplayCurrency }) {
  const format = moneyFormatter('USD', displayCurrency);
  const total = cdnow.months.reduce((sum, [, value]) => sum + value, 0);
  const metrics = [
    ['Cohort spending', format(total)],
    ['Transactions', wholeNumber.format(cdnow.transactions)],
    ['Customers', wholeNumber.format(cdnow.buyers)],
    ['CDs purchased', wholeNumber.format(cdnow.units)],
    ['Repeat buyers', wholeNumber.format(cdnow.repeatBuyers)],
  ];

  return (
    <section className="space-y-5 py-6" aria-labelledby="cdnow-title">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-sky-300">CDNOW Master Data Set</p>
          <h2 id="cdnow-title" className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">CDNOW</h2>
          <p className="mt-1 text-sm text-slate-300">January 1997 to June 1998 · First-quarter 1997 customer cohort · Source currency USD</p>
        </div>
        <a className="rounded-md border border-slate-600 px-4 py-2 text-sm font-semibold text-sky-200 hover:bg-slate-800" href="https://www.brucehardie.com/notes/026/">View source dataset</a>
      </div>
      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {metrics.map(([label, value]) => (
          <div key={label} className="rounded-xl border border-slate-700 bg-slate-900 p-4">
            <dt className="text-sm text-slate-300">{label}</dt>
            <dd className="mt-2 text-2xl font-semibold tracking-tight text-white tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <TrendAnalysis monthly={cdnow.months} format={format} sales finalMonthComplete />
      <SeriesChart title="Monthly cohort spending" monthly={cdnow.months} format={format} />
      <details className="rounded-xl border border-slate-700 bg-slate-900 p-4 text-sm text-slate-300 sm:p-5">
        <summary className="cursor-pointer font-semibold text-white">Data source and metric definitions</summary>
        <div className="mt-3 space-y-2">
          <p>Fader and Hardie, Forecasting Repeat Sales at CDNOW (2001). The dataset follows customers who first bought from CDNOW during the first quarter of 1997. Totals cover this cohort only.</p>
          <p>Spending sums the recorded dollar value of each transaction. CDs purchased sum recorded quantities. Repeat buyers have more than one transaction in the observation period. The report publishes aggregate statistics.</p>
        </div>
      </details>
    </section>
  );
}

const publicRetailers = [
  { id: 'uk', name: 'UK Online Retailer', coverage: 'United Kingdom · Sales in GBP' },
  { id: 'cdnow', name: 'CDNOW', coverage: 'United States · Cohort spending in USD' },
  { id: 'olist', name: 'Olist Marketplace', coverage: 'Brazil · Sales in BRL' },
  { id: 'apparel', name: 'Maternity Apparel Retailer', coverage: 'Anonymized retailer · Clickstream' },
] as const;

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [publicRetailer, setPublicRetailer] = useState<(typeof publicRetailers)[number]['id']>('uk');
  const [displayCurrency, setDisplayCurrency] = useState<DisplayCurrency>('original');
  const [companies, setCompanies] = useState<CompanyMetadata[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedIndustry, setSelectedIndustry] = useState<string>('All');
  
  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [selectedCompanyForUpload, setSelectedCompanyForUpload] = useState<CompanyMetadata | null>(null);
  const [selectedCompanyForDetails, setSelectedCompanyForDetails] = useState<CompanyMetadata | null>(null);
  const [selectedCompanyForDataSource, setSelectedCompanyForDataSource] = useState<CompanyMetadata | null>(null);
  const [selectedCompanyForViewDataset, setSelectedCompanyForViewDataset] = useState<CompanyMetadata | null>(null);
  const [selectedCompanyForRemoveDataset, setSelectedCompanyForRemoveDataset] = useState<CompanyMetadata | null>(null);

  const loadCatalog = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchCompaniesCatalog();
      if (Array.isArray(data)) {
        setCompanies(data);
      } else {
        console.error('fetchCompaniesCatalog returned non-array:', data);
        setCompanies([]);
        setError('Unable to load company analytics directory. Backend may be offline.');
      }
    } catch (err: any) {
      console.error('Error fetching companies catalog:', err);
      setError('Unable to load company analytics directory. Backend may be offline.');
      setCompanies([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCatalog();
  }, []);

  const handleCompanyCreated = (newCompany: CompanyMetadata) => {
    setCompanies((prev) => {
      const safePrev = Array.isArray(prev) ? prev : [];
      const exists = safePrev.some((c) => c.company_id === newCompany.company_id);
      if (exists) {
        return safePrev.map((c) => (c.company_id === newCompany.company_id ? newCompany : c));
      }
      return [newCompany, ...safePrev];
    });
  };

  const safeCompanies = companies.filter((company) =>
    company && !company.is_synthetic &&
    ['User Uploaded Dataset', 'No Dataset'].includes(company.dataset_source)
  );

  const industries = ['All', ...Array.from(new Set(safeCompanies.map((c) => c?.industry).filter(Boolean)))];

  const filteredCompanies = safeCompanies.filter((c) => {
    if (!c) return false;
    const name = (c.company_name || '').toLowerCase();
    const ind = (c.industry || '').toLowerCase();
    const desc = (c.description || '').toLowerCase();
    const src = (c.dataset_source || '').toLowerCase();
    const q = searchQuery.toLowerCase();

    const matchesSearch =
      name.includes(q) ||
      ind.includes(q) ||
      desc.includes(q) ||
      src.includes(q);
    const matchesIndustry = selectedIndustry === 'All' || c.industry === selectedIndustry;
    return matchesSearch && matchesIndustry;
  });

  const formatCurrency = (val?: number, currency: string = 'USD') => {
    if (!val) {
      if (currency === 'INR') return '₹0';
      if (currency === 'GBP') return '£0';
      if (currency === 'BRL') return 'R$0';
      return '$0';
    }
    if (currency === 'INR') {
      if (val >= 10000000) return `₹${(val / 10000000).toFixed(1)} Cr`;
      if (val >= 100000) return `₹${(val / 100000).toFixed(1)} L`;
      if (val >= 1000) return `₹${(val / 1000).toFixed(0)}k`;
      return `₹${val.toLocaleString('en-IN')}`;
    } else if (currency === 'GBP') {
      if (val >= 1000000) return `£${(val / 1000000).toFixed(1)}M`;
      if (val >= 1000) return `£${(val / 1000).toFixed(0)}k`;
      return `£${val.toLocaleString('en-GB')}`;
    } else if (currency === 'BRL') {
      if (val >= 1000000) return `R$ ${(val / 1000000).toFixed(1)}M`;
      if (val >= 1000) return `R$ ${(val / 1000).toFixed(0)}k`;
      return `R$ ${val.toLocaleString('pt-BR')}`;
    } else {
      if (val >= 1000000) return `$${(val / 1000000).toFixed(1)}M`;
      if (val >= 1000) return `$${(val / 1000).toFixed(0)}k`;
      return `$${val.toLocaleString('en-US')}`;
    }
  };

  const formatNumber = (val?: number) => {
    if (!val) return '0';
    if (val >= 1000000) return `${(val / 1000000).toFixed(1)}M`;
    if (val >= 1000) return `${(val / 1000).toFixed(1)}k`;
    return val.toLocaleString();
  };

  const getCurrencyLabel = (curr: string = 'USD') => {
    switch (curr) {
      case 'INR': return '₹ INR';
      case 'GBP': return '£ GBP';
      case 'BRL': return 'R$ BRL';
      default: return '$ USD';
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-blue-600 selection:text-white font-sans">
      <header className="border-b border-slate-800">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <a href="/" className="inline-flex items-center gap-2 font-semibold text-white">
            <TrendingUp size={20} className="text-sky-400" aria-hidden="true" /> E-Commerce Intelligence
          </a>
          <button type="button" onClick={() => setIsAddModalOpen(true)} className="inline-flex items-center gap-2 rounded-md border border-slate-600 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800">
            <FileSpreadsheet size={16} aria-hidden="true" /> Add company data
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <section className="mt-6 rounded-2xl border border-slate-700 bg-linear-to-br from-slate-900 to-sky-950 px-5 py-8 sm:px-9 sm:py-10">
          <h1 className="max-w-3xl text-3xl font-semibold tracking-tight text-white sm:text-5xl">Customer &amp; revenue intelligence</h1>
          <p className="mt-3 max-w-xl text-base text-slate-300">Explore actual retail transactions or analyze a company dataset you provide.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            {onlineRetail && <a href="#public-retail" className="inline-flex items-center gap-2 rounded-md bg-sky-300 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-200">Explore public data <ArrowRight size={16} aria-hidden="true" /></a>}
            <a href="#companies" className="rounded-md border border-slate-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800">Company datasets</a>
          </div>
        </section>

        <div id="public-retail" className="scroll-mt-6 pt-8">
          <fieldset>
            <legend className="mb-3 text-sm font-semibold text-slate-300">Choose a public retailer</legend>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              {publicRetailers.map(({ id, name, coverage }) => (
                <button type="button" key={id} aria-pressed={publicRetailer === id} onClick={() => setPublicRetailer(id)}
                  className={`rounded-xl border p-4 text-left focus-visible:outline-2 focus-visible:outline-sky-400 ${publicRetailer === id ? 'border-sky-400 bg-sky-950' : 'border-slate-700 bg-slate-900 hover:border-slate-400'}`}>
                  <span className="block font-semibold text-white">{name}</span>
                  <span className="mt-1 block text-sm text-slate-300">{coverage}</span>
                </button>
              ))}
            </div>
          </fieldset>
          {publicRetailer !== 'apparel' && (
            <div className="mt-4 flex flex-wrap items-end gap-x-4 gap-y-2">
              <label className="flex flex-wrap items-center gap-2 text-sm font-medium text-slate-200">
                Display currency
                <select className="rounded-md border border-slate-600 bg-slate-900 px-3 py-2 text-sm text-white"
                  value={displayCurrency} onChange={(event) => setDisplayCurrency(event.target.value as DisplayCurrency)}>
                  <option value="original">Original currency</option>
                  {(Object.keys(currencyLabels) as ReportCurrency[]).map((currency) => (
                    <option key={currency} value={currency}>{currency} · {currencyLabels[currency]}</option>
                  ))}
                </select>
              </label>
              {displayCurrency !== 'original' && (
                <p className="pb-2 text-xs text-slate-300">
                  Display rates from <a className="text-sky-300 underline" href="https://www.ecb.europa.eu/stats/exchange/eurofxref/shared/pdf/2026/12/20261211.pdf">ECB reference rates, 11 Dec 2026</a>. Historical amounts use this single rate for comparison.
                </p>
              )}
            </div>
          )}
          {publicRetailer === 'uk'
            ? onlineRetail && <PublicRetailDashboard summary={onlineRetail} displayCurrency={displayCurrency} />
            : publicRetailer === 'cdnow'
              ? <CdnowDashboard displayCurrency={displayCurrency} />
              : <AdditionalRetailDashboard retailer={publicRetailer} displayCurrency={displayCurrency} />}
        </div>

        <section id="companies" className="scroll-mt-6 border-t border-slate-800 py-8" aria-labelledby="companies-title">
          <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 id="companies-title" className="text-2xl font-semibold tracking-tight text-white">Company datasets</h2>
              <p className="mt-1 text-sm text-slate-300">Upload transactions from your company. Uploaded sources are user-provided and independently unverified.</p>
            </div>
            {safeCompanies.length > 0 && (
              <label className="relative block w-full md:w-72">
                <span className="sr-only">Search company datasets</span>
                <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-3.5 text-slate-400" />
                <input type="search" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search company datasets" className="w-full rounded-md border border-slate-600 bg-slate-900 py-2.5 pl-9 pr-3 text-sm text-white" />
              </label>
            )}
          </div>
          {/* Industry Filter Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 no-scrollbar">
            {industries.map((ind) => (
              <button
                key={ind}
                onClick={() => setSelectedIndustry(ind)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer ${
                  selectedIndustry === ind
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                    : 'bg-slate-900/80 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                {ind}
              </button>
            ))}
          </div>

          {/* Loading / Error States */}
          {loading && (
            <div className="py-24 text-center">
              <RefreshCw size={32} className="animate-spin text-blue-500 mx-auto mb-3" />
              <p className="text-slate-400 text-sm font-medium">Loading participating companies...</p>
            </div>
          )}

          {error && (
            <div className="p-6 rounded-2xl bg-rose-950/40 border border-rose-800/60 text-rose-300 text-center max-w-xl mx-auto my-8">
              <p className="text-sm font-semibold">{error}</p>
              <button
                onClick={loadCatalog}
                className="mt-3 px-4 py-1.5 text-xs font-semibold rounded-lg bg-rose-600 text-white hover:bg-rose-500 cursor-pointer"
              >
                Retry Connection
              </button>
            </div>
          )}

          {/* Company Cards Grid */}
          {!loading && !error && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCompanies.map((company) => {
                const color = company.brand_color || '#3b82f6';
                const baseCurr = company.base_currency || 'USD';
                const hasDataset = company.dataset_status !== 'NO_DATASET' && (company.total_orders || 0) > 0;

                return (
                  <div
                    key={company.company_id}
                    className="group relative rounded-2xl bg-slate-900 border border-slate-700 hover:border-sky-700 transition-colors p-6 flex flex-col justify-between shadow-lg hover:shadow-2xl hover:shadow-blue-500/10 backdrop-blur-md"
                  >
                    {/* Top Card Section */}
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex items-center space-x-3.5">
                          <div
                            className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-inner border border-white/10"
                            style={{ backgroundColor: `${color}20`, borderColor: `${color}40` }}
                          >
                            {company.logo_badge || '🏢'}
                          </div>
                          <div>
                            <h3 className="text-base font-bold text-white group-hover:text-blue-400 transition-colors tracking-tight">
                              {company.company_name}
                            </h3>
                            <span className="text-xs font-semibold text-slate-400 block mt-0.5">
                              {company.industry}
                            </span>
                          </div>
                        </div>

                        {/* Base Currency Badge */}
                        <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md border flex items-center gap-1 shrink-0 ${
                          baseCurr === 'INR'
                            ? 'bg-amber-950/60 text-amber-300 border-amber-800/60'
                            : baseCurr === 'GBP'
                            ? 'bg-indigo-950/60 text-indigo-300 border-indigo-800/60'
                            : baseCurr === 'BRL'
                            ? 'bg-emerald-950/60 text-emerald-300 border-emerald-800/60'
                            : 'bg-blue-950/60 text-blue-300 border-blue-800/60'
                        }`}>
                          <Coins size={11} />
                          <span>{getCurrencyLabel(baseCurr)}</span>
                        </span>
                      </div>

                      {/* Source Label & Provenance Badge */}
                      <div className="mb-3">
                        <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-950 border border-slate-800/90 text-xs">
                          <div className="flex items-center space-x-1.5 truncate">
                            <Database size={13} className="text-blue-400 shrink-0" />
                            <span className="text-[11px] font-semibold text-slate-300 truncate">
                              {company.dataset_source}
                            </span>
                          </div>
                          <button
                            onClick={() => setSelectedCompanyForDataSource(company)}
                            className="text-[10px] font-bold text-blue-400 hover:text-blue-300 bg-blue-950/60 hover:bg-blue-900/80 px-2 py-0.5 rounded-md border border-blue-800/60 transition-colors shrink-0 cursor-pointer flex items-center gap-1"
                          >
                            <Info size={10} />
                            <span>Data Source</span>
                          </button>
                        </div>
                      </div>

                      {/* Description */}
                      <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed mb-4">
                        {company.description}
                      </p>
                    </div>

                    {/* Bottom Snapshot Metrics & Dual CTAs */}
                    <div>
                      <div className="grid grid-cols-3 gap-2 py-2.5 px-3 rounded-xl bg-slate-950/80 border border-slate-800/80 mb-4 text-center">
                        <div>
                          <span className="text-[10px] uppercase font-bold text-slate-500 block">Revenue</span>
                          <span className="text-base font-semibold text-white tabular-nums">
                            {hasDataset ? formatCurrency(company.total_revenue, baseCurr) : '—'}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase font-bold text-slate-500 block">Orders</span>
                          <span className="text-base font-semibold text-white tabular-nums">
                            {hasDataset ? formatNumber(company.total_orders) : '0'}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase font-bold text-slate-500 block">Customers</span>
                          <span className="text-base font-semibold text-white tabular-nums">
                            {hasDataset ? formatNumber(company.total_customers) : '0'}
                          </span>
                        </div>
                      </div>

                      {/* Dual Action Buttons */}
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          onClick={() => setSelectedCompanyForDetails(company)}
                          className="flex-1 px-3 py-2 rounded-xl text-xs font-bold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors text-center cursor-pointer"
                        >
                          Dataset Details
                        </button>
                        <button
                          onClick={() => navigate(`/company/${company.company_id}`)}
                          className="flex-1 px-3 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 transition-all flex items-center justify-center space-x-1.5 shadow-md shadow-blue-600/20 cursor-pointer"
                        >
                          <span>Open dashboard</span>
                          <ArrowRight size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Empty Search State */}
          {!loading && !error && filteredCompanies.length === 0 && (
            <div className="py-16 text-center">
              <Building2 aria-hidden="true" size={40} className="text-slate-600 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-300">No companies found</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                {safeCompanies.length ? 'Try a different search or industry filter.' : 'Company datasets you add will appear here.'}
              </p>
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="mt-4 px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-500 transition-all cursor-pointer"
              >
                + Add Company Data
              </button>
            </div>
          )}
        </section>

        {/* Data Architecture & Privacy Disclosure */}
        <section className="py-10 border-t border-slate-800/80 text-xs text-slate-500">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center space-x-2">
              <ShieldCheck size={16} className="text-emerald-500" />
              <span>Source and methodology are listed with each dataset.</span>
            </div>
            <div>
              <span>E-Commerce Customer & Revenue Intelligence System v3.3</span>
            </div>
          </div>
        </section>
      </main>

      {/* Add Company Modal Wizard */}
      <AddCompanyModal
        isOpen={isAddModalOpen || selectedCompanyForUpload !== null}
        onClose={() => {
          setIsAddModalOpen(false);
          setSelectedCompanyForUpload(null);
        }}
        targetCompany={selectedCompanyForUpload}
        onCompanyCreated={(comp) => {
          handleCompanyCreated(comp);
          setIsAddModalOpen(false);
          setSelectedCompanyForUpload(null);
          loadCatalog();
        }}
      />

      {/* Dataset Details Modal */}
      {selectedCompanyForDetails && (
        <DatasetDetailsModal
          isOpen={true}
          onClose={() => setSelectedCompanyForDetails(null)}
          company={selectedCompanyForDetails}
          onOpenViewDataset={() => {
            setSelectedCompanyForViewDataset(selectedCompanyForDetails);
            setSelectedCompanyForDetails(null);
          }}
          onOpenRemoveDataset={() => {
            setSelectedCompanyForRemoveDataset(selectedCompanyForDetails);
            setSelectedCompanyForDetails(null);
          }}
          onOpenUploadDataset={() => {
            setSelectedCompanyForUpload(selectedCompanyForDetails);
            setSelectedCompanyForDetails(null);
          }}
          onDatasetRemoved={() => {
            setSelectedCompanyForDetails(null);
            loadCatalog();
          }}
          onUploadDataset={() => {
            setSelectedCompanyForUpload(selectedCompanyForDetails);
            setSelectedCompanyForDetails(null);
          }}
        />
      )}

      {/* View Raw Dataset Explorer Modal */}
      {selectedCompanyForViewDataset && (
        <ViewDatasetModal
          isOpen={true}
          onClose={() => setSelectedCompanyForViewDataset(null)}
          company={selectedCompanyForViewDataset}
          companyId={selectedCompanyForViewDataset.company_id}
          companyName={selectedCompanyForViewDataset.company_name}
        />
      )}

      {/* Remove Dataset Confirmation Modal */}
      {selectedCompanyForRemoveDataset && (
        <RemoveDatasetDialog
          isOpen={true}
          onClose={() => setSelectedCompanyForRemoveDataset(null)}
          company={selectedCompanyForRemoveDataset}
          companyId={selectedCompanyForRemoveDataset.company_id}
          companyName={selectedCompanyForRemoveDataset.company_name}
          onDatasetRemoved={() => {
            setSelectedCompanyForRemoveDataset(null);
            loadCatalog();
          }}
        />
      )}

      {/* Data Source & Methodology Modal */}
      {selectedCompanyForDataSource && (
        <DataSourceModal
          isOpen={true}
          onClose={() => setSelectedCompanyForDataSource(null)}
          company={selectedCompanyForDataSource}
        />
      )}
    </div>
  );
};

export default HomePage;
