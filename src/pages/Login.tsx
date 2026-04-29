import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { Users, BookOpen, Sparkles, Eye, EyeOff, GraduationCap } from 'lucide-react';

export default function Login() {
  const { login, register } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Form fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [university, setUniversity] = useState('');
  const [degree, setDegree] = useState('');
  const [year, setYear] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (isRegister) {
        await register({
          email,
          password,
          name,
          age: age ? parseInt(age) : undefined,
          university: university || undefined,
          degree: degree || undefined,
          year: year || undefined,
        });
      } else {
        await login(email, password);
      }
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  const fillDemoCredentials = () => {
    setEmail('alex@stanford.edu');
    setPassword('password123');
    setIsRegister(false);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-0 left-0 w-72 h-72 bg-gradient-primary opacity-10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-primary opacity-5 rounded-full blur-3xl translate-x-1/3 translate-y-1/3"></div>
      <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>

      {/* Logo & Title */}
      <div className="text-center mb-8 relative z-10">
        <div className="w-20 h-20 rounded-2xl bg-gradient-primary flex items-center justify-center mx-auto mb-4 shadow-glow">
          <GraduationCap className="w-10 h-10 text-primary-foreground" />
        </div>
        <h1 className="text-3xl font-bold text-foreground mb-2 flex items-center justify-center gap-2">
          Campus Connect
          <Sparkles className="w-6 h-6 text-primary animate-pulse" />
        </h1>
        <p className="text-muted-foreground">Find your perfect study buddy</p>
      </div>

      {/* Login Card */}
      <Card className="w-full max-w-md p-6 bg-gradient-card border border-border shadow-elevated relative z-10">
        <div className="flex gap-2 mb-6">
          <Button
            variant={!isRegister ? 'default' : 'ghost'}
            className="flex-1"
            onClick={() => { setIsRegister(false); setError(''); }}
          >
            Sign In
          </Button>
          <Button
            variant={isRegister ? 'default' : 'ghost'}
            className="flex-1"
            onClick={() => { setIsRegister(true); setError(''); }}
          >
            Sign Up
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <>
              <div>
                <label className="text-sm font-medium text-foreground mb-1 block">Full Name *</label>
                <Input
                  type="text"
                  placeholder="Alex Johnson"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="bg-background border-border"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium text-foreground mb-1 block">Age</label>
                  <Input
                    type="number"
                    placeholder="21"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="bg-background border-border"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-1 block">Year</label>
                  <Input
                    type="text"
                    placeholder="Junior"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="bg-background border-border"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-1 block">University</label>
                <Input
                  type="text"
                  placeholder="Stanford University"
                  value={university}
                  onChange={(e) => setUniversity(e.target.value)}
                  className="bg-background border-border"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-1 block">Degree</label>
                <Input
                  type="text"
                  placeholder="Computer Science"
                  value={degree}
                  onChange={(e) => setDegree(e.target.value)}
                  className="bg-background border-border"
                />
              </div>
            </>
          )}

          <div>
            <label className="text-sm font-medium text-foreground mb-1 block">Email *</label>
            <Input
              type="email"
              placeholder="you@university.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="bg-background border-border"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-foreground mb-1 block">Password *</label>
            <div className="relative">
              <Input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="bg-background border-border pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && (
            <div className="text-sm text-destructive bg-destructive/10 rounded-lg p-3 border border-destructive/20">
              {error}
            </div>
          )}

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full bg-gradient-primary text-primary-foreground shadow-glow btn-modern"
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                {isRegister ? 'Creating account...' : 'Signing in...'}
              </div>
            ) : (
              isRegister ? 'Create Account' : 'Sign In'
            )}
          </Button>
        </form>

        {/* Demo credentials */}
        {!isRegister && (
          <div className="mt-4 pt-4 border-t border-border">
            <button
              onClick={fillDemoCredentials}
              className="w-full text-sm text-muted-foreground hover:text-primary transition-colors flex items-center justify-center gap-2"
            >
              <Sparkles size={14} />
              Use demo account (alex@stanford.edu)
            </button>
          </div>
        )}
      </Card>

      {/* Features */}
      <div className="flex gap-6 mt-8 text-center relative z-10">
        <div className="flex flex-col items-center gap-1">
          <Users className="w-5 h-5 text-primary" />
          <span className="text-xs text-muted-foreground">Find Partners</span>
        </div>
        <div className="flex flex-col items-center gap-1">
          <BookOpen className="w-5 h-5 text-primary" />
          <span className="text-xs text-muted-foreground">Study Together</span>
        </div>
        <div className="flex flex-col items-center gap-1">
          <Sparkles className="w-5 h-5 text-primary" />
          <span className="text-xs text-muted-foreground">AI Assistant</span>
        </div>
      </div>
    </div>
  );
}
