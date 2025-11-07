import { useEffect, useRef } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowRight, Zap, Shield, BarChart3, Sparkles, CheckCircle2 } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Navigation from '../components/Navigation';
import Footer from '../components/Footer';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { useAuthStore } from '../stores/useAuthStore';
gsap.registerPlugin(ScrollTrigger);

const Index = () => {
  const heroRef = useRef(null);
  const featuresRef = useRef(null);
 const { checkAuth , isLoggedOut} = useAuthStore();

 useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    // Hero animations
    const ctx = gsap.context(() => {
      gsap.from('.hero-content', {
        opacity: 0,
        y: 50,
        duration: 1,
        ease: 'power3.out',
      });

      gsap.from('.hero-buttons', {
        opacity: 0,
        y: 30,
        duration: 0.8,
        delay: 0.3,
        ease: 'power3.out',
      });

      // Feature cards animation
      gsap.from('.feature-card', {
        scrollTrigger: {
          trigger: '.features-section',
          start: 'top 80%',
        },
        opacity: 0,
        y: 50,
        stagger: 0.2,
        duration: 0.8,
        ease: 'power3.out',
      });

      // Benefits animation
      gsap.from('.benefit-item', {
        scrollTrigger: {
          trigger: '.benefits-section',
          start: 'top 80%',
        },
        opacity: 0,
        x: -30,
        stagger: 0.15,
        duration: 0.6,
        ease: 'power3.out',
      });

      // Testimonials animation
      gsap.from('.testimonial-card', {
        scrollTrigger: {
          trigger: '.testimonials-section',
          start: 'top 80%',
        },
        opacity: 0,
        scale: 0.9,
        stagger: 0.2,
        duration: 0.6,
        ease: 'back.out(1.7)',
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  if(!isLoggedOut){
    return (
        <Navigate to="/dashboard" />
          
        
    )
  }

  return (
    <div className="min-h-screen" ref={heroRef}>
      <Navigation />

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="absolute inset-0 gradient-hero opacity-50"></div>
        <div className="container mx-auto text-center relative z-10">
          <div className="hero-content">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-6 animate-fade-in">
              <Sparkles className="h-4 w-4" />
              <span className="text-sm font-medium">AI-Powered Invoice Management</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-primary via-blue-500 to-primary bg-clip-text text-transparent">
              Simplify Invoice Processing with AI
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Transform your invoice workflow with intelligent automation. Process faster, reduce
              errors, and gain valuable insights.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 hero-buttons">
              <Link to="/signup">
                <Button className="btn-primary text-lg px-8 py-6 group">
                  Get Started Free
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="outline" className="text-lg px-8 py-6 border-2">
                  Sign In
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 features-section" ref={featuresRef}>
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Powerful Features for Modern Teams
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Everything you need to streamline your invoice processing workflow
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="feature-card gradient-card p-6 hover:shadow-xl transition-all duration-300 hover:scale-105 border border-border/50">
              <div className="p-3 rounded-lg bg-primary/10 w-fit mb-4">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-2">Lightning Fast Processing</h3>
              <p className="text-muted-foreground">
                Process thousands of invoices in seconds with our AI-powered engine.
              </p>
            </Card>

            <Card className="feature-card gradient-card p-6 hover:shadow-xl transition-all duration-300 hover:scale-105 border border-border/50">
              <div className="p-3 rounded-lg bg-primary/10 w-fit mb-4">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-2">Enterprise Security</h3>
              <p className="text-muted-foreground">
                Bank-level encryption and compliance with industry standards.
              </p>
            </Card>

            <Card className="feature-card gradient-card p-6 hover:shadow-xl transition-all duration-300 hover:scale-105 border border-border/50">
              <div className="p-3 rounded-lg bg-primary/10 w-fit mb-4">
                <BarChart3 className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-2">Advanced Analytics</h3>
              <p className="text-muted-foreground">
                Get insights into spending patterns and vendor performance.
              </p>
            </Card>

            <Card className="feature-card gradient-card p-6 hover:shadow-xl transition-all duration-300 hover:scale-105 border border-border/50">
              <div className="p-3 rounded-lg bg-primary/10 w-fit mb-4">
                <Sparkles className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-2">AI-Powered Extraction</h3>
              <p className="text-muted-foreground">
                Automatically extract data with 99.9% accuracy using machine learning.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/30 benefits-section">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl md:text-5xl font-bold mb-6">Why Choose InvoiceAI?</h2>
              <div className="space-y-4">
                {[
                  'Reduce processing time by up to 80%',
                  'Eliminate manual data entry errors',
                  'Seamless integration with your existing tools',
                  'Real-time collaboration and approval workflows',
                  'Comprehensive audit trail and compliance',
                ].map((benefit, index) => (
                  <div key={index} className="flex items-start gap-3 benefit-item">
                    <CheckCircle2 className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                    <p className="text-lg">{benefit}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <Card className="gradient-card p-8 shadow-xl flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                  <div className="inline-block p-8 rounded-2xl bg-primary/10 mb-4">
                    <Sparkles className="h-32 w-32 text-primary" />
                  </div>
                  <h3 className="text-2xl font-bold">AI-Powered Intelligence</h3>
                  <p className="text-muted-foreground mt-2">
                    Transform your workflow with cutting-edge automation
                  </p>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="py-20 px-4 sm:px-6 lg:px-8 testimonials-section">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">Trusted by Finance Teams</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              See what our customers have to say about InvoiceAI
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: 'Sarah Johnson',
                role: 'CFO at TechCorp',
                initials: 'SJ',
                quote:
                  '"InvoiceAI reduced our invoice processing time by 80%. It\'s a game-changer!"',
              },
              {
                name: 'Michael Chen',
                role: 'Finance Director at GlobalRetail',
                initials: 'MC',
                quote: '"The accuracy and speed are unmatched. Our team loves using InvoiceAI."',
              },
              {
                name: 'Emily Rodriguez',
                role: 'Operations Manager at StartupX',
                initials: 'ER',
                quote: '"Finally, a solution that scales with our business. Highly recommended!"',
              },
            ].map((testimonial, index) => (
              <Card
                key={index}
                className="testimonial-card gradient-card p-6 hover:shadow-xl transition-all duration-300 border border-border/50"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">
                    {testimonial.initials}
                  </div>
                  <div>
                    <p className="font-bold">{testimonial.name}</p>
                    <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                  </div>
                </div>
                <p className="text-muted-foreground italic">{testimonial.quote}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="container mx-auto">
          <Card className="gradient-primary text-white overflow-hidden relative p-12 text-center shadow-glow">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Ready to Transform Your Invoice Process?
            </h2>
            <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
              Join thousands of businesses already using InvoiceAI to streamline their operations
            </p>
            <Link to="/signup">
              <Button
                size="lg"
                variant="secondary"
                className="text-lg px-8 py-6 bg-white text-primary hover:bg-white/90 group"
              >
                Start Free Trial
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </Card>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
