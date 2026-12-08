import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import App from './App';

const sharedData = {
  basic_info: {
    name: 'Portfolio',
    titles: [],
    image: 'ProfilePic.jpg',
    social: [{
      name: 'LinkedIn',
      url: 'https://www.linkedin.com/in/kien-dolorfo/',
    }],
  },
  skills: {
    icons: [
      { name: 'PHP' },
      { name: 'Bash' },
    ],
  },
};

const resumeData = {
  basic_info: {
    description: 'Portfolio description',
    section_name: {},
  },
  projects: [{
    title: 'Worky Philippines',
    startDate: '2020',
    description: 'Project description',
    images: ['images/optimized/portfolio/worky/workyHome.jpg'],
    technologies: [{ name: 'PHP' }],
  }, {
    title: 'Alphera ERP',
    startDate: '2019',
    description: 'Project description',
    images: ['images/optimized/portfolio/alphera/alpheraFront.jpg'],
    technologies: [{ name: 'CodeIgniter' }],
  }, {
    title: 'Samsung Free',
    startDate: '2022',
    description: 'Project description',
    images: ['images/optimized/portfolio/samsung/SamsungFreeApp.jpg'],
    technologies: [{ name: 'AWS' }],
  }, {
    title: 'Samsung Cloud',
    startDate: '2023',
    description: 'Project description',
    images: ['images/optimized/portfolio/samsung/SamsungCloud.jpg'],
    technologies: [{ name: 'AWS' }, { name: 'Grafana' }],
  }],
  experience: [{
    company: 'Springboard Philippines',
    title: 'Developer',
    years: '05.2018 - 10.2021',
    mainTech: ['PHP'],
    technologies: ['Jira'],
  }],
};

function mockPortfolioRequests({ failShared = false } = {}) {
  return vi.stubGlobal('fetch', vi.fn(url => {
    if (String(url).includes('portfolio_shared_data.json') && failShared) {
      return Promise.resolve({ ok: false, status: 503 });
    }

    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve(
        String(url).includes('portfolio_shared_data.json') ? sharedData : resumeData
      ),
    });
  }));
}

beforeEach(() => {
  mockPortfolioRequests();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('preserves shared skills and role technologies', async () => {
  expect(render(<App />)).toBeTruthy();
  expect(await screen.findByText('Bash')).toBeInTheDocument();
  expect(await screen.findAllByText('Jira')).not.toHaveLength(0);
});

it('renders the LinkedIn profile link', async () => {
  render(<App />);
  const linkedIn = await screen.findAllByRole('link', { name: 'LinkedIn' });
  const linkedInLink = linkedIn[0];
  expect(linkedInLink).toHaveAttribute('href', 'https://www.linkedin.com/in/kien-dolorfo/');
  expect(linkedInLink).toHaveAttribute('rel', 'noreferrer');
});

it('shows LinkedIn in the contact section', async () => {
  render(<App />);
  const linkedIn = await screen.findAllByRole('link', { name: 'LinkedIn' });
  const contactLink = linkedIn.find(link => link.classList.contains('contact-social-link'));
  expect(contactLink).toBeInTheDocument();
});

it('announces portfolio loading and then clears the loading state', async () => {
  render(<App />);
  expect(screen.getByText('Loading portfolio details…')).toBeInTheDocument();
  expect(document.querySelector('.portfolio-data-state')).not.toBeNull();
  expect(await screen.findByText('Bash')).toBeInTheDocument();
  expect(screen.queryByText('Loading portfolio details…')).not.toBeInTheDocument();
});

it('prioritizes the above-fold portrait', async () => {
  render(<App />);
  const portrait = await screen.findByRole('img', { name: 'Kien Dolorfo' });
  expect(portrait).toHaveAttribute('fetchpriority', 'high');
});

it('makes expanded project galleries keyboard-scrollable', async () => {
  render(<App />);
  fireEvent.click(await screen.findByRole('button', { name: /Worky Philippines/ }));
  fireEvent.click(await screen.findByRole('button', { name: /Worky Philippines/ }));

  const gallery = screen.getByRole('region', { name: /Worky Philippines screenshots/ });
  expect(gallery).toHaveAttribute('tabindex', '0');

  const galleryImage = gallery.querySelector('img');
  expect(galleryImage).toHaveAttribute('srcset');
  expect(galleryImage).toHaveAttribute('sizes');
  expect(galleryImage).toHaveAttribute('alt', 'Worky Philippines — home and job discovery');
});

it('shows Worky as the default project and surfaces its outcome', async () => {
  render(<App />);

  expect(await screen.findByText('Job applications with candidate scoring and matching')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Worky Philippines/ })).toHaveAttribute('aria-expanded', 'true');
});

it('shows availability and the stack navigation link', async () => {
  render(<App />);

  expect(await screen.findByText(/Open to full-time and contract/)).toBeInTheDocument();
  expect(screen.getAllByRole('link', { name: 'Stack' }).length).toBeGreaterThan(0);
});

it('keeps resume data visible when profile data fails', async () => {
  mockPortfolioRequests({ failShared: true });
  render(<App />);

  expect((await screen.findAllByText('Springboard Philippines'))).not.toHaveLength(0);
  expect(await screen.findByRole('alert')).toHaveTextContent('portfolio_shared_data.json (503)');
});

it('provides a retry action when portfolio data fails', async () => {
  mockPortfolioRequests({ failShared: true });
  render(<App />);

  expect(await screen.findByRole('button', { name: 'Try loading again' })).toBeInTheDocument();
});

it('shows a back-to-top control after scrolling one viewport', () => {
  render(<App />);
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: 800 });
  Object.defineProperty(window, 'scrollY', { configurable: true, value: 801 });

  fireEvent.scroll(window);

  expect(screen.getByRole('link', { name: 'Back to top' })).toHaveAttribute('href', '#top');
});

it('closes the mobile menu with Escape and restores focus', async () => {
  render(<App />);
  const menuButton = screen.getByRole('button', { name: 'Menu' });

  fireEvent.click(menuButton);
  expect(menuButton).toHaveAttribute('aria-expanded', 'true');

  fireEvent.keyDown(window, { key: 'Escape' });
  expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
  expect(screen.getByRole('button', { name: 'Menu' })).toHaveFocus();
});

it('opens the primary email action in a mail client', async () => {
  render(<App />);
  const emailLinks = await screen.findAllByRole('link', { name: /Email Kien Dolorfo at kiendolorfo@gmail.com/ });
  const emailLink = emailLinks[0];
  expect(emailLink).toHaveAttribute('href', 'mailto:kiendolorfo@gmail.com');
});

it('provides the updated resume as a download', async () => {
  render(<App />);
  const resumeLink = await screen.findByRole('link', { name: 'Download Kien Dolorfo resume' });
  expect(resumeLink).toHaveAttribute('href', expect.stringContaining('Kien-Dolorfo-Resume-Updated.pdf'));
  expect(resumeLink).toHaveAttribute('download');
});