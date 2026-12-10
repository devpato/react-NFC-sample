import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';

test('renders the Scan and Write actions', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: /nfc tool/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Scan' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Write' })).toBeInTheDocument();
});

test('tells the user when Web NFC is not supported', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Scan' }));
  expect(screen.getByRole('alert')).toHaveTextContent(/not supported/i);
});
