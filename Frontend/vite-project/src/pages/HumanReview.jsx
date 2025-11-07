import { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, FileText } from 'lucide-react';
import { useAuthStore } from '../stores/useAuthStore';
import { useInvoiceStore } from '../stores/useInvoiceStore';
import Navigation from '../components/Navigation';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';

const HumanReview = () => {
  const navigate = useNavigate();
  const { authUser, isCheckingAuth, checkAuth } = useAuthStore();
  const { invoices, fetchInvoices, isLoading } = useInvoiceStore();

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
    }
  }, [authUser, fetchInvoices]);

  // Filter invoices that need human review
  const reviewInvoices = invoices.filter((inv) => inv.review?.humanReviewNeeded);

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
          <div className="flex items-center gap-3 mb-2">
            <AlertCircle className="h-8 w-8 text-primary" />
            <h1 className="text-4xl font-bold">Human Review Queue</h1>
          </div>
          <p className="text-muted-foreground">
            Invoices that require manual verification and approval
          </p>
        </div>

        {/* Review Queue */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : reviewInvoices.length === 0 ? (
          <Card className="gradient-card p-12 text-center border border-border/50">
            <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">No Items in Review Queue</h2>
            <p className="text-muted-foreground mb-6">
              All invoices have been processed or don't require manual review
            </p>
            <Link to="/invoices">
              <Button>View All Invoices</Button>
            </Link>
          </Card>
        ) : (
          <div className="space-y-4">
            {reviewInvoices.map((invoice) => (
              <Card
                key={invoice._id}
                className="gradient-card p-6 border border-border/50 hover:shadow-xl transition-all duration-300"
              >
                <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-start gap-4">
                      <div className="p-3 rounded-lg bg-blue-100">
                        <FileText className="h-6 w-6 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-xl font-bold">
                            Invoice #{invoice.invoiceDetails?.number || 'N/A'}
                          </h3>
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
                        </div>
                        <p className="text-muted-foreground mb-2">
                          {invoice.vendor?.name || 'Unknown Vendor'}
                        </p>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-sm">
                          <AlertCircle className="h-4 w-4" />
                          <span className="font-medium">
                            {invoice.review.reasonForReview || 'Requires manual verification'}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 ml-16">
                      <div>
                        <p className="text-xs text-muted-foreground">Date</p>
                        <p className="font-medium">{invoice.invoiceDetails?.date || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Amount</p>
                        <p className="font-medium">
                          {invoice.totalInvoiceValue
                            ? `$${invoice.totalInvoiceValue.toLocaleString()}`
                            : 'N/A'}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">GST</p>
                        <p className="font-medium">
                          {invoice.totalGSTValue
                            ? `$${invoice.totalGSTValue.toLocaleString()}`
                            : 'N/A'}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Items</p>
                        <p className="font-medium">{invoice.items?.length || 0}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Link to={`/invoices/${invoice._id}`}>
                      <Button className="btn-primary">Review Invoice</Button>
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Stats */}
        {reviewInvoices.length > 0 && (
          <Card className="gradient-card p-6 border border-border/50 mt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total Items in Queue</p>
                <p className="text-3xl font-bold text-primary">{reviewInvoices.length}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground mb-1">Average Processing Time</p>
                <p className="text-xl font-semibold">~2-5 minutes</p>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default HumanReview;
