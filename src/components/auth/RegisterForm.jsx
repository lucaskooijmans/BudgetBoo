import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Card from '../ui/Card/Card';
import Input from '../ui/Input/Input';
import Button from '../ui/Button/Button';
import './AuthForms.css';

const RegisterForm = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      return setError('Wachtwoorden komen niet overeen');
    }

    if (password.length < 6) {
      return setError('Wachtwoord moet minimaal 6 karakters lang zijn');
    }

    setLoading(true);

    try {
      await signUp(email, password);
      navigate('/');
    } catch (error) {
      if (error.code === 'auth/email-already-in-use') {
        setError('Dit e-mailadres is al in gebruik');
      } else if (error.code === 'auth/weak-password') {
        setError('Wachtwoord is te zwak');
      } else if (error.code === 'auth/invalid-email') {
        setError('Ongeldig e-mailadres');
      } else {
        setError('Registratie mislukt. Probeer het opnieuw.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <Card className="auth-card">
        <div className="auth-header">
          <h1>Registreren</h1>
          <p>Maak je BudgetBook account aan</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {error && <div className="auth-error">{error}</div>}
          
          <Input
            label="E-mailadres"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />

          <Input
            label="Wachtwoord"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="new-password"
          />

          <Input
            label="Bevestig wachtwoord"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            autoComplete="new-password"
          />

          <Button
            type="submit"
            size="large"
            disabled={loading}
            className="auth-submit"
          >
            {loading ? 'Bezig met registreren...' : 'Registreren'}
          </Button>
        </form>

        <div className="auth-footer">
          <p>
            Al een account?{' '}
            <Link to="/login" className="auth-link">
              Log hier in
            </Link>
          </p>
        </div>
      </Card>
    </div>
  );
};

export default RegisterForm;
