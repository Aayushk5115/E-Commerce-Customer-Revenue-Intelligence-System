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
const pounds = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' });
const wholeNumber = new Intl.NumberFormat('en-GB');
const monthLabel = new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });

function PublicRetailDashboard({ summary }: { summary: RetailSummary }) {
  const sales = summary.months.reduce((total, month) => total + month.sales, 0);
  const credits = summary.months.reduce((total, month) => total + month.credits, 0);
  const maximumSales = Math.max(1, ...summary.months.map((month) => month.sales));
  const metrics = [
    { label: 'Gross sales', value: pounds.format(sales / 100) },
    { label: 'Credits and cancellations', value: pounds.format(credits / 100) },
    { label: 'Net sales', value: pounds.format((sales - credits) / 100) },
    { label: 'Sales invoices', value: wholeNumber.format(summary.orders) },
    { label: 'Identified customers', value: wholeNumber.format(summary.customers) },
  ];

  return (
    <section id="public-retail" className="scroll-mt-24 space-y-5 py-8" aria-labelledby="retail-title">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-sky-300">UCI Machine Learning Repository</p>
          <h2 id="retail-title" className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">UK Online Retailer</h2>
          <p className="mt-1 text-sm text-slate-300">{summary.from} to {summary.through} · {wholeNumber.format(summary.sourceRows)} source rows · GBP</p>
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
              <span className="min-w-24 text-right font-medium text-white tabular-nums">{pounds.format(monthlySales / 100)}</span>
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

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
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

        {onlineRetail && <PublicRetailDashboard summary={onlineRetail} />}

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
