import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  FileText,
  Building2,
  Calendar,
  DollarSign,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { useAuthStore } from '../stores/useAuthStore';
import { useInvoiceStore } from '../stores/useInvoiceStore';
import Navigation from '../components/Navigation';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../components/ui/alert-dialog';

const InvoiceDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { authUser, isCheckingAuth, checkAuth } = useAuthStore();
  const {
    currentInvoice,
    fetchInvoiceById,
    approveInvoice,
    rejectInvoice,
    isLoading,
    isApproving,
    isRejecting,
  } = useInvoiceStore();
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (!isCheckingAuth && !authUser) {
      navigate('/login');
    }
  }, [authUser, isCheckingAuth, navigate]);

  useEffect(() => {
    if (authUser && id) {
      fetchInvoiceById(id);
    }
  }, [authUser, id, fetchInvoiceById]);

  const handleApprove = async () => {
    const result = await approveInvoice(id);
    if (result.success) {
      navigate('/invoices');
    }
  };

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      return;
    }
    const result = await rejectInvoice(id, rejectionReason);
    if (result.success) {
      setShowRejectDialog(false);
      navigate('/invoices');
    }
  };

  if (isCheckingAuth || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!currentInvoice) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-24">
          <Card className="p-12 text-center">
            <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Invoice Not Found</h2>
            <p className="text-muted-foreground mb-4">
              The invoice you're looking for doesn't exist or has been removed.
            </p>
            <Link to="/invoices">
              <Button>Back to Invoices</Button>
            </Link>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
        {/* Header */}
        <div className="mb-8">
          <Link to="/invoices">
            <Button variant="ghost" className="mb-4">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Invoices
            </Button>
          </Link>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-4xl font-bold mb-2">Invoice Details</h1>
              <p className="text-muted-foreground">
                Invoice #{currentInvoice.invoiceDetails?.number || 'N/A'}
              </p>
            </div>
            {currentInvoice.status === 'pending' && (
              <div className="flex gap-2">
                <Button
                  onClick={handleApprove}
                  disabled={isApproving}
                  className="bg-green-600 hover:bg-green-700"
                >
                  {isApproving ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Approving...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="mr-2 h-4 w-4" />
                      Approve
                    </>
                  )}
                </Button>
                <Button
                  onClick={() => setShowRejectDialog(true)}
                  variant="destructive"
                  disabled={isRejecting}
                >
                  <XCircle className="mr-2 h-4 w-4" />
                  Reject
                </Button>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Status Card */}
            <Card className="gradient-card p-6 border border-border/50">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Status</p>
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                      currentInvoice.status === 'processed'
                        ? 'bg-green-100 text-green-800'
                        : currentInvoice.status === 'rejected'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}
                  >
                    {currentInvoice.status}
                  </span>
                </div>
                {currentInvoice.review?.humanReviewNeeded && (
                  <div className="text-right">
                    <AlertCircle className="h-6 w-6 text-blue-500 mb-1" />
                    <p className="text-sm text-blue-600 font-medium">Needs Review</p>
                    <p className="text-xs text-muted-foreground">
                      {currentInvoice.review.reasonForReview}
                    </p>
                  </div>
                )}
              </div>
              {currentInvoice.rejectionReason && (
                <div className="mt-4 p-3 bg-red-50 rounded-lg">
                  <p className="text-sm font-medium text-red-800 mb-1">Rejection Reason:</p>
                  <p className="text-sm text-red-600">{currentInvoice.rejectionReason}</p>
                </div>
              )}
            </Card>

            {/* Vendor Information */}
            <Card className="gradient-card p-6 border border-border/50">
              <div className="flex items-center gap-2 mb-4">
                <Building2 className="h-5 w-5 text-primary" />
                <h2 className="text-2xl font-bold">Vendor Information</h2>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Name</Label>
                  <p className="font-medium">{currentInvoice.vendor?.name || 'N/A'}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Tax Number</Label>
                  <p className="font-medium">{currentInvoice.vendor?.taxNumber || 'N/A'}</p>
                </div>
                <div className="col-span-2">
                  <Label className="text-muted-foreground">Address</Label>
                  <p className="font-medium">{currentInvoice.vendor?.address || 'N/A'}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Phone</Label>
                  <p className="font-medium">{currentInvoice.vendor?.phone || 'N/A'}</p>
                </div>
              </div>
            </Card>

            {/* Items */}
            <Card className="gradient-card p-6 border border-border/50">
              <h2 className="text-2xl font-bold mb-4">Items</h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-2 px-2">Item Name</th>
                      <th className="text-right py-2 px-2">Quantity</th>
                      <th className="text-right py-2 px-2">Rate</th>
                      <th className="text-right py-2 px-2">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentInvoice.items && currentInvoice.items.length > 0 ? (
                      currentInvoice.items.map((item, index) => (
                        <tr key={index} className="border-b border-border/50">
                          <td className="py-2 px-2">{item.name || 'N/A'}</td>
                          <td className="text-right py-2 px-2">{item.qty || 0}</td>
                          <td className="text-right py-2 px-2">
                            ${(item.rate || 0).toLocaleString()}
                          </td>
                          <td className="text-right py-2 px-2 font-medium">
                            ${((item.qty || 0) * (item.rate || 0)).toLocaleString()}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="4" className="text-center py-4 text-muted-foreground">
                          No items found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Invoice Summary */}
            <Card className="gradient-card p-6 border border-border/50">
              <div className="flex items-center gap-2 mb-4">
                <FileText className="h-5 w-5 text-primary" />
                <h2 className="text-xl font-bold">Invoice Summary</h2>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <Label className="text-muted-foreground text-xs">Date</Label>
                    <p className="font-medium">{currentInvoice.invoiceDetails?.date || 'N/A'}</p>
                  </div>
                </div>
                <div className="pt-3 border-t border-border">
                  <div className="flex justify-between mb-2">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-medium">
                      $
                      {(
                        (currentInvoice.totalInvoiceValue || 0) -
                        (currentInvoice.totalGSTValue || 0)
                      ).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span className="text-muted-foreground">GST</span>
                    <span className="font-medium">
                      ${(currentInvoice.totalGSTValue || 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-border">
                    <span className="font-bold text-lg">Total</span>
                    <span className="font-bold text-lg text-primary">
                      ${(currentInvoice.totalInvoiceValue || 0).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </Card>

            {/* File Information */}
            <Card className="gradient-card p-6 border border-border/50">
              <h3 className="font-bold mb-3">File Information</h3>
              <div className="space-y-2">
                <div>
                  <Label className="text-muted-foreground text-xs">Filename</Label>
                  <p className="text-sm font-medium break-all">
                    {currentInvoice.fileName || 'N/A'}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs">Uploaded</Label>
                  <p className="text-sm font-medium">
                    {currentInvoice.createdAt
                      ? new Date(currentInvoice.createdAt).toLocaleString()
                      : 'N/A'}
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Reject Dialog */}
      <AlertDialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reject Invoice</AlertDialogTitle>
            <AlertDialogDescription>
              Please provide a reason for rejecting this invoice.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="my-4">
            <Textarea
              placeholder="Enter rejection reason..."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              rows={4}
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleReject}
              disabled={!rejectionReason.trim() || isRejecting}
              className="bg-red-600 hover:bg-red-700"
            >
              {isRejecting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Rejecting...
                </>
              ) : (
                'Reject Invoice'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default InvoiceDetails;
