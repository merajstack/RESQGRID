/** UI, Accessibility, and Axe-core validation test suite for Relief Swarm. */

import React from 'react';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import axe from 'axe-core';
import App from '../src/App';

beforeEach(() => {
  try {
    localStorage.clear();
  } catch (e) {
    // ignore
  }
});

afterEach(() => {
  cleanup();
});

describe('Relief Swarm UI & Accessibility Test Suite', () => {
  it('1. renders App with semantic layout and exactly one h1', () => {
    render(<App />);
    const h1s = screen.getAllByRole('heading', { level: 1 });
    expect(h1s.length).toBe(1);
    expect(h1s[0]).toHaveTextContent('Relief Swarm');
  });

  it('2. displays validation error when submitting empty SMS form', async () => {
    render(<App />);
    const submitBtn = screen.getByRole('button', { name: /Parse & Register Request/i });
    fireEvent.click(submitBtn);

    const errorEl = await screen.findByRole('alert');
    expect(errorEl).toHaveTextContent(/Please enter a valid emergency SMS request text/i);
  });

  it('3. runs axe-core accessibility audit and reports zero violations on main page', async () => {
    const { container } = render(<App />);
    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });
});
