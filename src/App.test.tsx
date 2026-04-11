import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import App from './App';

vi.mock('./components/QRCodeGenerator', () => ({
  default: function QrGeneratorMock() {
    return <div data-testid="qr-generator-mock">QR Generator</div>;
  },
}));

describe('App', () => {
  it('renders main landmark and mounts the generator', () => {
    render(<App />);
    const main = document.querySelector('main');
    expect(main).toBeTruthy();
    expect(main).toHaveAttribute('aria-label', 'QR-Code-Editor QR Pro');
    expect(screen.getByTestId('qr-generator-mock')).toBeInTheDocument();
  });
});
