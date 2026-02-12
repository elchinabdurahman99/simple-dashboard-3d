import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import App from './App';

describe('App routing and layout', () => {
  it('renders navigation links and Designers heading', () => {
    render(
      <BrowserRouter>
        <App />
      </BrowserRouter>
    );

    expect(screen.getByText(/Simple Dashboard 3D/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Designers/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Editor \(3D\)/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Designers/i })).toBeInTheDocument();
  });
});

