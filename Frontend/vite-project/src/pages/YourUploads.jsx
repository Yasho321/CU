import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload, FileText, Download, Calendar, Package, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Navigation from '@/components/Navigation';
import { useAuthStore } from '@/stores/useAuthStore';
import { useUploadStore } from '@/stores/useUploadStore';
import { useInvoiceStore } from '@/stores/useInvoiceStore';

const YourUploads = () => {
  const navigate = useNavigate();
  const { authUser, isCheckingAuth, checkAuth } = useAuthStore();
  const { uploads, fetchUploads, exportUpload, isLoading } = useUploadStore();
  const { invoices, fetchInvoices } = useInvoiceStore();
  
  const [expandedUploads, setExpandedUploads] = useState(new Set());
  const [exportingId, setExportingId] = useState(null);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (!isCheckingAuth && !authUser) {
      navigate('/login');
    }
  }, [authUser, isCheckingAuth, navigate]);

  useEffect(() => {
    if (authUser) {
      fetchUploads();
      fetchInvoices();
    }
  }, [authUser, fetchUploads, fetchInvoices]);

  const toggleUpload = (uploadId) => {
    const newExpanded = new Set(expandedUploads);
    if (newExpanded.has(uploadId)) {
      newExpanded.delete(uploadId);
    } else {
      newExpanded.add(uploadId);
    }
    setExpandedUploads(newExpanded);
  };

  const handleExport = async (uploadId) => {
    setExportingId(uploadId);
    await exportUpload(uploadId, { rowPerItem: false });
    setExportingId(null);
  };

  const getUploadInvoices = (uploadId) => {
    return invoices.filter((invoice) => invoice.uploadId === uploadId);
  };

  // Calculate statistics
  const totalInvoices = invoices.length;
  const totalUploads = uploads.length;
  const avgInvoicesPerUpload = totalUploads > 0 ? Math.round(totalInvoices / totalUploads) : 0;

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
        {/* Header */}
        <div className="mb-8">
          <Link to="/dashboard">
            <Button variant="ghost" className="mb-4">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Button>
          </Link>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Package className="h-8 w-8 text-primary" />
                <h1 className="text-4xl font-bold">Your Uploads</h1>
              </div>
              <p className="text-muted-foreground">
                View and manage all your invoice upload batches
              </p>
            </div>
            <Link to="/upload">
              <Button className="btn-primary">
                <Upload className="mr-2 h-4 w-4" />
                Upload New
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="gradient-card p-6 border border-border/50">
            <div className="flex items-center justify-between mb-2">
              <Package className="h-8 w-8 text-primary" />
              <span className="text-2xl font-bold">{totalUploads}</span>
            </div>
            <p className="text-sm text-muted-foreground">Total Upload Batches</p>
          </Card>

          <Card className="gradient-card p-6 border border-border/50">
            <div className="flex items-center justify-between mb-2">
              <FileText className="h-8 w-8 text-primary" />
              <span className="text-2xl font-bold">{totalInvoices}</span>
            </div>
            <p className="text-sm text-muted-foreground">Total Invoices</p>
          </Card>

          <Card className="gradient-card p-6 border border-border/50">
            <div className="flex items-center justify-between mb-2">
              <Upload className="h-8 w-8 text-primary" />
              <span className="text-2xl font-bold">{avgInvoicesPerUpload}</span>
            </div>
            <p className="text-sm text-muted-foreground">Avg. Invoices per Upload</p>
          </Card>
        </div>

        {/* Uploads List */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : uploads.length === 0 ? (
          <Card className="gradient-card p-12 text-center border border-border/50">
            <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">No Uploads Yet</h2>
            <p className="text-muted-foreground mb-6">
              Start by uploading your first batch of invoices
            </p>
            <Link to="/upload">
              <Button className="btn-primary">
                <Upload className="mr-2 h-4 w-4" />
                Upload Invoices
              </Button>
            </Link>
          </Card>
        ) : (
          <div className="space-y-4">
            {uploads.map((upload) => {
              const uploadInvoices = getUploadInvoices(upload._id);
              const isExpanded = expandedUploads.has(upload._id);

              return (
                <Card
                  key={upload._id}
                  className="gradient-card border border-border/50 overflow-hidden"
                >
                  {/* Upload Header */}
                  <div className="p-6">
                    <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="p-3 rounded-lg bg-primary/10">
                            <Package className="h-6 w-6 text-primary" />
                          </div>
                          <div>
                            <h3 className="text-xl font-bold">
                              Upload Batch #{upload._id.slice(-8).toUpperCase()}
                            </h3>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                              <Calendar className="h-4 w-4" />
                              <span>
                                {upload.createdAt
                                  ? new Date(upload.createdAt).toLocaleString()
                                  : 'N/A'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="text-sm">
                          {uploadInvoices.length} Invoice{uploadInvoices.length !== 1 ? 's' : ''}
                        </Badge>
                        <Button
                          onClick={() => handleExport(upload._id)}
                          disabled={exportingId === upload._id}
                          variant="outline"
                          size="sm"
                        >
                          {exportingId === upload._id ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary mr-2" />
                              Exporting...
                            </>
                          ) : (
                            <>
                              <Download className="mr-2 h-4 w-4" />
                              Export CSV
                            </>
                          )}
                        </Button>
                        <Button
                          onClick={() => toggleUpload(upload._id)}
                          variant="ghost"
                          size="sm"
                        >
                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Invoices List (Expandable) */}
                  {isExpanded && uploadInvoices.length > 0 && (
                    <div className="border-t border-border/50">
                      <div className="p-6 bg-muted/20">
                        <h4 className="text-sm font-semibold text-muted-foreground mb-4">
                          INVOICES IN THIS BATCH
                        </h4>
                        <div className="overflow-x-auto">
                          <table className="w-full">
                            <thead>
                              <tr className="border-b border-border">
                                <th className="text-left py-3 px-4 text-sm">Invoice #</th>
                                <th className="text-left py-3 px-4 text-sm">Vendor</th>
                                <th className="text-left py-3 px-4 text-sm">Date</th>
                                <th className="text-right py-3 px-4 text-sm">Amount</th>
                                <th className="text-left py-3 px-4 text-sm">Status</th>
                                <th className="text-left py-3 px-4 text-sm">Action</th>
                              </tr>
                            </thead>
                            <tbody>
                              {uploadInvoices.map((invoice) => (
                                <tr
                                  key={invoice._id}
                                  className="border-b border-border/50 hover:bg-muted/50 transition-fast"
                                >
                                  <td className="py-3 px-4">
                                    {invoice.invoiceDetails?.number || 'N/A'}
                                  </td>
                                  <td className="py-3 px-4">{invoice.vendor?.name || 'N/A'}</td>
                                  <td className="py-3 px-4">
                                    {invoice.invoiceDetails?.date || 'N/A'}
                                  </td>
                                  <td className="text-right py-3 px-4">
                                    {invoice.totalInvoiceValue
                                      ? `$${invoice.totalInvoiceValue.toLocaleString()}`
                                      : 'N/A'}
                                  </td>
                                  <td className="py-3 px-4">
                                    <span
                                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                        invoice.status === 'processed'
                                          ? 'bg-green-100 text-green-800'
                                          : invoice.status === 'rejected'
                                          ? 'bg-red-100 text-red-800'
                                          : 'bg-yellow-100 text-yellow-800'
                                      }`}
                                    >
                                      {invoice.status}
                                    </span>
                                  </td>
                                  <td className="py-3 px-4">
                                    <Link to={`/invoices/${invoice._id}`}>
                                      <Button variant="ghost" size="sm">
                                        View
                                      </Button>
                                    </Link>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default YourUploads;
