import { test, expect } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';

const renderAt = (path: string) => {
  window.history.pushState({}, '', path);
  return render(<App />);
};

test('renders the site navigation on the home route', () => {
  renderAt('/');
  expect(
    screen.getByRole('heading', { level: 1, name: 'Anubhav Saha' })
  ).toBeInTheDocument();
  expect(screen.getByLabelText('GitHub profile link')).toHaveAttribute(
    'href',
    'https://github.com/anubhavvs'
  );
  expect(screen.getByLabelText('LinkedIn Prfile link')).toHaveAttribute(
    'href',
    'https://www.linkedin.com/in/anubhavvs/'
  );
});

test('renders the blog route', () => {
  renderAt('/blog');
  expect(screen.getByText(/My first Portfolio/i)).toBeInTheDocument();
  expect(screen.getByText('November 07, 2020')).toBeInTheDocument();
  expect(
    screen.getByText(
      "I updated my portfolio and added blog section. This is my first blog. I'm pretty excited...."
    )
  ).toBeInTheDocument();
  expect(screen.getByText('Reading Time ~ 0 mins.')).toBeInTheDocument();
});

test('renders the experience route', () => {
  renderAt('/experience');
  expect(
    screen.getByRole('heading', { level: 2, name: 'Experience' })
  ).toBeInTheDocument();
  expect(
    screen.getByRole('heading', {
      level: 3,
      name: 'Associate Software Engineer',
    })
  ).toBeInTheDocument();
  expect(screen.getAllByText('Webfleet').length).toBeGreaterThan(0);
  expect(screen.getAllByText('react').length).toBeGreaterThan(0);
  expect(screen.getByText('August 2023 — June 2024')).toBeInTheDocument();
});

test('renders the post route for an existing slug', () => {
  renderAt('/post/first-blog');
  expect(screen.getByText(/I updated my portfolio/i)).toBeInTheDocument();
});

test('renders the contact route with the contact form and no email link', () => {
  const { container } = renderAt('/contact');
  expect(
    screen.getByRole('heading', { level: 2, name: 'Have a question?' })
  ).toBeInTheDocument();
  expect(container.querySelector('a[href^="mailto:"]')).toBeNull();
  expect(container.textContent).not.toContain('@');
  const visibleInputs = [...container.querySelectorAll('input')].filter(
    element => element.type !== 'hidden'
  );
  expect(visibleInputs).toHaveLength(1);
  const message = screen.getByLabelText('Message');
  expect(message).toHaveAttribute('type', 'text');
  const githubLink = screen.getByLabelText('GitHub profile link');
  expect(
    githubLink.compareDocumentPosition(message) &
      Node.DOCUMENT_POSITION_FOLLOWING
  ).not.toBe(0);
  expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled();
});

test('renders Not Found for an unknown route', () => {
  renderAt('/does-not-exist');
  expect(screen.getByText('Not Found')).toBeInTheDocument();
});

test('keeps the stored night theme and switches it on toggle', () => {
  localStorage.setItem('night', JSON.stringify('night'));
  const { container } = renderAt('/');
  expect(document.documentElement.dataset.theme).toBe('night');

  const toggle = container.querySelector('nav svg');
  if (!toggle) throw new Error('Theme toggle not found');
  fireEvent.click(toggle);
  expect(document.documentElement.dataset.theme).toBe('day');

  localStorage.clear();
  delete document.documentElement.dataset.theme;
});
