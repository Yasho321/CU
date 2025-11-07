import { useEffect, useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Upload as UploadIcon, FileText, X, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuthStore } from '../stores/useAuthStore';
import { useUploadStore } from '../stores/useUploadStore';
import Navigation from '../components/Navigation';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Progress } from '../components/ui/progress';

const Upload = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const { authUser, isCheckingAuth, checkAuth } = useAuthStore();
  const { uploadInvoices, isUploading, uploadProgress } = useUploadStore();
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (!isCheckingAuth && !authUser) {
      navigate('/login');
    }
  }, [authUser, isCheckingAuth, navigate]);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleFiles = (files) => {
    const fileArray = Array.from(files);
    
    // Validate file count
    if (fileArray.length > 100) {
      toast.error('Maximum 100 files can be uploaded at once');
      return;
    }

    // Filter for valid file types (images and PDFs)
    const validFiles = fileArray.filter((file) => {
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf'];
      return validTypes.includes(file.type);
    });

    if (validFiles.length !== fileArray.length) {
      toast.error('Some files were skipped. Only images (JPG, PNG, WEBP) and PDFs are accepted.');
    }

    setSelectedFiles((prev) => [...prev, ...validFiles].slice(0, 100));
  };

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(e.target.files);
    }
  };

  const removeFile = (index) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) {
      return;
    }

    const result = await uploadInvoices(selectedFiles);
    if (result.success) {
      setSelectedFiles([]);
      setTimeout(() => {
        navigate('/invoices');
      }, 1500);
    }
  };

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
            <div>
          <Link to="/dashboard">
            <Button variant="ghost" className="mb-4">
              <X className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Button>
          </Link>
          <Link to="/your-uploads">
            <Button variant="ghost" className="mb-4">
              
              Your Uploads
            </Button>
          </Link>
          </div>
          <h1 className="text-4xl font-bold mb-2">Upload Invoices</h1>
          <p className="text-muted-foreground">
            Upload up to 100 invoice files for AI-powered processing
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Upload Area */}
          <div className="lg:col-span-2">
            <Card
              className={`gradient-card border-2 border-dashed transition-all duration-300 ${
                dragActive
                  ? 'border-primary bg-primary/5'
                  : 'border-border/50 hover:border-primary/50'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <div className="p-12 text-center">
                <div className="inline-block p-6 rounded-full bg-primary/10 mb-6">
                  <UploadIcon className="h-12 w-12 text-primary" />
                </div>
                <h3 className="text-2xl font-bold mb-2">Drop your invoice files here</h3>
                <p className="text-muted-foreground mb-6">
                  or click to browse from your computer
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/jpeg,image/jpg,image/png,image/webp,application/pdf"
                  onChange={handleFileInput}
                  className="hidden"
                />
                <Button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  className="btn-primary"
                >
                  Select Files
                </Button>
                <p className="text-sm text-muted-foreground mt-4">
                  Supported formats: JPG, PNG, WEBP, PDF (Max 100 files)
                </p>
              </div>
            </Card>

            {/* Selected Files */}
            {selectedFiles.length > 0 && (
              <Card className="gradient-card p-6 border border-border/50 mt-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold">
                    Selected Files ({selectedFiles.length}/100)
                  </h3>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedFiles([])}
                    disabled={isUploading}
                  >
                    Clear All
                  </Button>
                </div>

                <div className="max-h-96 overflow-y-auto space-y-2">
                  {selectedFiles.map((file, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-fast"
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <FileText className="h-5 w-5 text-primary flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{file.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {(file.size / 1024).toFixed(2)} KB
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeFile(index)}
                        disabled={isUploading}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>

                {isUploading && (
                  <div className="mt-6">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Uploading...</span>
                      <span className="text-sm text-muted-foreground">{uploadProgress}%</span>
                    </div>
                    <Progress value={uploadProgress} className="h-2" />
                  </div>
                )}

                <Button
                  onClick={handleUpload}
                  disabled={isUploading || selectedFiles.length === 0}
                  className="w-full mt-6 btn-primary"
                >
                  {isUploading ? (
                    <>Processing {uploadProgress}%...</>
                  ) : (
                    <>
                      <UploadIcon className="mr-2 h-5 w-5" />
                      Upload {selectedFiles.length} File{selectedFiles.length !== 1 ? 's' : ''}
                    </>
                  )}
                </Button>
              </Card>
            )}
          </div>

          {/* Info Sidebar */}
          <div className="space-y-6">
            <Card className="gradient-card p-6 border border-border/50">
              <div className="flex items-center gap-2 mb-4">
                <CheckCircle className="h-5 w-5 text-primary" />
                <h3 className="font-bold">What happens next?</h3>
              </div>
              <ol className="space-y-3 text-sm text-muted-foreground">
                <li className="flex gap-2">
                  <span className="font-bold text-foreground">1.</span>
                  <span>Files are securely uploaded to our servers</span>
                </li>
                <li className="flex gap-2">
                  <span className="font-bold text-foreground">2.</span>
                  <span>AI extracts data with 99.9% accuracy</span>
                </li>
                <li className="flex gap-2">
                  <span className="font-bold text-foreground">3.</span>
                  <span>Invoices are processed and categorized</span>
                </li>
                <li className="flex gap-2">
                  <span className="font-bold text-foreground">4.</span>
                  <span>Results appear in your dashboard</span>
                </li>
              </ol>
            </Card>

            <Card className="gradient-card p-6 border border-border/50">
              <div className="flex items-center gap-2 mb-4">
                <AlertCircle className="h-5 w-5 text-primary" />
                <h3 className="font-bold">Tips for best results</h3>
              </div>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex gap-2">
                  <span>•</span>
                  <span>Use clear, high-resolution images</span>
                </li>
                <li className="flex gap-2">
                  <span>•</span>
                  <span>Ensure all text is readable</span>
                </li>
                <li className="flex gap-2">
                  <span>•</span>
                  <span>Avoid blurry or distorted files</span>
                </li>
                <li className="flex gap-2">
                  <span>•</span>
                  <span>PDFs work best for digital invoices</span>
                </li>
              </ul>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Upload;
