import React, { useState, useRef } from 'react';
import Papa from 'papaparse';
import { apiClient } from '../lib/apiClient';
import {
  UploadCloud,
  FileText,
  X,
  CheckCircle2,
  AlertTriangle,
  Download,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';

const SAMPLE_CSV_CONTENT = `name,type,units,investedAmount,currentValue,category
Nifty 50 Index Fund,equity_mf,100,50000,62000,Large Cap
Parag Parikh Flexi Cap,equity_mf,150,45000,58000,Flexi Cap
Reliance Industries Ltd,stock,20,50000,56000,Large Cap
HDFC Short Term Debt,debt_mf,1000,40000,43000,Debt
Sovereign Gold Bond,gold,50,25000,31000,Gold`;

export const CsvUploadModal = ({ isOpen, onClose, onSuccess }) => {
  const [file, setFile] = useState(null);
  const [previewRows, setPreviewRows] = useState([]);
  const [parsingError, setParsingError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    if (!selectedFile.name.endsWith('.csv')) {
      setParsingError('Please select a valid CSV file (.csv).');
      return;
    }

    setFile(selectedFile);
    setParsingError('');
    setUploadResult(null);

    // Client-side preview with PapaParse
    Papa.parse(selectedFile, {
      header: true,
      skipEmptyLines: true,
      preview: 5, // preview first 5 rows
      complete: (results) => {
        if (results.errors && results.errors.length > 0) {
          setParsingError(`CSV warning: ${results.errors[0].message}`);
        }
        setPreviewRows(results.data || []);
      },
      error: (err) => {
        setParsingError(`Failed to parse CSV: ${err.message}`);
      },
    });
  };

  const handleDownloadSample = () => {
    const blob = new Blob([SAMPLE_CSV_CONTENT], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'finconfidence_sample_portfolio.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleUpload = async () => {
    if (!file) {
      setParsingError('Please choose a file to upload.');
      return;
    }

    setUploading(true);
    setParsingError('');
    setUploadResult(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await apiClient.post('/portfolio/upload-csv', formData);
      setUploadResult(response);
      if (onSuccess) {
        onSuccess(response);
      }
    } catch (err) {
      console.error('CSV upload error:', err);
      setParsingError(err.message || 'Upload failed. Please check your CSV format.');
    } finally {
      setUploading(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setPreviewRows([]);
    setParsingError('');
    setUploadResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="glass-panel w-full max-w-2xl rounded-3xl border border-slate-800 p-6 sm:p-8 shadow-2xl relative flex flex-col max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title */}
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <UploadCloud className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Import Portfolio CSV</h2>
            <p className="text-xs text-slate-400">Upload your holdings spreadsheet to populate your Wealth Office</p>
          </div>
        </div>

        {/* Template helper banner */}
        <div className="mt-4 p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between gap-4 text-xs">
          <div className="text-slate-300">
            Expected headers: <code className="font-mono text-emerald-400 text-[11px]">name, type, units, investedAmount, currentValue, category</code>
          </div>
          <button
            onClick={handleDownloadSample}
            type="button"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-300 hover:text-emerald-200 font-medium text-xs shrink-0 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Sample CSV</span>
          </button>
        </div>

        {/* Drag and Drop Zone */}
        {!file && (
          <div
            onClick={() => fileInputRef.current?.click()}
            className="mt-6 border-2 border-dashed border-slate-700 hover:border-emerald-500/60 rounded-2xl p-8 text-center cursor-pointer bg-slate-900/30 hover:bg-emerald-500/5 transition-all group"
          >
            <input
              type="file"
              ref={fileInputRef}
              accept=".csv"
              onChange={handleFileChange}
              className="hidden"
            />
            <FileText className="w-12 h-12 mx-auto text-slate-500 group-hover:text-emerald-400 transition-colors mb-3" />
            <p className="text-sm font-semibold text-white">
              Click to browse or drop your CSV file here
            </p>
            <p className="text-xs text-slate-500 mt-1">Supports standard CSV exports from brokers, spreadsheets, or Google Sheets</p>
          </div>
        )}

        {/* Selected File & Preview */}
        {file && (
          <div className="mt-6 space-y-4">
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-emerald-400" />
                <div>
                  <p className="text-xs font-semibold text-white">{file.name}</p>
                  <p className="text-[10px] text-slate-500 font-mono">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
              </div>
              <button
                onClick={handleReset}
                className="text-xs text-slate-400 hover:text-rose-400 flex items-center gap-1 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Change file</span>
              </button>
            </div>

            {/* Preview Table */}
            {previewRows.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Preview ({previewRows.length} sample rows parsed)
                </p>
                <div className="border border-slate-800 rounded-xl overflow-x-auto text-[11px]">
                  <table className="w-full text-left">
                    <thead className="bg-slate-900 text-slate-400 font-semibold border-b border-slate-800">
                      <tr>
                        <th className="p-2">Name</th>
                        <th className="p-2">Type</th>
                        <th className="p-2 text-right">Units</th>
                        <th className="p-2 text-right">Invested</th>
                        <th className="p-2 text-right">Current</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 font-mono">
                      {previewRows.map((r, i) => (
                        <tr key={i} className="text-slate-300">
                          <td className="p-2 font-sans font-medium text-white truncate max-w-[150px]">{r.name || '—'}</td>
                          <td className="p-2 text-slate-400">{r.type || '—'}</td>
                          <td className="p-2 text-right">{r.units || '1'}</td>
                          <td className="p-2 text-right">₹{r.investedAmount || r.invested || '—'}</td>
                          <td className="p-2 text-right font-bold text-emerald-400">₹{r.currentValue || r.current || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Error notice */}
        {parsingError && (
          <div className="mt-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{parsingError}</span>
          </div>
        )}

        {/* Success confirmation */}
        {uploadResult && (
          <div className="mt-4 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>{uploadResult.message}</span>
            </div>
            <button
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 font-bold text-xs"
            >
              Done
            </button>
          </div>
        )}

        {/* Modal Actions */}
        <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition-colors"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleUpload}
            disabled={!file || uploading}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {uploading ? (
              <>
                <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                <span>Importing Holdings...</span>
              </>
            ) : (
              <>
                <span>Confirm & Import</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
