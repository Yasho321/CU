import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FileText, Search, Filter, Download } from 'lucide-react';
import { useAuthStore } from '../stores/useAuthStore';
import { useInvoiceStore } from '../stores/useInvoiceStore';
import Navigation from '../components/Navigation';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card } from '../components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';

const Invoices = () => {
  const navigate = useNavigate();
  const { authUser, isCheckingAuth, checkAuth } = useAuthStore();
  const { invoices, fetchInvoices, isLoading } = useInvoiceStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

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

  // Filter invoices
  const filteredInvoices = invoices.filter((invoice) => {
    const matchesSearch =
      invoice.invoiceDetails?.number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      invoice.vendor?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      invoice.fileName?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'all' || invoice.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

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
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-4xl font-bold mb-2">Invoices</h1>
            <p className="text-muted-foreground">
              Manage and track all your invoices in one place
            </p>
          </div>
          <Link to="/upload">
            <Button className="btn-primary">
              <FileText className="mr-2 h-5 w-5" />
              Upload Invoices
            </Button>
          </Link>
        </div>

        {/* Filters */}
        <Card className="gradient-card p-6 border border-border/50 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Search by invoice number, vendor, or filename..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="processed">Processed</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex gap-2">
              <Button variant="outline" className="flex-1">
                <Filter className="mr-2 h-4 w-4" />
                More Filters
              </Button>
              <Button variant="outline">
                <Download className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </Card>

        {/* Invoices Table */}
        <Card className="gradient-card border border-border/50">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : filteredInvoices.length === 0 ? (
            <div className="text-center py-12 px-6">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">
                {searchQuery || statusFilter !== 'all'
                  ? 'No invoices match your filters'
                  : 'No invoices yet'}
              </p>
              <Link to="/upload">
                <Button>Upload Your First Invoice</Button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-4 px-6 font-semibold">Invoice #</th>
                    <th className="text-left py-4 px-6 font-semibold">Vendor</th>
                    <th className="text-left py-4 px-6 font-semibold">Date</th>
                    <th className="text-left py-4 px-6 font-semibold">Amount</th>
                    <th className="text-left py-4 px-6 font-semibold">GST</th>
                    <th className="text-left py-4 px-6 font-semibold">Status</th>
                    <th className="text-left py-4 px-6 font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInvoices.map((invoice) => (
                    <tr
                      key={invoice._id}
                      className="border-b border-border/50 hover:bg-muted/50 transition-fast cursor-pointer"
                      onClick={() => navigate(`/invoices/${invoice._id}`)}
                    >
                      <td className="py-4 px-6 font-medium">
                        {invoice.invoiceDetails?.number || 'N/A'}
                      </td>
                      <td className="py-4 px-6">
                        <div>
                          <p className="font-medium">{invoice.vendor?.name || 'N/A'}</p>
                          <p className="text-sm text-muted-foreground">
                            {invoice.vendor?.taxNumber || ''}
                          </p>
                        </div>
                      </td>
                      <td className="py-4 px-6">{invoice.invoiceDetails?.date || 'N/A'}</td>
                      <td className="py-4 px-6 font-medium">
                        {invoice.totalInvoiceValue
                          ? `$${invoice.totalInvoiceValue.toLocaleString()}`
                          : 'N/A'}
                      </td>
                      <td className="py-4 px-6">
                        {invoice.totalGSTValue
                          ? `$${invoice.totalGSTValue.toLocaleString()}`
                          : 'N/A'}
                      </td>
                      <td className="py-4 px-6">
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
                        {invoice.review?.humanReviewNeeded && (
                          <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            Review
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-6">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/invoices/${invoice._id}`);
                          }}
                        >
                          View Details
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Pagination */}
        {filteredInvoices.length > 0 && (
          <div className="mt-6 flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Showing {filteredInvoices.length} of {invoices.length} invoices
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Invoices;
