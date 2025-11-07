import { Link } from 'react-router-dom';
import { FileText } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="py-12 px-4 sm:px-6 lg:px-8 border-t border-border">
      <div className="container mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <FileText className="h-6 w-6 text-primary" />
              <span className="text-xl font-bold">InvoiceAI</span>
            </div>
            <p className="text-muted-foreground">
              Simplify invoice processing with AI-powered automation.
            </p>
          </div>
          <div>
            <h4 className="font-bold mb-4">Product</h4>
            <ul className="space-y-2 text-muted-foreground">
              <li>
                <a href="#features" className="hover:text-foreground transition-fast">
                  Features
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-foreground transition-fast">
                  Pricing
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-foreground transition-fast">
                  API
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-4">Company</h4>
            <ul className="space-y-2 text-muted-foreground">
              <li>
                <a href="#" className="hover:text-foreground transition-fast">
                  About
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-foreground transition-fast">
                  Blog
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-foreground transition-fast">
                  Careers
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-4">Legal</h4>
            <ul className="space-y-2 text-muted-foreground">
              <li>
                <a href="#" className="hover:text-foreground transition-fast">
                  Privacy
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-foreground transition-fast">
                  Terms
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-foreground transition-fast">
                  Security
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t border-border text-center text-muted-foreground">
          <p>&copy; 2024 InvoiceAI. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
