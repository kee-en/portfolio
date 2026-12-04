import { render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import App from './App';

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({
    ok: true,
    json: () => Promise.resolve({
      basic_info: {
        name: 'Portfolio',
        titles: [],
        image: 'ProfilePic.png',
        social: [],
        description: 'Portfolio',
        description_header: 'Hello',
        section_name: {
          about: 'About',
        },
      },
    }),
  })));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

it('renders without crashing', () => {
  expect(render(<App />)).toBeTruthy();
});