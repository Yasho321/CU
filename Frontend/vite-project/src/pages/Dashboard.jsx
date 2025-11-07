import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FileText, Upload, AlertCircle, CheckCircle, Clock, TrendingUp } from 'lucide-react';
import { useAuthStore } from '../stores/useAuthStore';
import { useInvoiceStore } from '../stores/useInvoiceStore';
import { useUploadStore } from '../stores/useUploadStore';
import Navigation from '../components/Navigation';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';

const Dashboard = () => {
  const navigate = useNavigate();
  const { authUser, isCheckingAuth, checkAuth } = useAuthStore();
  const { invoices, fetchInvoices, isLoading: invoicesLoading } = useInvoiceStore();
  const { uploads, fetchUploads } = useUploadStore();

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
      fetchInvoices();
      fetchUploads();
    }
  }, [authUser, fetchInvoices, fetchUploads]);

  // Calculate statistics
  const stats = {
    total: invoices.length,
    pending: invoices.filter((inv) => inv.status === 'pending').length,
    processed: invoices.filter((inv) => inv.status === 'processed').length,
    rejected: invoices.filter((inv) => inv.status === 'rejected').length,
    humanReview: invoices.filter((inv) => inv.review?.humanReviewNeeded).length,
  };

  const recentInvoices = invoices.slice(0, 5);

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
          <h1 className="text-4xl font-bold mb-2">
            Welcome back, {authUser?.name || 'User'}!
          </h1>
          <p className="text-muted-foreground">
            Here's an overview of your invoice processing
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <Card className="gradient-card p-6 border border-border/50">
            <div className="flex items-center justify-between mb-2">
              <FileText className="h-8 w-8 text-primary" />
              <span className="text-2xl font-bold">{stats.total}</span>
            </div>
            <p className="text-sm text-muted-foreground">Total Invoices</p>
          </Card>

          <Card className="gradient-card p-6 border border-border/50">
            <div className="flex items-center justify-between mb-2">
              <Clock className="h-8 w-8 text-yellow-500" />
              <span className="text-2xl font-bold">{stats.pending}</span>
            </div>
            <p className="text-sm text-muted-foreground">Pending</p>
          </Card>

          <Card className="gradient-card p-6 border border-border/50">
            <div className="flex items-center justify-between mb-2">
              <CheckCircle className="h-8 w-8 text-green-500" />
              <span className="text-2xl font-bold">{stats.processed}</span>
            </div>
            <p className="text-sm text-muted-foreground">Processed</p>
          </Card>

          <Card className="gradient-card p-6 border border-border/50">
            <div className="flex items-center justify-between mb-2">
              <AlertCircle className="h-8 w-8 text-red-500" />
              <span className="text-2xl font-bold">{stats.rejected}</span>
            </div>
            <p className="text-sm text-muted-foreground">Rejected</p>
          </Card>

          <Card className="gradient-card p-6 border border-border/50">
            <div className="flex items-center justify-between mb-2">
              <TrendingUp className="h-8 w-8 text-blue-500" />
              <span className="text-2xl font-bold">{stats.humanReview}</span>
            </div>
            <p className="text-sm text-muted-foreground">Human Review</p>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <Link to="/upload" className="block">
            <Card className="gradient-card p-6 border border-border/50 hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <Upload className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-bold">Upload Invoices</h3>
                  <p className="text-sm text-muted-foreground">Process up to 100 invoices at once</p>
                </div>
              </div>
            </Card>
          </Link>

          <Link to="/invoices" className="block">
            <Card className="gradient-card p-6 border border-border/50 hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <FileText className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-bold">View All Invoices</h3>
                  <p className="text-sm text-muted-foreground">Browse and manage your invoices</p>
                </div>
              </div>
            </Card>
          </Link>

          <Link to="/human-review" className="block">
            <Card className="gradient-card p-6 border border-border/50 hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <AlertCircle className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-bold">Human Review Queue</h3>
                  <p className="text-sm text-muted-foreground">{stats.humanReview} items need review</p>
                </div>
              </div>
            </Card>
          </Link>
        </div>

        {/* Recent Invoices */}
        <Card className="gradient-card p-6 border border-border/50">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Recent Invoices</h2>
            <Link to="/invoices">
              <Button variant="outline">View All</Button>
            </Link>
          </div>

          {invoicesLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : recentInvoices.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No invoices yet</p>
              <Link to="/upload">
                <Button className="mt-4">Upload Your First Invoice</Button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4">Invoice #</th>
                    <th className="text-left py-3 px-4">Vendor</th>
                    <th className="text-left py-3 px-4">Date</th>
                    <th className="text-left py-3 px-4">Amount</th>
                    <th className="text-left py-3 px-4">Status</th>
                    <th className="text-left py-3 px-4">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {recentInvoices.map((invoice) => (
                    <tr key={invoice._id} className="border-b border-border/50 hover:bg-muted/50 transition-fast">
                      <td className="py-3 px-4">{invoice.invoiceDetails?.number || 'N/A'}</td>
                      <td className="py-3 px-4">{invoice.vendor?.name || 'N/A'}</td>
                      <td className="py-3 px-4">{invoice.invoiceDetails?.date || 'N/A'}</td>
                      <td className="py-3 px-4">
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
          )}
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
